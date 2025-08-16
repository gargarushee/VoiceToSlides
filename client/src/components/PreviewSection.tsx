import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, StickyNote, Expand, Presentation } from "lucide-react";
import { PresentationData } from "@shared/schema";

interface PreviewSectionProps {
  presentation: PresentationData | null;
  currentSlideIndex: number;
  onSlideNavigation: (direction: 'next' | 'prev') => void;
  onSlideClick: (index: number) => void;
  onShowValidation: () => void;
}

export default function PreviewSection({
  presentation,
  currentSlideIndex,
  onSlideNavigation,
  onSlideClick,
  onShowValidation
}: PreviewSectionProps) {
  if (!presentation) {
    return (
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Slide Preview</h2>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">Step 2</span>
          </div>

          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <Presentation className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Presentation Generated</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Enter your transcript and click "Generate Presentation" to see your slides here
            </p>
            <div className="flex justify-center">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentSlide = presentation.slides[currentSlideIndex];
  const totalSlides = presentation.slides.length;

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Slide Preview</h2>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">Step 2</span>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onShowValidation}
                title="View JSON"
                data-testid="button-view-json"
              >
                <StickyNote className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Fullscreen"
                data-testid="button-fullscreen"
              >
                <Expand className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Presentation Header */}
        <div className="mb-8 p-6 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg border border-primary-200">
          <h3 className="text-xl font-bold text-primary-900 mb-2" data-testid="text-presentation-title">
            {presentation.title}
          </h3>
          {presentation.subtitle && (
            <p className="text-primary-700" data-testid="text-presentation-subtitle">
              {presentation.subtitle}
            </p>
          )}
          <div className="flex items-center mt-4 space-x-4 text-sm text-primary-600">
            <span data-testid="text-slide-count">
              <i className="fas fa-layer-group mr-1"></i>
              {totalSlides} slides
            </span>
            <span data-testid="text-theme">
              <i className="fas fa-palette mr-1"></i>
              Theme: {presentation.theme}
            </span>
            <span>
              <i className="fas fa-clock mr-1"></i>
              ~{Math.ceil(totalSlides * 0.5)} min read
            </span>
          </div>
        </div>

        {/* Slide Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSlideNavigation('prev')}
              disabled={currentSlideIndex === 0}
              data-testid="button-prev-slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium text-gray-700" data-testid="text-slide-navigation">
              Slide {currentSlideIndex + 1} of {totalSlides}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSlideNavigation('next')}
              disabled={currentSlideIndex === totalSlides - 1}
              data-testid="button-next-slide"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex space-x-2">
            {presentation.slides.map((_, index) => (
              <button
                key={index}
                onClick={() => onSlideClick(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentSlideIndex ? 'bg-primary-500' : 'bg-gray-300 hover:bg-gray-400'
                }`}
                data-testid={`button-slide-${index}`}
              />
            ))}
          </div>
        </div>

        {/* Current Slide Display */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-8 mb-6 min-h-[400px] flex flex-col justify-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center" data-testid="text-slide-title">
            {currentSlide.title}
          </h3>
          <div className="space-y-4">
            {currentSlide.bullets.map((bullet, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-lg text-gray-700" data-testid={`text-bullet-${index}`}>
                  {bullet}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Speaker Notes */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <StickyNote className="w-4 h-4 text-yellow-600 mr-2" />
            <span className="font-medium text-yellow-800">Speaker Notes</span>
          </div>
          <p className="text-yellow-700 text-sm" data-testid="text-speaker-notes">
            {currentSlide.notes}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
