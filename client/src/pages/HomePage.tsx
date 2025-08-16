import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Mic, Upload, Sparkles, FileText, Download, HelpCircle } from 'lucide-react';
import AudioRecorder from '@/components/AudioRecorder';
import AudioConverter from '@/components/AudioConverter';
import { apiRequest } from '@/lib/queryClient';

const themes = [
  { value: 'simple', label: '✨ Simple (Default)' },
  { value: 'professional', label: '💼 Professional' },
  { value: 'fun', label: '🎉 Fun' },
  { value: 'comic', label: '💬 Comic' },
  { value: 'black', label: '🌙 Black' },
  { value: 'white', label: '☀️ White' },
  { value: 'league', label: '🎯 League' },
  { value: 'night', label: '🌃 Night' },
  { value: 'solarized', label: '🌅 Solarized' },
];

const formats = [
  { value: 'html', label: 'HTML Presentation', icon: FileText },
  { value: 'pdf', label: 'PDF Document', icon: Download },
  { value: 'pptx', label: 'PowerPoint (PPTX)', icon: Sparkles },
  { value: 'all', label: 'All Formats (HTML + PDF + PPTX)', icon: Upload },
];

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [needsConversion, setNeedsConversion] = useState<File | null>(null);
  const [options, setOptions] = useState({
    format: 'html',
    theme: 'simple',
    minSlides: 5,
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: { audioFile: File; options: typeof options }) => {
      const formData = new FormData();
      formData.append('audio', data.audioFile);
      formData.append('format', data.options.format);
      formData.append('theme', data.options.theme);
      formData.append('minSlides', data.options.minSlides.toString());

      const response = await fetch('/api/jobs', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Job Created',
        description: 'Your audio is being processed. You will be redirected to track progress.',
      });
      setLocation(`/job/${data.jobId}`);
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create job';
      
      // Check for corrupted file error from server
      if (errorMessage.includes('CORRUPTED_AUDIO_FILE') || errorMessage.includes('corrupted') || errorMessage.includes('invalid_file')) {
        toast({
          title: 'Corrupted Audio File',
          description: 'Your audio file appears to be corrupted or damaged. Please try uploading a different file.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    },
  });

  const handleSubmit = async () => {
    if (!audioFile) {
      toast({
        title: 'No Audio File',
        description: 'Please record or upload an audio file first.',
        variant: 'destructive',
      });
      return;
    }

    // Final validation before submission
    const isValid = await validateAudioFile(audioFile);
    if (!isValid) {
      setAudioFile(null);
      return;
    }

    createJobMutation.mutate({ audioFile, options });
  };

  const validateAudioFile = async (file: File): Promise<boolean> => {
    // Basic file validation
    if (file.size === 0) {
      toast({
        title: 'Corrupted Audio File',
        description: 'The selected file appears to be empty or corrupted. Please choose a different file.',
        variant: 'destructive',
      });
      return false;
    }

    // Check minimum file size (very small files are likely corrupted)
    if (file.size < 1000) { // 1KB minimum
      toast({
        title: 'File Too Small',
        description: 'The audio file is too small to contain meaningful audio. Please record a longer message.',
        variant: 'destructive',
      });
      return false;
    }

    // Check maximum file size (25MB limit)
    if (file.size > 25 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: 'Audio file must be under 25MB. Please use a shorter recording or compress the file.',
        variant: 'destructive',
      });
      return false;
    }

    // Try to read file header to validate it's a real file
    try {
      const fileReader = new FileReader();
      await new Promise((resolve, reject) => {
        fileReader.onload = resolve;
        fileReader.onerror = reject;
        fileReader.readAsArrayBuffer(file.slice(0, 100)); // Read first 100 bytes
      });
    } catch (error) {
      toast({
        title: 'Corrupted Audio File',
        description: 'Unable to read the file. It may be corrupted or damaged. Please try a different file.',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file first
      const isValid = await validateAudioFile(file);
      if (!isValid) {
        event.target.value = ''; // Clear the input
        return;
      }

      // Check if file needs conversion
      const supportedMimeTypes = ['audio/mpeg', 'audio/mp3'];
      const supportedExtensions = ['.mp3'];
      const fileExt = file.name.toLowerCase().split('.').pop();
      
      const isSupported = supportedMimeTypes.includes(file.type) || 
                         supportedExtensions.includes(`.${fileExt}`);
      
      if (isSupported) {
        setAudioFile(file);
        setNeedsConversion(null);
      } else {
        // File needs conversion
        setNeedsConversion(file);
        setAudioFile(null);
        toast({
          title: 'Audio Conversion Required',
          description: `${file.name} will be converted to MP3 format for processing.`,
        });
      }
    }
  };

  const handleConversionComplete = (convertedFile: File) => {
    setAudioFile(convertedFile);
    setNeedsConversion(null);
    toast({
      title: 'Conversion Complete',
      description: 'Your audio file is now ready for processing.',
    });
  };

  const handleConversionCancel = () => {
    setNeedsConversion(null);
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <div className="flex justify-between items-start mb-6">
          <div className="invisible w-24"></div>
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-pink-400 bg-clip-text text-transparent mb-4">
              <Sparkles className="h-8 w-8 text-green-500" />
              <h1 className="text-4xl font-bold">SlideGen AI</h1>
            </div>
            <p className="text-xl text-muted-foreground mb-2">
              Transform your voice into professional presentations
            </p>
            <p className="text-sm text-muted-foreground">
              Record or upload up to 3 minutes of audio and get a polished slide deck with speaker notes
            </p>
          </div>
          <Link href="/how-to">
            <Button variant="outline" className="glass-modern border-green-200/50 dark:border-green-700/50 hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-all duration-300" data-testid="button-how-to">
              <HelpCircle className="mr-2 h-4 w-4" />
              How to Use
            </Button>
          </Link>
        </div>
      </div>

      {needsConversion ? (
        <div className="mb-8">
          <AudioConverter
            file={needsConversion}
            onConversionComplete={handleConversionComplete}
            onCancel={handleConversionCancel}
          />
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {/* Audio Input Section */}
          <Card className="glass-modern border-white/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="h-5 w-5" />
                Audio Input
              </CardTitle>
              <CardDescription>
                Record your presentation or upload an audio file (MP3, WAV, OGG, WebM, M4A)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <AudioRecorder onRecordingComplete={setAudioFile} />
              
              <div className="text-center text-sm text-muted-foreground">or</div>
              
              <div className="space-y-2">
                <Label htmlFor="audio-upload">Upload Audio File</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="audio-upload"
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="flex-1"
                    data-testid="input-audio-upload"
                  />
                  <Button variant="outline" size="icon" asChild>
                    <label htmlFor="audio-upload" className="cursor-pointer">
                      <Upload className="h-4 w-4" />
                    </label>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Supports: MP3, WAV, OGG, WebM, M4A, FLAC (auto-converts to MP3 if needed)
                </p>
              </div>

              {audioFile && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    📎 {audioFile.name} ({(audioFile.size / 1024 / 1024).toFixed(1)} MB)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

        {/* Options Section */}
        <Card className="glass-modern border-white/30">
          <CardHeader>
            <CardTitle>Presentation Options</CardTitle>
            <CardDescription>
              Customize your slide deck preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="format">Output Format</Label>
              <Select 
                value={options.format} 
                onValueChange={(value) => setOptions(prev => ({ ...prev, format: value }))}
              >
                <SelectTrigger data-testid="select-format">
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  {formats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      <div className="flex items-center gap-2">
                        <format.icon className="h-4 w-4" />
                        {format.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="theme">Presentation Theme</Label>
              <Select 
                value={options.theme} 
                onValueChange={(value) => setOptions(prev => ({ ...prev, theme: value }))}
              >
                <SelectTrigger data-testid="select-theme">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  {themes.map((theme) => (
                    <SelectItem key={theme.value} value={theme.value}>
                      {theme.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="minSlides">Minimum Slides</Label>
              <Select 
                value={options.minSlides.toString()} 
                onValueChange={(value) => setOptions(prev => ({ ...prev, minSlides: parseInt(value) }))}
              >
                <SelectTrigger data-testid="select-slides">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 slides</SelectItem>
                  <SelectItem value="7">7 slides</SelectItem>
                  <SelectItem value="10">10 slides</SelectItem>
                  <SelectItem value="12">12 slides</SelectItem>
                  <SelectItem value="15">15 slides</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        </div>
      )}

      {!needsConversion && (
        <div className="mt-8 text-center">
          <Button
            onClick={handleSubmit}
            disabled={!audioFile || createJobMutation.isPending}
            size="lg"
            className="bg-gradient-to-r from-green-500 to-pink-400 hover:from-green-600 hover:to-pink-500 text-white px-8 py-6 text-lg font-medium border-0"
            data-testid="button-generate"
          >
            {createJobMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                Creating Presentation...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 mr-2" />
                Generate Presentation
              </>
            )}
          </Button>
          
          <p className="text-sm text-muted-foreground mt-4">
            Processing typically takes 1-2 minutes depending on audio length
          </p>
        </div>
      )}
    </div>
  );
}