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
    <Card className="glass-effect shadow-xl border-0 gradient-border">
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-1">Input Transcript</h2>
            <p className="text-sm text-slate-500">Share your content to get started</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              1
            </div>
          </div>
        </div>

        {/* Input Method Toggle */}
        <div className="mb-8">
          <div className="p-1 bg-slate-100 rounded-xl mb-6">
            <div className="grid grid-cols-2 gap-1">
              <Button
                variant={inputMethod === 'text' ? 'default' : 'ghost'}
                onClick={() => setInputMethod('text')}
                className={`transition-all duration-200 ${
                  inputMethod === 'text' 
                    ? 'bg-white shadow-sm text-primary-600 hover:text-primary-700' 
                    : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
                }`}
                data-testid="button-text-input"
              >
                <Keyboard className="w-4 h-4 mr-2" />
                Type Text
              </Button>
              <Button
                variant={inputMethod === 'file' ? 'default' : 'ghost'}
                onClick={() => setInputMethod('file')}
                className={`transition-all duration-200 ${
                  inputMethod === 'file' 
                    ? 'bg-white shadow-sm text-primary-600 hover:text-primary-700' 
                    : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
                }`}
                data-testid="button-file-upload"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </Button>
            </div>
          </div>
        </div>

        {/* Text Input Area */}
        {inputMethod === 'text' && (
          <div className="mb-8">
            <Label htmlFor="transcript" className="block text-sm font-semibold text-slate-700 mb-3">
              Paste your transcript here
            </Label>
            <div className="relative">
              <Textarea
                id="transcript"
                rows={12}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Today I'll explain our AI teaching assistant for schools in India. The problem is teacher shortages in rural areas. Our solution uses AI to support teachers, not replace them..."
                className="resize-none border-2 border-slate-200 focus:border-primary-400 rounded-xl bg-white/80 backdrop-blur-sm transition-all duration-200 text-slate-700 placeholder:text-slate-400"
                data-testid="textarea-transcript"
              />
              <div className="absolute bottom-3 right-3 text-xs text-slate-400 bg-white/80 px-2 py-1 rounded-md">
                {transcript.length} chars
              </div>
            </div>
            <div className="flex justify-between items-center mt-3">
              <div className="flex items-center space-x-4">
                <div className={`h-2 w-2 rounded-full ${transcript.length >= 50 ? 'bg-green-400' : 'bg-slate-300'}`}></div>
                <span className="text-xs text-slate-500" data-testid="text-char-count">
                  {transcript.length >= 50 ? 'Good length!' : 'Need at least 50 characters'}
                </span>
              </div>
              <span className="text-xs text-slate-400">Recommended: 500-2000 characters</span>
            </div>
          </div>
        )}

        {/* File Upload Area */}
        {inputMethod === 'file' && (
          <div className="mb-8">
            <div className="relative">
              <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept=".txt"
                onChange={handleFileUpload}
                data-testid="input-file-upload"
              />
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-primary-400 hover:bg-primary-50/30 transition-all duration-300 cursor-pointer group">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Upload className="w-8 h-8 text-primary-600" />
                </div>
                <p className="text-slate-700 font-medium mb-2">Drop your transcript file here or click to browse</p>
                <p className="text-sm text-slate-500 mb-4">Supports .txt files up to 5MB</p>
                <div className="inline-flex items-center space-x-2 text-xs text-slate-400">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Secure upload</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Configuration */}
        <div className="space-y-6 mb-8">
          <div>
            <Label className="block text-sm font-semibold text-slate-700 mb-3">Presentation Theme</Label>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger className="border-2 border-slate-200 focus:border-primary-400 rounded-xl bg-white/80 backdrop-blur-sm" data-testid="select-theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                <SelectItem value="simple" className="rounded-lg">✨ Simple (Default)</SelectItem>
                <SelectItem value="black" className="rounded-lg">🌙 Black</SelectItem>
                <SelectItem value="white" className="rounded-lg">☀️ White</SelectItem>
                <SelectItem value="league" className="rounded-lg">🎯 League</SelectItem>
                <SelectItem value="beige" className="rounded-lg">📜 Beige</SelectItem>
                <SelectItem value="serif" className="rounded-lg">📖 Serif</SelectItem>
                <SelectItem value="night" className="rounded-lg">🌃 Night</SelectItem>
                <SelectItem value="solarized" className="rounded-lg">🌅 Solarized</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="block text-sm font-semibold text-slate-700 mb-3">Target Slides</Label>
            <Input
              type="number"
              min={5}
              max={20}
              value={targetSlides}
              onChange={(e) => setTargetSlides(parseInt(e.target.value) || 5)}
              className="border-2 border-slate-200 focus:border-primary-400 rounded-xl bg-white/80 backdrop-blur-sm"
              data-testid="input-target-slides"
            />
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={transcript.length < 50 || isGenerating}
          className="w-full h-14 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-600 hover:from-primary-600 hover:via-purple-600 hover:to-primary-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 text-lg"
          data-testid="button-generate"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-3 animate-spin" />
              Creating Magic...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5 mr-3" />
              Generate Presentation
            </>
          )}
        </Button>

        {/* Processing Status */}
        {isGenerating && (
          <div className="mt-6 p-6 bg-gradient-to-r from-primary-50 to-purple-50 border-2 border-primary-100 rounded-xl animate-pulse">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center mr-4">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
              <div>
                <span className="text-primary-700 font-semibold text-lg">AI is working on your slides...</span>
                <p className="text-primary-600 text-sm">This usually takes 10-30 seconds</p>
              </div>
            </div>
            <div className="w-full bg-primary-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-primary-500 to-purple-500 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
