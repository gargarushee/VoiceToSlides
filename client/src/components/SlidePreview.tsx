import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Eye, FileText, Download, Presentation, FileImage } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Slide {
  title: string;
  bullets: string[];
  speakerNotes?: string;
}

interface SlidePreviewProps {
  slides: Slide[];
  theme: string;
  onDownload: (format: 'html' | 'pdf' | 'pptx') => void;
  downloadUrls?: {
    html?: string;
    pdf?: string;
    pptx?: string;
    speakerNotesUrl?: string;
    speakerNotesTextUrl?: string;
    bundleUrl?: string;
  };
}

const themeStyles = {
  simple: {
    bg: 'bg-white dark:bg-gray-900',
    text: 'text-gray-900 dark:text-gray-100',
    accent: 'text-blue-600 dark:text-blue-400',
    border: 'border-gray-200 dark:border-gray-700'
  },
  black: {
    bg: 'bg-gray-900',
    text: 'text-white',
    accent: 'text-yellow-400',
    border: 'border-gray-700'
  },
  white: {
    bg: 'bg-white',
    text: 'text-gray-900',
    accent: 'text-blue-600',
    border: 'border-gray-300'
  },
  league: {
    bg: 'bg-gradient-to-br from-gray-800 to-gray-900',
    text: 'text-white',
    accent: 'text-green-400',
    border: 'border-gray-600'
  },
  night: {
    bg: 'bg-gradient-to-br from-purple-900 to-indigo-900',
    text: 'text-white',
    accent: 'text-cyan-300',
    border: 'border-purple-600'
  },
  solarized: {
    bg: 'bg-gradient-to-br from-yellow-50 to-orange-50',
    text: 'text-gray-800',
    accent: 'text-orange-600',
    border: 'border-orange-200'
  }
};

export default function SlidePreview({ slides, theme, onDownload, downloadUrls }: SlidePreviewProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  const themeStyle = themeStyles[theme as keyof typeof themeStyles] || themeStyles.simple;

  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const formatBulletWithEmojis = (bullet: string): string => {
    // Simple emoji mapping for common keywords
    const emojiMap: Record<string, string> = {
      'important': '⚡',
      'key': '🔑',
      'benefit': '✨',
      'advantage': '💫',
      'growth': '📈',
      'success': '🎯',
      'challenge': '🚧',
      'solution': '💡',
      'feature': '🛠️',
      'data': '📊',
      'analysis': '🔍',
      'performance': '📈',
      'efficiency': '⚡',
      'innovation': '🚀',
      'strategy': '🎲',
      'team': '👥',
      'customer': '👤',
      'market': '🏪',
      'revenue': '💰',
      'profit': '💎',
      'cost': '💸'
    };

    let formattedBullet = bullet;
    Object.entries(emojiMap).forEach(([keyword, emoji]) => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      if (regex.test(formattedBullet) && !formattedBullet.includes(emoji)) {
        formattedBullet = formattedBullet.replace(regex, `${keyword} ${emoji}`);
      }
    });

    return formattedBullet;
  };

  if (!slides.length) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="p-8 text-center">
          <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <p className="text-muted-foreground">No slides available</p>
        </CardContent>
      </Card>
    );
  }

  const currentSlideData = slides[currentSlide];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Slide Preview */}
      <Card className={cn("overflow-hidden", themeStyle.border)}>
        <CardContent className="p-0">
          <div className={cn("aspect-[16/9] p-8 flex flex-col", themeStyle.bg, themeStyle.text)}>
            {/* Slide Title */}
            <h1 className={cn("text-3xl md:text-4xl font-bold mb-8 text-center", themeStyle.accent)}>
              {currentSlideData.title}
            </h1>

            {/* Slide Content */}
            <div className="flex-1 space-y-4">
              {currentSlideData.bullets.map((bullet, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className={cn("w-2 h-2 rounded-full mt-2 flex-shrink-0", themeStyle.accent.replace('text-', 'bg-'))} />
                  <p className="text-lg md:text-xl leading-relaxed">
                    {formatBulletWithEmojis(bullet)}
                  </p>
                </div>
              ))}
            </div>

            {/* Slide Number */}
            <div className="text-right mt-8">
              <Badge variant="outline" className={cn("text-sm", themeStyle.border)}>
                {currentSlide + 1} of {slides.length}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between">
        <Button
          onClick={prevSlide}
          disabled={slides.length <= 1}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        {/* Slide Indicators */}
        <div className="flex items-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                "w-3 h-3 rounded-full transition-colors",
                index === currentSlide 
                  ? "bg-blue-500" 
                  : "bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500"
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        <Button
          onClick={nextSlide}
          disabled={slides.length <= 1}
          variant="outline"
          className="flex items-center gap-2"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Speaker Notes */}
      {currentSlideData.speakerNotes && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Speaker Notes
              </CardTitle>
              <Button
                onClick={() => setShowNotes(!showNotes)}
                variant="ghost"
                size="sm"
              >
                {showNotes ? 'Hide' : 'Show'}
              </Button>
            </div>
          </CardHeader>
          {showNotes && (
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {currentSlideData.speakerNotes}
              </p>
            </CardContent>
          )}
        </Card>
      )}

      {/* Download Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Download Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => onDownload('html')}
              className="flex items-center justify-center gap-2 h-12"
              variant={downloadUrls?.html ? "default" : "outline"}
              disabled={!downloadUrls?.html}
            >
              <Presentation className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">HTML</div>
                <div className="text-xs opacity-70">Interactive presentation</div>
              </div>
            </Button>

            <Button
              onClick={() => onDownload('pdf')}
              className="flex items-center justify-center gap-2 h-12"
              variant={downloadUrls?.pdf ? "default" : "outline"}
              disabled={!downloadUrls?.pdf}
            >
              <FileImage className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">PDF</div>
                <div className="text-xs opacity-70">Printable document</div>
              </div>
            </Button>

            <Button
              onClick={() => onDownload('pptx')}
              className="flex items-center justify-center gap-2 h-12"
              variant={downloadUrls?.pptx ? "default" : "outline"}
              disabled={!downloadUrls?.pptx}
            >
              <FileText className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">PPTX</div>
                <div className="text-xs opacity-70">PowerPoint format</div>
              </div>
            </Button>
          </div>

          {/* Speaker Notes Downloads */}
          {(downloadUrls?.speakerNotesUrl || downloadUrls?.speakerNotesTextUrl) && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Speaker Notes Downloads
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {downloadUrls?.speakerNotesUrl && (
                  <Button
                    onClick={() => window.open(downloadUrls.speakerNotesUrl, '_blank')}
                    className="flex items-center justify-center gap-2 h-10"
                    variant="outline"
                    size="sm"
                  >
                    <Download className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium text-xs">Speaker Notes (MD)</div>
                      <div className="text-xs opacity-70">Markdown format</div>
                    </div>
                  </Button>
                )}
                
                {downloadUrls?.speakerNotesTextUrl && (
                  <Button
                    onClick={() => window.open(downloadUrls.speakerNotesTextUrl, '_blank')}
                    className="flex items-center justify-center gap-2 h-10"
                    variant="outline"
                    size="sm"
                  >
                    <Download className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium text-xs">Speaker Notes (TXT)</div>
                      <div className="text-xs opacity-70">Plain text format</div>
                    </div>
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Complete Bundle Download */}
          {downloadUrls?.bundleUrl && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                onClick={() => window.open(downloadUrls.bundleUrl, '_blank')}
                className="w-full flex items-center justify-center gap-2 h-12 bg-gradient-to-r from-green-500 to-pink-400 hover:from-green-600 hover:to-pink-500 text-white"
                size="lg"
              >
                <Download className="h-5 w-5" />
                <div className="text-center">
                  <div className="font-semibold">Download Complete Bundle</div>
                  <div className="text-xs opacity-90">ZIP with all files + speaker notes</div>
                </div>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}