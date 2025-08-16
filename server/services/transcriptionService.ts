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

      // Validate file integrity
      const fileStats = fs.statSync(filePath);
      console.log('Transcribing file:', filePath);
      console.log('File size:', fileStats.size);

      // Check for minimum file size (corrupted files are often 0 bytes or very small)
      if (fileStats.size < 100) {
        throw new Error('CORRUPTED_AUDIO_FILE');
      }

      // Attempt to read file to detect corruption
      try {
        const fileBuffer = fs.readFileSync(filePath);
        if (fileBuffer.length === 0) {
          throw new Error('CORRUPTED_AUDIO_FILE');
        }
      } catch (readError) {
        console.error('File read error:', readError);
        throw new Error('CORRUPTED_AUDIO_FILE');
      }

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
        model: 'whisper-1',
        response_format: 'text',
      });

      // Check if transcription is meaningful
      const trimmedTranscription = transcription.trim();
      if (!trimmedTranscription || trimmedTranscription.length < 5) {
        throw new Error('EMPTY_TRANSCRIPTION');
      }

      // Check for very short transcriptions that might indicate poor audio quality
      if (trimmedTranscription.length < 20) {
        console.warn('Warning: Very short transcription detected, audio may be unclear');
      }

      console.log('Transcription completed successfully');
      return trimmedTranscription;
    } catch (error: any) {
      console.error('Transcription error:', error);
      
      // Check for specific OpenAI error messages that indicate corrupted files
      if (error.message?.includes('CORRUPTED_AUDIO_FILE') || 
          error.message?.includes('invalid_file') ||
          error.message?.includes('unsupported_file') ||
          error.message?.includes('file_not_supported') ||
          error.code === 'invalid_file_format' ||
          (error.status >= 400 && error.status < 500 && error.message?.toLowerCase().includes('file'))) {
        throw new Error('CORRUPTED_AUDIO_FILE');
      }

      // Check for empty transcription
      if (error.message?.includes('EMPTY_TRANSCRIPTION')) {
        throw new Error('EMPTY_TRANSCRIPTION');
      }
      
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