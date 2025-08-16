import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronLeft, ChevronRight, FileText, Download, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Slide {
  title: string;
  bullets: string[];
  speakerNotes?: string;
}

interface SpeakerNotesViewerProps {
  slides: Slide[];
  downloadUrls?: {
    speakerNotesUrl?: string;
    speakerNotesTextUrl?: string;
  };
}

export default function SpeakerNotesViewer({ slides, downloadUrls }: SpeakerNotesViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const slidesWithNotes = slides.filter(slide => slide.speakerNotes);

  if (slidesWithNotes.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <FileText className="h-12 w-12 mx-auto text-gray-400 mb-3" />
          <p className="text-muted-foreground">No speaker notes available</p>
          <p className="text-xs text-muted-foreground mt-1">
            Enable speaker notes generation in options to see presenter guidance
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentSlideData = slidesWithNotes[currentSlide];
  const slideIndex = slides.findIndex(slide => slide.title === currentSlideData.title);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slidesWithNotes.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slidesWithNotes.length) % slidesWithNotes.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  return (
    <div className="w-full space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Speaker Notes Viewer
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsExpanded(!isExpanded)}
                variant="ghost"
                size="sm"
                className="flex items-center gap-2"
              >
                {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {isExpanded ? 'Collapse' : 'Expand'}
              </Button>
              {downloadUrls?.speakerNotesUrl && (
                <Button
                  onClick={() => window.open(downloadUrls.speakerNotesUrl, '_blank')}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-4">
            {/* Current Slide Info */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">{currentSlideData.title}</h3>
                <Badge variant="outline" className="text-xs mt-1">
                  Slide {slideIndex + 1} of {slides.length}
                </Badge>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                Notes {currentSlide + 1} of {slidesWithNotes.length}
              </div>
            </div>

            {/* Slide Key Points */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Key Points:</h4>
              <ul className="space-y-1">
                {currentSlideData.bullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>

            {/* Speaker Notes */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Speaker Notes:</h4>
              <ScrollArea className="h-32">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <p className="text-sm leading-relaxed">
                    {currentSlideData.speakerNotes}
                  </p>
                </div>
              </ScrollArea>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                onClick={prevSlide}
                disabled={slidesWithNotes.length <= 1}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              {/* Slide Indicators */}
              <div className="flex items-center gap-1">
                {slidesWithNotes.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={cn(
                      "w-2 h-2 rounded-full transition-colors",
                      index === currentSlide 
                        ? "bg-blue-500" 
                        : "bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500"
                    )}
                    aria-label={`Go to notes ${index + 1}`}
                  />
                ))}
              </div>

              <Button
                onClick={nextSlide}
                disabled={slidesWithNotes.length <= 1}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Quick Stats */}
      {!isExpanded && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{slidesWithNotes.length}</div>
              <div className="text-xs text-muted-foreground">Slides with Notes</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{slides.length}</div>
              <div className="text-xs text-muted-foreground">Total Slides</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(slidesWithNotes.length / slides.length * 100)}%
              </div>
              <div className="text-xs text-muted-foreground">Coverage</div>
            </CardContent>
          </Card>
          {downloadUrls?.speakerNotesUrl && (
            <Card>
              <CardContent className="p-4 text-center">
                <Button
                  onClick={() => window.open(downloadUrls.speakerNotesUrl, '_blank')}
                  variant="outline"
                  size="sm"
                  className="w-full h-8"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}