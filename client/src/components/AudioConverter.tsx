import { useState } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileAudio, ArrowRight, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AudioConverterProps {
  file: File;
  onConversionComplete: (convertedFile: File) => void;
  onCancel: () => void;
}

export default function AudioConverter({ file, onConversionComplete, onCancel }: AudioConverterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>('');
  const { toast } = useToast();

  const convertToMp3 = async () => {
    setIsLoading(true);
    setProgress(0);
    setStatus('Initializing converter...');

    try {
      const ffmpeg = new FFmpeg();
      
      // Load FFmpeg with progress tracking
      ffmpeg.on('progress', ({ progress: p }) => {
        setProgress(Math.round(p * 100));
      });

      ffmpeg.on('log', ({ message }) => {
        console.log('FFmpeg:', message);
        if (message.includes('time=')) {
          setStatus('Converting audio...');
        }
      });

      setStatus('Loading FFmpeg...');
      await ffmpeg.load();

      setStatus('Preparing file...');
      setProgress(20);

      // Write input file
      await ffmpeg.writeFile('input', await fetchFile(file));

      setStatus('Converting to MP3...');
      setProgress(40);

      // Convert to MP3 with good quality settings
      await ffmpeg.exec([
        '-i', 'input',
        '-acodec', 'mp3',
        '-ab', '128k',
        '-ar', '44100',
        '-ac', '2',
        'output.mp3'
      ]);

      setStatus('Finalizing...');
      setProgress(90);

      // Read output file
      const data = await ffmpeg.readFile('output.mp3');
      
      // Create converted file
      const convertedFile = new File(
        [data], 
        `${file.name.replace(/\.[^/.]+$/, '')}.mp3`,
        { type: 'audio/mpeg' }
      );

      setProgress(100);
      setStatus('Conversion complete!');

      toast({
        title: 'Audio Converted',
        description: `Successfully converted ${file.name} to MP3 format.`,
      });

      setTimeout(() => {
        onConversionComplete(convertedFile);
      }, 500);

    } catch (error) {
      console.error('Conversion error:', error);
      toast({
        title: 'Conversion Failed',
        description: 'Failed to convert audio file. Please try a different file.',
        variant: 'destructive',
      });
      setStatus('Conversion failed');
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg border border-gray-200/50 dark:border-gray-700/50">
      <div className="text-center mb-6">
        <FileAudio className="h-12 w-12 mx-auto mb-3 text-orange-500" />
        <h3 className="text-lg font-semibold mb-2">Convert Audio File</h3>
        <p className="text-sm text-muted-foreground">
          Your file needs to be converted to MP3 format for processing
        </p>
      </div>

      <Alert className="mb-6">
        <AlertDescription>
          <div className="flex items-center justify-between text-sm">
            <div>
              <strong>{file.name}</strong>
              <br />
              <span className="text-muted-foreground">
                {file.type || 'Unknown format'} • {formatFileSize(file.size)}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 mx-2 text-muted-foreground" />
            <div className="text-right">
              <strong>MP3 Format</strong>
              <br />
              <span className="text-muted-foreground">
                audio/mpeg • Optimized
              </span>
            </div>
          </div>
        </AlertDescription>
      </Alert>

      {isLoading && (
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span>{status}</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      <div className="flex gap-3">
        <Button
          onClick={onCancel}
          variant="outline"
          className="flex-1"
          disabled={isLoading}
          data-testid="button-cancel-conversion"
        >
          Cancel
        </Button>
        <Button
          onClick={convertToMp3}
          disabled={isLoading}
          className="flex-1"
          data-testid="button-convert-audio"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
          ) : progress === 100 ? (
            <Check className="h-4 w-4 mr-2" />
          ) : (
            <FileAudio className="h-4 w-4 mr-2" />
          )}
          {progress === 100 ? 'Complete' : isLoading ? 'Converting...' : 'Convert to MP3'}
        </Button>
      </div>
    </div>
  );
}