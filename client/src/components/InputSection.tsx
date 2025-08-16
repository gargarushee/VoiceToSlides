import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Keyboard, Upload, Wand2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { PresentationData } from "@shared/schema";

interface InputSectionProps {
  onPresentationGenerated: (presentation: PresentationData, id: string) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
}

export default function InputSection({ 
  onPresentationGenerated, 
  isGenerating, 
  setIsGenerating 
}: InputSectionProps) {
  const [inputMethod, setInputMethod] = useState<'text' | 'file'>('text');
  const [transcript, setTranscript] = useState('');
  const [theme, setTheme] = useState('simple');
  const [targetSlides, setTargetSlides] = useState(5);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 5MB",
        variant: "destructive"
      });
      return;
    }

    const formData = new FormData();
    formData.append('transcript', file);

    try {
      const response = await apiRequest('POST', '/api/upload-transcript', formData);
      const data = await response.json();
      
      if (data.success) {
        setTranscript(data.transcript);
        toast({
          title: "File uploaded successfully",
          description: "Transcript has been extracted from your file"
        });
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to process file",
        variant: "destructive"
      });
    }
  };

  const handleGenerate = async () => {
    if (transcript.length < 50) {
      toast({
        title: "Transcript too short",
        description: "Please provide at least 50 characters of transcript content",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const response = await apiRequest('POST', '/api/generate-slides', {
        transcript,
        targetSlides,
        theme
      });

      const data = await response.json();
      
      if (data.success) {
        onPresentationGenerated(data.presentation, data.id);
        toast({
          title: "Presentation generated successfully!",
          description: `Created ${data.presentation.slides.length} slides`
        });
      }
    } catch (error) {
      let errorTitle = "Generation failed";
      let errorDescription = "Failed to generate presentation";
      
      if (error instanceof Error) {
        if (error.message.includes('quota') || error.message.includes('billing')) {
          errorTitle = "OpenAI Billing Required";
          errorDescription = "Please add billing to your OpenAI account to use the slide generation feature.";
        } else {
          errorDescription = error.message;
        }
      }
      
      toast({
        title: errorTitle,
        description: errorDescription,
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Input Transcript</h2>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">Step 1</span>
        </div>

        {/* Input Method Toggle */}
        <div className="mb-6">
          <div className="flex space-x-2 mb-4">
            <Button
              variant={inputMethod === 'text' ? 'default' : 'outline'}
              onClick={() => setInputMethod('text')}
              className="flex-1"
              data-testid="button-text-input"
            >
              <Keyboard className="w-4 h-4 mr-2" />
              Text Input
            </Button>
            <Button
              variant={inputMethod === 'file' ? 'default' : 'outline'}
              onClick={() => setInputMethod('file')}
              className="flex-1"
              data-testid="button-file-upload"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload File
            </Button>
          </div>
        </div>

        {/* Text Input Area */}
        {inputMethod === 'text' && (
          <div className="mb-6">
            <Label htmlFor="transcript" className="block text-sm font-medium text-gray-700 mb-2">
              Paste your transcript here
            </Label>
            <Textarea
              id="transcript"
              rows={12}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Today I'll explain our AI teaching assistant for schools in India. The problem is teacher shortages in rural areas. Our solution uses AI to support teachers, not replace them..."
              className="resize-none"
              data-testid="textarea-transcript"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500" data-testid="text-char-count">
                {transcript.length} characters
              </span>
              <span className="text-xs text-gray-500">Recommended: 500-2000 characters</span>
            </div>
          </div>
        )}

        {/* File Upload Area */}
        {inputMethod === 'file' && (
          <div className="mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Drop your transcript file here or click to browse</p>
              <p className="text-xs text-gray-500">Supports .txt files up to 5MB</p>
              <input
                type="file"
                className="hidden"
                accept=".txt"
                onChange={handleFileUpload}
                data-testid="input-file-upload"
              />
            </div>
          </div>
        )}

        {/* Configuration */}
        <div className="space-y-4 mb-6">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Presentation Theme</Label>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger data-testid="select-theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simple">Simple (Default)</SelectItem>
                <SelectItem value="black">Black</SelectItem>
                <SelectItem value="white">White</SelectItem>
                <SelectItem value="league">League</SelectItem>
                <SelectItem value="beige">Beige</SelectItem>
                <SelectItem value="serif">Serif</SelectItem>
                <SelectItem value="night">Night</SelectItem>
                <SelectItem value="solarized">Solarized</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Target Slides</Label>
            <Input
              type="number"
              min={5}
              max={20}
              value={targetSlides}
              onChange={(e) => setTargetSlides(parseInt(e.target.value) || 5)}
              data-testid="input-target-slides"
            />
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={transcript.length < 50 || isGenerating}
          className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
          data-testid="button-generate"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 mr-2" />
              Generate Presentation
            </>
          )}
        </Button>

        {/* Processing Status */}
        {isGenerating && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <Loader2 className="w-4 h-4 text-primary-500 animate-spin mr-3" />
              <span className="text-primary-700 font-medium">Processing transcript...</span>
            </div>
            <div className="mt-2 text-sm text-primary-600">
              AI is analyzing your content and generating slides
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
