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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                  <i className="fas fa-presentation-screen text-white text-sm"></i>
                </div>
                <h1 className="text-xl font-bold text-gray-900">SlideGen</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
                data-testid="button-help"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
                data-testid="button-settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-1">
            <InputSection 
              onPresentationGenerated={handlePresentationGenerated}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
            />
          </div>

          {/* Preview Section */}
          <div className="lg:col-span-2">
            <PreviewSection
              presentation={generatedPresentation}
              currentSlideIndex={currentSlideIndex}
              onSlideNavigation={handleSlideNavigation}
              onSlideClick={handleSlideClick}
              onShowValidation={() => setShowValidationModal(true)}
            />

            {/* Export Actions */}
            {generatedPresentation && presentationId && (
              <ExportActions presentationId={presentationId} />
            )}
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
