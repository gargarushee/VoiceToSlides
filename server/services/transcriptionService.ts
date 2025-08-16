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
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        throw new Error(`Audio file not found: ${filePath}`);
      }

      console.log('Transcribing file:', filePath);
      console.log('File size:', fs.statSync(filePath).size);

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
        model: 'whisper-1',
        response_format: 'text',
      });

      console.log('Transcription completed successfully');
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