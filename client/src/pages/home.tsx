import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Settings, HelpCircle } from "lucide-react";
import InputSection from "@/components/InputSection";
import PreviewSection from "@/components/PreviewSection";
import ExportActions from "@/components/ExportActions";
import ValidationModal from "@/components/ValidationModal";
import { PresentationData } from "@shared/schema";

export default function Home() {
  const [generatedPresentation, setGeneratedPresentation] = useState<PresentationData | null>(null);
  const [presentationId, setPresentationId] = useState<string | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePresentationGenerated = (presentation: PresentationData, id: string) => {
    setGeneratedPresentation(presentation);
    setPresentationId(id);
    setCurrentSlideIndex(0);
  };

  const handleSlideNavigation = (direction: 'next' | 'prev') => {
    if (!generatedPresentation) return;
    
    if (direction === 'next' && currentSlideIndex < generatedPresentation.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    } else if (direction === 'prev' && currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const handleSlideClick = (index: number) => {
    setCurrentSlideIndex(index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="glass-effect border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 animate-slide-in">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg">
                  <i className="fas fa-magic text-white text-lg"></i>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                    SlideGen
                  </h1>
                  <p className="text-xs text-slate-500 -mt-1">AI-Powered Presentations</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                className="p-2 text-slate-500 hover:text-primary-600 hover:bg-white/60 rounded-lg transition-all duration-200"
                data-testid="button-help"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button 
                className="p-2 text-slate-500 hover:text-primary-600 hover:bg-white/60 rounded-lg transition-all duration-200"
                data-testid="button-settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="text-center animate-scale-in">
          <h2 className="text-3xl font-bold text-slate-800 mb-2">
            Transform Your Ideas into 
            <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent"> Beautiful Slides</span>
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Upload your transcript or paste your content, and let AI create professional presentation slides in seconds.
          </p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2">
            <div className="animate-slide-in">
              <InputSection 
                onPresentationGenerated={handlePresentationGenerated}
                isGenerating={isGenerating}
                setIsGenerating={setIsGenerating}
              />
            </div>
          </div>

          {/* Preview Section */}
          <div className="lg:col-span-3">
            <div className="animate-slide-in" style={{ animationDelay: '0.2s' }}>
              <PreviewSection
                presentation={generatedPresentation}
                currentSlideIndex={currentSlideIndex}
                onSlideNavigation={handleSlideNavigation}
                onSlideClick={handleSlideClick}
                onShowValidation={() => setShowValidationModal(true)}
              />

              {/* Export Actions */}
              {generatedPresentation && presentationId && (
                <div className="animate-scale-in" style={{ animationDelay: '0.4s' }}>
                  <ExportActions presentationId={presentationId} />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Validation Modal */}
      {showValidationModal && generatedPresentation && (
        <ValidationModal
          presentation={generatedPresentation}
          onClose={() => setShowValidationModal(false)}
        />
      )}
    </div>
  );
}
