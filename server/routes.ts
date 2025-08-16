import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateSlideDecksFromTranscript } from "./services/slideGenerator";
import { generateRevealJsHtml, generatePdfFromHtml } from "./services/exportService";
import { presentationSchema } from "@shared/schema";
import multer, { FileFilterCallback } from "multer";
import { Request } from "express";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowedTypes = ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Generate slide deck from transcript
  app.post("/api/generate-slides", async (req, res) => {
    try {
      const { transcript, targetSlides = 5, theme = "simple" } = req.body;
      
      if (!transcript || transcript.length < 50) {
        return res.status(400).json({ 
          message: "Transcript is required and must be at least 50 characters long" 
        });
      }

      const presentationData = await generateSlideDecksFromTranscript(
        transcript, 
        targetSlides, 
        theme
      );

      // Save to storage
      const savedPresentation = await storage.createPresentation({
        title: presentationData.title,
        subtitle: presentationData.subtitle || null,
        theme: presentationData.theme,
        transcript,
        slideData: presentationData
      });

      res.json({ 
        success: true, 
        presentation: presentationData,
        id: savedPresentation.id
      });
    } catch (error) {
      console.error("Error generating slides:", error);
      
      // Provide helpful error messages for common issues
      let errorMessage = "Failed to generate slides";
      let statusCode = 500;
      
      if (error instanceof Error) {
        if (error.message.includes('quota') || error.message.includes('429')) {
          errorMessage = "OpenAI API quota exceeded. Please add billing to your OpenAI account at https://platform.openai.com/settings/organization/billing";
          statusCode = 402; // Payment Required
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage = "Invalid OpenAI API key. Please check your API key configuration.";
          statusCode = 401;
        } else {
          errorMessage = error.message;
        }
      }
      
      res.status(statusCode).json({ 
        message: errorMessage,
        type: error instanceof Error && error.message.includes('quota') ? 'quota_exceeded' : 'generation_error'
      });
    }
  });

  // Upload and process transcript file
  app.post("/api/upload-transcript", upload.single('transcript'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let transcript = "";
      const fileBuffer = req.file.buffer;
      
      // Simple text extraction (for .txt files)
      if (req.file.mimetype === 'text/plain') {
        transcript = fileBuffer.toString('utf-8');
      } else {
        // For PDF/DOCX files, you would need additional libraries like pdf-parse or mammoth
        // For now, return an error for unsupported formats
        return res.status(400).json({ 
          message: "Currently only .txt files are supported. PDF and DOCX support coming soon." 
        });
      }

      if (transcript.length < 50) {
        return res.status(400).json({ 
          message: "Transcript content is too short. Must be at least 50 characters." 
        });
      }

      res.json({ success: true, transcript });
    } catch (error) {
      console.error("Error processing file:", error);
      res.status(500).json({ message: "Failed to process uploaded file" });
    }
  });

  // Export presentation as HTML
  app.get("/api/export/html/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      if (!presentation) {
        return res.status(404).json({ message: "Presentation not found" });
      }

      const htmlContent = generateRevealJsHtml(presentation.slideData as any);
      
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.html"`);
      res.send(htmlContent);
    } catch (error) {
      console.error("Error exporting HTML:", error);
      res.status(500).json({ message: "Failed to export presentation as HTML" });
    }
  });

  // Export presentation as PDF
  app.get("/api/export/pdf/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      if (!presentation) {
        return res.status(404).json({ message: "Presentation not found" });
      }

      const htmlContent = generateRevealJsHtml(presentation.slideData as any);
      const pdfBuffer = await generatePdfFromHtml(htmlContent);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error exporting PDF:", error);
      res.status(500).json({ message: "Failed to export presentation as PDF" });
    }
  });

  // Export presentation as JSON
  app.get("/api/export/json/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      if (!presentation) {
        return res.status(404).json({ message: "Presentation not found" });
      }

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.json"`);
      res.json(presentation.slideData);
    } catch (error) {
      console.error("Error exporting JSON:", error);
      res.status(500).json({ message: "Failed to export presentation as JSON" });
    }
  });

  // Validate slide deck JSON
  app.post("/api/validate-slides", async (req, res) => {
    try {
      const validatedData = presentationSchema.parse(req.body);
      res.json({ valid: true, data: validatedData });
    } catch (error) {
      res.status(400).json({ 
        valid: false, 
        errors: error instanceof Error ? error.message : "Invalid slide deck format" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
