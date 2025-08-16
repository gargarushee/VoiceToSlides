import { z } from "zod";

// Presentation data structure
export const slideSchema = z.object({
  title: z.string(),
  bullets: z.array(z.string()).max(6), // Max 6 bullets per slide
  speakerNotes: z.string().optional(), // Speaker notes (1-3 sentences)
});

export const presentationSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  theme: z.enum(['simple', 'professional', 'fun', 'comic', 'black', 'white', 'league', 'night', 'solarized']).default('simple'),
  slides: z.array(slideSchema).min(5), // Minimum 5 slides
});

export const jobOptionsSchema = z.object({
  format: z.enum(['html', 'pdf', 'pptx', 'both', 'all']).default('html'),
  minSlides: z.number().min(5).default(5),
  theme: z.enum(['simple', 'professional', 'fun', 'comic', 'black', 'white', 'league', 'night', 'solarized']).default('simple'),
  includeSpeakerNotes: z.boolean().default(true),
});

export const jobSchema = z.object({
  id: z.string(),
  status: z.enum(['queued', 'processing', 'transcribing', 'generating', 'rendering', 'done', 'error']),
  transcript: z.string().optional(),
  presentationData: presentationSchema.optional(),
  theme: z.string().optional(),
  results: z.object({
    htmlUrl: z.string().optional(),
    pdfUrl: z.string().optional(),
    pptxUrl: z.string().optional(),
    slides: z.array(slideSchema).optional(),
    speakerNotesUrl: z.string().optional(),
    speakerNotesTextUrl: z.string().optional(),
  }).optional(),
  error: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Insert schemas
export const createJobSchema = jobOptionsSchema;

// Type exports
export type Slide = z.infer<typeof slideSchema>;
export type PresentationData = z.infer<typeof presentationSchema>;
export type JobOptions = z.infer<typeof jobOptionsSchema>;
export type Job = z.infer<typeof jobSchema>;
export type CreateJobRequest = z.infer<typeof createJobSchema>;

// API response schemas
export const jobResponseSchema = z.object({
  jobId: z.string(),
});

export const jobStatusResponseSchema = z.object({
  status: z.string(),
  results: z.object({
    htmlUrl: z.string().optional(),
    pdfUrl: z.string().optional(),
    pptxUrl: z.string().optional(),
    slides: z.array(slideSchema).optional(),
    speakerNotesUrl: z.string().optional(),
    speakerNotesTextUrl: z.string().optional(),
    bundleUrl: z.string().optional(),
  }).optional(),
  transcript: z.string().optional(),
  error: z.string().optional(),
  progress: z.number().optional(),
  theme: z.string().optional(),
});

export type JobResponse = z.infer<typeof jobResponseSchema>;
export type JobStatusResponse = z.infer<typeof jobStatusResponseSchema>;