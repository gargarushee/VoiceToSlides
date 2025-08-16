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
      <Card className="glass-effect shadow-xl border-0 gradient-border">
        <CardContent className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-1">Slide Preview</h2>
              <p className="text-sm text-slate-500">Your generated slides will appear here</p>
            </div>
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              2
            </div>
          </div>

          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-primary-50 to-purple-50 rounded-2xl flex items-center justify-center border-2 border-primary-100">
              <Presentation className="w-10 h-10 text-primary-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-3">Ready for Your Content</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto leading-relaxed">
              Enter your transcript in the input section and click "Generate Presentation" to see your AI-created slides here
            </p>
            <div className="flex justify-center space-x-3">
              <div className="w-4 h-4 bg-gradient-to-r from-primary-300 to-purple-300 rounded-full animate-pulse"></div>
              <div className="w-4 h-4 bg-gradient-to-r from-primary-300 to-purple-300 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-4 h-4 bg-gradient-to-r from-primary-300 to-purple-300 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentSlide = presentation.slides[currentSlideIndex];
  const totalSlides = presentation.slides.length;

  return (
    <Card className="glass-effect shadow-xl border-0 gradient-border">
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-1">Slide Preview</h2>
            <p className="text-sm text-slate-500">Navigate through your generated slides</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              2
            </div>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onShowValidation}
                title="View JSON"
                className="hover:bg-primary-50 hover:text-primary-600 rounded-xl"
                data-testid="button-view-json"
              >
                <StickyNote className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Fullscreen"
                className="hover:bg-primary-50 hover:text-primary-600 rounded-xl"
                data-testid="button-fullscreen"
              >
                <Expand className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Presentation Header */}
        <div className="mb-8 p-8 bg-gradient-to-br from-primary-50 via-purple-50 to-indigo-50 rounded-2xl border-2 border-primary-100/50">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-primary-700 to-purple-700 bg-clip-text text-transparent mb-3" data-testid="text-presentation-title">
            {presentation.title}
          </h3>
          {presentation.subtitle && (
            <p className="text-slate-600 text-lg mb-6" data-testid="text-presentation-subtitle">
              {presentation.subtitle}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center space-x-2 bg-white/60 rounded-lg px-3 py-2" data-testid="text-slide-count">
              <i className="fas fa-layer-group text-primary-500"></i>
              <span className="font-medium text-slate-700">{totalSlides} slides</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/60 rounded-lg px-3 py-2" data-testid="text-theme">
              <i className="fas fa-palette text-primary-500"></i>
              <span className="font-medium text-slate-700">Theme: {presentation.theme}</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/60 rounded-lg px-3 py-2">
              <i className="fas fa-clock text-primary-500"></i>
              <span className="font-medium text-slate-700">~{Math.ceil(totalSlides * 0.5)} min read</span>
            </div>
          </div>
        </div>

        {/* Slide Navigation */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4 bg-white/80 rounded-xl px-4 py-3 backdrop-blur-sm border border-slate-200">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSlideNavigation('prev')}
              disabled={currentSlideIndex === 0}
              className="hover:bg-primary-50 hover:text-primary-600 disabled:opacity-40 rounded-lg"
              data-testid="button-prev-slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="text-sm font-semibold text-slate-700 px-3" data-testid="text-slide-navigation">
              <span className="text-primary-600">{currentSlideIndex + 1}</span>
              <span className="text-slate-400 mx-2">/</span>
              <span>{totalSlides}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSlideNavigation('next')}
              disabled={currentSlideIndex === totalSlides - 1}
              className="hover:bg-primary-50 hover:text-primary-600 disabled:opacity-40 rounded-lg"
              data-testid="button-next-slide"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex space-x-3">
            {presentation.slides.map((_, index) => (
              <button
                key={index}
                onClick={() => onSlideClick(index)}
                className={`w-3 h-3 rounded-full transition-all duration-200 transform hover:scale-125 ${
                  index === currentSlideIndex 
                    ? 'bg-gradient-to-r from-primary-500 to-purple-500 shadow-lg' 
                    : 'bg-slate-300 hover:bg-slate-400'
                }`}
                data-testid={`button-slide-${index}`}
              />
            ))}
          </div>
        </div>

        {/* Current Slide Display */}
        <div className="bg-gradient-to-br from-white to-slate-50 border-2 border-slate-100 rounded-2xl p-10 mb-8 min-h-[400px] flex flex-col justify-center shadow-inner">
          <h3 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-8 text-center leading-tight" data-testid="text-slide-title">
            {currentSlide.title}
          </h3>
          <div className="space-y-6 max-w-3xl mx-auto">
            {currentSlide.bullets.map((bullet, index) => (
              <div key={index} className="flex items-start space-x-4 animate-slide-in" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="w-3 h-3 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full mt-2.5 flex-shrink-0 shadow-sm"></div>
                <p className="text-xl text-slate-700 leading-relaxed" data-testid={`text-bullet-${index}`}>
                  {bullet}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Speaker Notes */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl p-6">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-lg flex items-center justify-center mr-3">
              <StickyNote className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-amber-800">Speaker Notes</span>
          </div>
          <p className="text-amber-700 leading-relaxed" data-testid="text-speaker-notes">
            {currentSlide.notes}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
