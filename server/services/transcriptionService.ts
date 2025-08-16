import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class TranscriptionService {
  async transcribeAudio(filePath: string): Promise<string> {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      // Read the file as a buffer and create a proper File-like object
      const audioBuffer = fs.readFileSync(filePath);
      const fileName = filePath.split('/').pop() || 'audio.mp3';
      
      // Create a File object that OpenAI can properly handle
      const file = new File([audioBuffer], fileName, {
        type: this.getMimeTypeFromFileName(fileName)
      });

      const transcription = await openai.audio.transcriptions.create({
        file: file,
        model: 'whisper-1',
        response_format: 'text',
        language: 'en',
      });

      return transcription.trim();
    } catch (error) {
      console.error('Transcription error:', error);
      throw new Error('Failed to transcribe audio');
    }
  }

  async preprocessAudio(inputPath: string, outputPath: string): Promise<void> {
    // In a real implementation, you'd use ffmpeg to normalize audio
    // For now, we'll just copy the file
    fs.copyFileSync(inputPath, outputPath);
  }

  private getMimeTypeFromFileName(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'webm': 'audio/webm',
      'ogg': 'audio/ogg',
      'm4a': 'audio/mp4',
      'mp4': 'audio/mp4',
      'flac': 'audio/flac'
    };
    return mimeTypes[ext || 'mp3'] || 'audio/mpeg';
  }
}