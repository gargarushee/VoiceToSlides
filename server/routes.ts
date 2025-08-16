import { Router } from 'express';
import multer from 'multer';
import { createServer } from 'http';
import { storage } from './storage';
import { TranscriptionService } from './services/transcriptionService';
import { SlideGeneratorService } from './services/slideGenerator';
import { RenderService } from './services/renderService';
import { PptxGeneratorService } from './services/pptxGenerator';
import { SpeakerNotesService } from './services/speakerNotesService';
import { BundleService } from './services/bundleService';
import { createJobSchema } from '@shared/schema';
import path from 'path';
import fs from 'fs';

const router = Router();
const transcriptionService = new TranscriptionService();
const slideGeneratorService = new SlideGeneratorService();
const renderService = new RenderService();
const pptxGeneratorService = new PptxGeneratorService();
const speakerNotesService = new SpeakerNotesService();
const bundleService = new BundleService();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files and common browser-recorded formats
    const allowedMimes = [
      'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 
      'audio/webm', 'audio/mp4', 'audio/x-m4a', 'audio/x-wav',
      'audio/vnd.wav', 'audio/wave', 'application/octet-stream'
    ];
    
    // Also check file extension as backup
    const allowedExtensions = ['.mp3', '.wav', '.ogg', '.webm', '.m4a'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExt)) {
      console.log(`Accepting file: ${file.originalname}, MIME: ${file.mimetype}`);
      cb(null, true);
    } else {
      console.log(`Rejecting file: ${file.originalname}, MIME: ${file.mimetype}`);
      cb(new Error(`Only audio files are allowed. Got: ${file.mimetype}`));
    }
  },
});

// Create job endpoint
router.post('/api/jobs', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    // Validate options
    const options = createJobSchema.parse({
      format: req.body.format || 'html',
      minSlides: parseInt(req.body.minSlides) || 5,
      theme: req.body.theme || 'simple',
      includeSpeakerNotes: req.body.includeSpeakerNotes === 'true' || req.body.includeSpeakerNotes === true,
    });

    // Create job
    const job = await storage.createJob(options);
    
    // Update job with theme
    await storage.updateJob(job.id, { theme: options.theme });
    
    // Create a properly named file for OpenAI
    const originalName = req.file.originalname;
    const extension = path.extname(originalName).toLowerCase();
    const properFilePath = req.file.path + extension;
    
    console.log('Original file:', req.file.path);
    console.log('Renaming to:', properFilePath);
    console.log('Original name:', originalName);
    
    // Copy file with proper extension
    fs.copyFileSync(req.file.path, properFilePath);

    // Start processing asynchronously
    processAudioJob(job.id, properFilePath, req.file.path, options).catch(error => {
      console.error('Job processing error:', error);
      storage.updateJob(job.id, { 
        status: 'error', 
        error: error.message || 'Processing failed' 
      });
    });

    res.json({ jobId: job.id });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : 'Invalid request' 
    });
  }
});

// Get job status endpoint
router.get('/api/jobs/:id', async (req, res) => {
  try {
    const job = await storage.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const response = {
      status: job.status,
      results: job.results,
      transcript: job.transcript,
      error: job.error,
      progress: getProgressPercentage(job.status),
      theme: job.theme || 'simple',
    };

    res.json(response);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List all jobs endpoint
router.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await storage.getAllJobs();
    res.json(jobs.map(job => ({
      id: job.id,
      status: job.status,
      createdAt: job.createdAt,
      results: job.results,
    })));
  } catch (error) {
    console.error('List jobs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete job endpoint
router.delete('/api/jobs/:id', async (req, res) => {
  try {
    const deleted = await storage.deleteJob(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
router.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      openai: process.env.OPENAI_API_KEY ? 'configured' : 'missing',
    }
  });
});

// Async job processing function
async function processAudioJob(
  jobId: string, 
  audioFilePath: string, 
  originalFilePath: string,
  options: { format: string; minSlides: number; theme: string; includeSpeakerNotes: boolean }
) {
  try {
    // Update status to transcribing
    await storage.updateJob(jobId, { status: 'transcribing' });

    // Skip preprocessing and transcribe directly
    const transcript = await transcriptionService.transcribeAudio(audioFilePath);
    await storage.updateJob(jobId, { transcript });

    // Update status to generating slides
    await storage.updateJob(jobId, { status: 'generating' });

    // Generate slides
    const presentationData = await slideGeneratorService.generateSlides(transcript, {
      minSlides: options.minSlides,
      theme: options.theme,
      includeSpeakerNotes: options.includeSpeakerNotes,
    });

    await storage.updateJob(jobId, { presentationData });

    // Update status to rendering
    await storage.updateJob(jobId, { status: 'rendering' });

    // Render outputs based on format
    const results: { htmlUrl?: string; pdfUrl?: string; pptxUrl?: string; slides?: any[]; speakerNotesUrl?: string; speakerNotesTextUrl?: string; bundleUrl?: string } = {};

    // Include slide data for preview (ensure speaker notes are always strings)
    results.slides = presentationData.slides.map(slide => ({
      ...slide,
      speakerNotes: slide.speakerNotes || ''
    }));

    // Generate speaker notes files if speaker notes are included
    if (options.includeSpeakerNotes && presentationData.slides.some(slide => slide.speakerNotes)) {
      try {
        results.speakerNotesUrl = await speakerNotesService.generateNotesFile(
          jobId, 
          presentationData.slides, 
          presentationData.title
        );
        results.speakerNotesTextUrl = await speakerNotesService.generateTextFile(
          jobId, 
          presentationData.slides, 
          presentationData.title
        );
      } catch (error) {
        console.error('Failed to generate speaker notes files:', error);
        // Continue without speaker notes files
      }
    }

    if (options.format === 'html' || options.format === 'both' || options.format === 'all') {
      results.htmlUrl = await renderService.renderHTML(presentationData);
    }

    if (options.format === 'pdf' || options.format === 'both' || options.format === 'all') {
      results.pdfUrl = await renderService.renderPDF(presentationData);
    }

    if (options.format === 'pptx' || options.format === 'all') {
      results.pptxUrl = await pptxGeneratorService.generatePptx({
        slides: presentationData.slides.map(slide => ({
          ...slide,
          speakerNotes: slide.speakerNotes || ''
        })),
        title: `AI-Generated Presentation - ${new Date().toLocaleDateString()}`,
        theme: options.theme
      });
    }

    // Create presentation bundle if multiple formats are available
    if (options.format === 'all' || (results.pptxUrl && (results.speakerNotesUrl || results.speakerNotesTextUrl))) {
      try {
        const bundleFiles = {
          pptxPath: results.pptxUrl ? path.join(process.cwd(), 'public', results.pptxUrl) : undefined,
          speakerNotesPath: results.speakerNotesUrl ? path.join(process.cwd(), 'public', results.speakerNotesUrl) : undefined,
          speakerNotesTextPath: results.speakerNotesTextUrl ? path.join(process.cwd(), 'public', results.speakerNotesTextUrl) : undefined,
          htmlPath: results.htmlUrl ? path.join(process.cwd(), 'public', results.htmlUrl) : undefined,
          pdfPath: results.pdfUrl ? path.join(process.cwd(), 'public', results.pdfUrl) : undefined,
        };

        results.bundleUrl = await bundleService.createPresentationBundle(
          jobId,
          presentationData.title,
          bundleFiles
        );
      } catch (error) {
        console.error('Failed to create presentation bundle:', error);
        // Continue without bundle
      }
    }

    // Mark job as done
    await storage.updateJob(jobId, { 
      status: 'done',
      results,
    });

    // Cleanup uploaded files
    cleanupFiles([audioFilePath, originalFilePath]);

  } catch (error) {
    console.error('Job processing failed:', error);
    
    // Check for specific error types
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const isCorruptedFile = errorMessage === 'CORRUPTED_AUDIO_FILE';
    const isEmptyTranscription = errorMessage === 'EMPTY_TRANSCRIPTION';
    
    let finalErrorMessage = errorMessage;
    if (isCorruptedFile) {
      finalErrorMessage = 'CORRUPTED_AUDIO_FILE';
    } else if (isEmptyTranscription) {
      finalErrorMessage = 'EMPTY_TRANSCRIPTION';
    }
    
    await storage.updateJob(jobId, { 
      status: 'error', 
      error: finalErrorMessage
    });

    // Cleanup on error
    cleanupFiles([audioFilePath, audioFilePath + '.processed']);
  }
}

function getProgressPercentage(status: string): number {
  const progressMap: Record<string, number> = {
    'queued': 0,
    'transcribing': 25,
    'generating': 50,
    'rendering': 75,
    'done': 100,
    'error': 0,
  };
  return progressMap[status] || 0;
}

function cleanupFiles(filePaths: string[]) {
  filePaths.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.warn('Failed to cleanup file:', filePath, error);
    }
  });
}

export function registerRoutes(app: any) {
  app.use(router);
  return createServer(app);
}

export default router;