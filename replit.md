# SlideGen AI

## Overview

SlideGen AI is a speech-to-slides application that transforms 3-minute audio recordings into professional presentation slide decks. Users can record or upload audio, and the system uses AI to transcribe the speech, generate structured slides with speaker notes, and export as HTML or PDF presentations.

## Recent Changes (August 16, 2025)

✓ Complete transformation from Employee Engagement platform to SlideGen AI
✓ Implemented audio recording and file upload functionality
✓ Built OpenAI Whisper integration for speech-to-text transcription  
✓ Added GPT-4o powered slide generation with structured JSON output
✓ Created Reveal.js HTML presentation renderer with speaker notes
✓ Implemented Puppeteer PDF generation from HTML presentations
✓ Built job queue system with real-time status tracking
✓ Added comprehensive frontend with audio recording, job tracking, and download functionality
✓ Designed clean gradient UI with glass effects and responsive layout

## Latest Speaker Notes Enhancements (August 16, 2025)

✓ Enhanced speaker notes generation with conversational style and engaging content
✓ Improved AI prompts to include fun facts, examples, and analogies in notes (max 100 words per slide)
✓ Created dedicated SpeakerNotesService for generating separate markdown and text files
✓ Built SpeakerNotesViewer component with expandable preview and navigation
✓ Added speaker notes file downloads in both Markdown (.md) and plain text (.txt) formats
✓ Implemented BundleService for creating comprehensive ZIP packages with all presentation files
✓ Added complete bundle download option combining PPTX, HTML, PDF, and speaker notes files
✓ Enhanced error handling with graceful fallbacks when speaker notes generation fails
✓ Updated UI to conditionally show speaker notes sections and download options
✓ Integrated speaker notes toggle in options with clear user guidance

## Enhanced Features Added (Latest)

✓ Advanced FFmpeg audio conversion supporting multiple formats (MP3, WAV, OGG, WebM, M4A, FLAC)
✓ Lottie animations and enhanced ProcessingAnimation component with step-by-step progress
✓ Dynamic slide preview with carousel navigation using SlidePreview component
✓ PPTX generation using PptxGenJS for PowerPoint-compatible downloads
✓ Enhanced theme options including Professional, Fun, and Comic themes
✓ Automatic emoji mapping for slide bullet points based on keywords
✓ Multiple download formats: HTML, PDF, PPTX, and "All Formats" option
✓ Real-time progress feedback with "Analyzing your words..." and "Crafting slides..." messages
✓ Improved mobile-responsive design and accessibility features
✓ Comprehensive corrupted audio file error handling with client-side validation
✓ User-friendly popup notifications for file upload issues and processing errors
✓ Enhanced transcription service with file integrity checks and meaningful error messages
✓ Expanded audio format support (MP3, WAV, M4A, OGG, FLAC) with increased 50MB file limit
✓ Drag-and-drop file upload functionality with visual feedback and validation
✓ Empty transcription detection and user guidance for better audio recording
✓ Enhanced error categorization with specific messages for different failure types

## Latest UI Enhancements (August 16, 2025)

✓ Green, pink, and lemon yellow color theme implementation across entire application
✓ Gamified background with animated gradient shifts and floating geometric shapes
✓ Modern glassmorphism effects with enhanced blur and transparency
✓ Dynamic floating orbs with drift, morph, and orbital animations
✓ Quest-style decorative elements and SVG path animations
✓ Enhanced progress bars and achievement badges with theme-consistent colors
✓ Improved dark mode compatibility with new color palette
✓ Advanced animation keyframes: pulse-scale, drift, orbit, morph, gradient-shift
✓ Toned down color intensity for improved visual comfort and modern aesthetic
✓ Refined background gradients and particle effects with subtle opacity levels

## User Preferences

Preferred communication style: Simple, everyday language.

## Documentation

✓ Comprehensive README.md with feature descriptions and usage examples
✓ Screenshot documentation system with automated capture scripts  
✓ Technical architecture overview with component breakdown
✓ Error handling documentation with troubleshooting guide
✓ Contributing guidelines and development setup instructions
✓ Performance metrics and optimization details

## System Architecture

### Frontend Architecture
React with TypeScript using Vite for fast development. Modern UI with shadcn/ui components, TailwindCSS styling with gradient themes and glass effects. Audio recording uses MediaRecorder API with real-time waveform display and duration limits. Job tracking with real-time polling and progress indicators. Wouter for lightweight routing and TanStack Query for API state management.

### Backend Architecture  
Express.js server with service-oriented architecture. Core services include TranscriptionService (OpenAI Whisper), SlideGeneratorService (GPT-4o for structured slide generation), and RenderService (Reveal.js HTML + Puppeteer PDF). Multer handles file uploads with audio format validation and size limits. Async job processing with status tracking and file cleanup.

### AI Pipeline
1. **Audio Processing**: MediaRecorder captures audio → multer upload → file validation
2. **Transcription**: OpenAI Whisper API converts speech to text with high accuracy
3. **Slide Generation**: GPT-4o processes transcript → structured JSON with slides, bullets, speaker notes
4. **Rendering**: Reveal.js template engine → HTML presentation with speaker notes support  
5. **Export**: Puppeteer headless browser → PDF generation from HTML
6. **Delivery**: File serving with signed URLs and automatic cleanup

### Data Schema
Presentation data structure with slides containing title, bullets (max 6 per slide, 8 words each), and speaker notes. Job tracking with status progression (queued → transcribing → generating → rendering → done). Theme support for multiple Reveal.js presentation styles. Format options for HTML, PDF, or both outputs.

### File Management
Temporary file storage for uploads with automatic cleanup. Public directory for generated presentations. Support for multiple audio formats (MP3, WAV, WebM, OGG). 3-minute maximum recording duration with client-side enforcement.

## External Dependencies

**Frontend Libraries**
- React 18 with TypeScript and Vite for fast development
- shadcn/ui component library with Radix UI primitives  
- TailwindCSS for utility-first styling with custom gradients
- MediaRecorder API for audio capture with format controls
- Wouter for lightweight client-side routing
- TanStack Query for server state management and real-time updates

**Backend Services**
- Express.js web framework with TypeScript
- OpenAI API integration for Whisper (transcription) and GPT-4o (slide generation)
- Multer for multipart file upload handling with audio validation
- Puppeteer for headless PDF generation from HTML presentations
- Reveal.js for professional presentation rendering with speaker notes

**AI and Processing**
- OpenAI Whisper API for high-quality speech-to-text transcription
- GPT-4o for structured slide generation with JSON schema validation
- Automatic slide enhancement with default slides for minimum requirements
- Theme selection and customization for different presentation styles

**File and Storage**
- In-memory job storage with Map-based implementation (production: database)
- Temporary file handling with automatic cleanup after processing
- Public file serving for generated presentations with URL signing
- Support for multiple audio formats and comprehensive validation

**Development Tools**
- TypeScript for full-stack type safety
- Zod schemas for runtime validation and type inference
- ESBuild for production server bundling
- Hot reload and development server with Vite integration