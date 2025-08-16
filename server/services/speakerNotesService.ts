import fs from 'fs';
import path from 'path';
import { Slide } from '@shared/schema';

export class SpeakerNotesService {
  private notesDir = path.join(process.cwd(), 'public', 'slides', 'notes');

  constructor() {
    // Ensure notes directory exists
    if (!fs.existsSync(this.notesDir)) {
      fs.mkdirSync(this.notesDir, { recursive: true });
    }
  }

  async generateNotesFile(jobId: string, slides: Slide[], presentationTitle: string): Promise<string> {
    try {
      const notesContent = this.formatNotesAsMarkdown(slides, presentationTitle);
      const fileName = `speaker_notes_${jobId}.md`;
      const filePath = path.join(this.notesDir, fileName);
      
      fs.writeFileSync(filePath, notesContent, 'utf-8');
      
      // Return URL for download
      return `/slides/notes/${fileName}`;
    } catch (error) {
      console.error('Failed to generate speaker notes file:', error);
      throw new Error('Failed to generate speaker notes file');
    }
  }

  async generateTextFile(jobId: string, slides: Slide[], presentationTitle: string): Promise<string> {
    try {
      const notesContent = this.formatNotesAsText(slides, presentationTitle);
      const fileName = `speaker_notes_${jobId}.txt`;
      const filePath = path.join(this.notesDir, fileName);
      
      fs.writeFileSync(filePath, notesContent, 'utf-8');
      
      // Return URL for download
      return `/slides/notes/${fileName}`;
    } catch (error) {
      console.error('Failed to generate speaker notes text file:', error);
      throw new Error('Failed to generate speaker notes text file');
    }
  }

  private formatNotesAsMarkdown(slides: Slide[], presentationTitle: string): string {
    let content = `# Speaker Notes: ${presentationTitle}\n\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    content += `---\n\n`;

    slides.forEach((slide, index) => {
      content += `## Slide ${index + 1}: ${slide.title}\n\n`;
      
      // Add bullet points
      if (slide.bullets && slide.bullets.length > 0) {
        content += `**Key Points:**\n`;
        slide.bullets.forEach(bullet => {
          content += `- ${bullet}\n`;
        });
        content += `\n`;
      }

      // Add speaker notes
      if (slide.speakerNotes) {
        content += `**Speaker Notes:**\n`;
        content += `${slide.speakerNotes}\n\n`;
      } else {
        content += `**Speaker Notes:**\n`;
        content += `*No notes available for this slide.*\n\n`;
      }

      content += `---\n\n`;
    });

    content += `## Presentation Tips\n\n`;
    content += `- Maintain eye contact with your audience\n`;
    content += `- Use the speaker notes as a guide, not a script\n`;
    content += `- Practice transitions between slides\n`;
    content += `- Allow time for questions after each major section\n`;

    return content;
  }

  private formatNotesAsText(slides: Slide[], presentationTitle: string): string {
    let content = `SPEAKER NOTES: ${presentationTitle.toUpperCase()}\n`;
    content += `${'='.repeat(50)}\n\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n\n`;

    slides.forEach((slide, index) => {
      content += `SLIDE ${index + 1}: ${slide.title.toUpperCase()}\n`;
      content += `${'-'.repeat(30)}\n\n`;
      
      // Add bullet points
      if (slide.bullets && slide.bullets.length > 0) {
        content += `KEY POINTS:\n`;
        slide.bullets.forEach(bullet => {
          content += `• ${bullet}\n`;
        });
        content += `\n`;
      }

      // Add speaker notes
      if (slide.speakerNotes) {
        content += `SPEAKER NOTES:\n`;
        content += `${slide.speakerNotes}\n\n`;
      } else {
        content += `SPEAKER NOTES:\n`;
        content += `No notes available for this slide.\n\n`;
      }

      content += `\n`;
    });

    content += `PRESENTATION TIPS:\n`;
    content += `${'-'.repeat(20)}\n`;
    content += `• Maintain eye contact with your audience\n`;
    content += `• Use the speaker notes as a guide, not a script\n`;
    content += `• Practice transitions between slides\n`;
    content += `• Allow time for questions after each major section\n`;

    return content;
  }

  async cleanupNotesFile(noteUrl: string): Promise<void> {
    try {
      const fileName = path.basename(noteUrl);
      const filePath = path.join(this.notesDir, fileName);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Cleaned up notes file: ${fileName}`);
      }
    } catch (error) {
      console.error('Failed to cleanup notes file:', error);
    }
  }
}