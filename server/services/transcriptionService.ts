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
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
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
}