# Screenshots Directory

This directory contains screenshots demonstrating the key features of SlideGen AI.

## Screenshot Descriptions

### homepage.png
**Home Page - Audio Input Interface**
- Shows the main landing page with:
  - SlideGen AI branding with green/pink gradient
  - Audio recording section with microphone button and waveform
  - Drag-and-drop file upload zone with visual feedback
  - Format selection (HTML, PDF, PPTX, All)
  - Theme picker (Professional, Fun, Comic, etc.)
  - Minimum slides configuration
  - "Generate Presentation" button
  - Modern glassmorphism design with floating particles

### howto.png
**How-To Guide - Gamified Instructions**
- Displays the interactive tutorial page with:
  - Quest-style step-by-step guide
  - Animated icons for each step (microphone, upload, processing, download)
  - Achievement badges and progress indicators
  - Tips for better audio recording
  - Modern gradient background with floating geometric shapes
  - "Start Creating Now" call-to-action button

### processing.png
**Processing Animation - Real-time Feedback**
- Shows the job processing page with:
  - Lottie animations for each stage
  - Progress indicators: "Analyzing your words", "Crafting slides", "Polishing presentation"
  - Real-time status updates
  - Modern loading animations
  - Step-by-step progress visualization

### slidepreview.png
**Slide Preview - Interactive Results**
- Demonstrates the completed presentation view with:
  - Carousel navigation through generated slides
  - Slide content with titles and bullet points
  - Speaker notes for each slide
  - Download options for multiple formats
  - Responsive grid layout
  - Professional presentation styling

### error-handling.png
**Error Handling - User-Friendly Feedback**
- Shows comprehensive error handling with:
  - Corrupted audio file detection message
  - Empty transcription guidance
  - File format validation errors
  - Troubleshooting tips and best practices
  - Clear recovery instructions
  - Color-coded alert cards (red for errors, orange for warnings)

## How to Generate Screenshots

To capture actual screenshots of the application:

1. Ensure the development server is running:
   ```bash
   npm run dev
   ```

2. Use a browser screenshot tool or script:
   ```bash
   # Example with Puppeteer
   node scripts/capture-screenshots.js
   ```

3. Screenshots will be saved in this directory

## Usage in Documentation

These screenshots are referenced in the main README.md file to provide visual examples of the application's features and user interface.