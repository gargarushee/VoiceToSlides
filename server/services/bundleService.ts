import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { Slide } from '@shared/schema';

export class BundleService {
  private bundleDir = path.join(process.cwd(), 'public', 'slides', 'bundles');

  constructor() {
    // Ensure bundle directory exists
    if (!fs.existsSync(this.bundleDir)) {
      fs.mkdirSync(this.bundleDir, { recursive: true });
    }
  }

  async createPresentationBundle(
    jobId: string, 
    presentationTitle: string,
    files: {
      pptxPath?: string;
      speakerNotesPath?: string;
      speakerNotesTextPath?: string;
      htmlPath?: string;
      pdfPath?: string;
    }
  ): Promise<string> {
    try {
      const bundleFileName = `presentation_bundle_${jobId}.zip`;
      const bundleFilePath = path.join(this.bundleDir, bundleFileName);

      // Create a write stream for the ZIP file
      const output = fs.createWriteStream(bundleFilePath);
      const archive = archiver('zip', {
        zlib: { level: 9 } // Maximum compression
      });

      // Handle errors
      archive.on('error', (err: Error) => {
        throw err;
      });

      // Pipe archive data to the file
      archive.pipe(output);

      // Add files to the archive
      if (files.pptxPath && fs.existsSync(files.pptxPath)) {
        archive.file(files.pptxPath, { name: `${this.sanitizeFileName(presentationTitle)}.pptx` });
      }

      if (files.speakerNotesPath && fs.existsSync(files.speakerNotesPath)) {
        archive.file(files.speakerNotesPath, { name: 'speaker_notes.md' });
      }

      if (files.speakerNotesTextPath && fs.existsSync(files.speakerNotesTextPath)) {
        archive.file(files.speakerNotesTextPath, { name: 'speaker_notes.txt' });
      }

      if (files.htmlPath && fs.existsSync(files.htmlPath)) {
        archive.file(files.htmlPath, { name: `${this.sanitizeFileName(presentationTitle)}.html` });
      }

      if (files.pdfPath && fs.existsSync(files.pdfPath)) {
        archive.file(files.pdfPath, { name: `${this.sanitizeFileName(presentationTitle)}.pdf` });
      }

      // Add a README file
      const readmeContent = this.generateReadmeContent(presentationTitle);
      archive.append(readmeContent, { name: 'README.txt' });

      // Finalize the archive
      await archive.finalize();

      // Wait for the stream to finish
      await new Promise((resolve, reject) => {
        output.on('close', resolve);
        output.on('error', reject);
      });

      // Return URL for download
      return `/slides/bundles/${bundleFileName}`;
    } catch (error) {
      console.error('Failed to create presentation bundle:', error);
      throw new Error('Failed to create presentation bundle');
    }
  }

  private sanitizeFileName(title: string): string {
    return title
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '_') // Replace spaces with underscores
      .toLowerCase();
  }

  private generateReadmeContent(presentationTitle: string): string {
    return `PRESENTATION BUNDLE: ${presentationTitle.toUpperCase()}
${'='.repeat(50)}

Generated on: ${new Date().toLocaleDateString()}
Created by: SlideGen AI

CONTENTS:
---------
This bundle contains your complete presentation in multiple formats:

• PPTX File: PowerPoint presentation with speaker notes
• HTML File: Interactive web presentation (open in browser)
• PDF File: Printable document version
• Speaker Notes (MD): Markdown format for easy editing
• Speaker Notes (TXT): Plain text format for printing

USAGE TIPS:
-----------
• For live presentations: Use the PPTX file in PowerPoint/Google Slides
• For web sharing: Upload the HTML file to your website
• For handouts: Print the PDF version
• For preparation: Review the speaker notes files

SPEAKER NOTES:
--------------
The speaker notes are designed to help you deliver an engaging presentation:
• Written in conversational style
• Include practical examples and analogies
• Provide guidance on key points to emphasize
• Suggest transitions between slides

TECHNICAL INFO:
---------------
• Generated using OpenAI Whisper for transcription
• Slides created with GPT-4o AI assistance
• Presentations rendered with Reveal.js framework
• Speaker notes include fun facts and engaging examples

For support or questions, visit: https://slidegen.ai

Happy presenting!
`;
  }

  async cleanupBundle(bundleUrl: string): Promise<void> {
    try {
      const fileName = path.basename(bundleUrl);
      const filePath = path.join(this.bundleDir, fileName);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Cleaned up bundle file: ${fileName}`);
      }
    } catch (error) {
      console.error('Failed to cleanup bundle file:', error);
    }
  }
}