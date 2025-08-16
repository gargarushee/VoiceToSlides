import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Mic, FileText, Sparkles, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProcessingAnimationProps {
  status: 'queued' | 'transcribing' | 'generating' | 'rendering' | 'done' | 'error';
  progress?: number;
  currentStep?: string;
}

const statusSteps = [
  { 
    key: 'transcribing', 
    icon: Mic, 
    title: 'Analyzing your words...', 
    description: 'Converting speech to text with AI precision',
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-700'
  },
  { 
    key: 'generating', 
    icon: Sparkles, 
    title: 'Crafting slides...', 
    description: 'Creating professional presentation structure',
    color: 'text-purple-500',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    borderColor: 'border-purple-200 dark:border-purple-700'
  },
  { 
    key: 'rendering', 
    icon: FileText, 
    title: 'Polishing presentation...', 
    description: 'Generating final formats and styling',
    color: 'text-green-500',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-700'
  },
  { 
    key: 'done', 
    icon: Download, 
    title: 'Ready for download!', 
    description: 'Your presentation is complete',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
    borderColor: 'border-emerald-200 dark:border-emerald-700'
  }
];

export default function ProcessingAnimation({ status, progress = 0, currentStep }: ProcessingAnimationProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  
  // Animate progress changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);
    return () => clearTimeout(timer);
  }, [progress]);

  const currentStepData = statusSteps.find(step => step.key === status) || statusSteps[0];
  const stepIndex = statusSteps.findIndex(step => step.key === status);
  
  if (status === 'error') {
    return (
      <Card className="w-full max-w-2xl mx-auto border-red-200 dark:border-red-700">
        <CardContent className="p-8 text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-2">
            Processing Failed
          </h3>
          <p className="text-red-500 dark:text-red-300">
            Something went wrong. Please try again or contact support.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Current Step Display */}
      <Card className={cn("transition-all duration-500", currentStepData.bgColor, currentStepData.borderColor)}>
        <CardContent className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className={cn("p-3 rounded-full", currentStepData.bgColor)}>
              <currentStepData.icon className={cn("h-8 w-8", currentStepData.color)} />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold mb-1">{currentStepData.title}</h3>
              <p className="text-sm text-muted-foreground">{currentStepData.description}</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{currentStep || currentStepData.title}</span>
              <span>{Math.round(animatedProgress)}%</span>
            </div>
            <Progress 
              value={animatedProgress} 
              className="h-3"
              style={{
                background: `linear-gradient(to right, ${currentStepData.color.replace('text-', 'rgb(')} 0%, transparent 100%)`
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Step Progress Indicator */}
      <div className="flex items-center justify-center gap-4">
        {statusSteps.map((step, index) => {
          const isCompleted = index <= stepIndex;
          const isCurrent = index === stepIndex;
          const StepIcon = step.icon;
          
          return (
            <div key={step.key} className="flex items-center">
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300",
                  isCompleted
                    ? `${step.borderColor} ${step.bgColor}`
                    : "border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800",
                  isCurrent && "ring-2 ring-offset-2 ring-blue-500"
                )}
              >
                <StepIcon
                  className={cn(
                    "h-5 w-5 transition-colors duration-300",
                    isCompleted ? step.color : "text-gray-400"
                  )}
                />
              </div>
              {index < statusSteps.length - 1 && (
                <div
                  className={cn(
                    "w-8 h-0.5 mx-2 transition-colors duration-300",
                    isCompleted ? "bg-green-400" : "bg-gray-300 dark:bg-gray-600"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Fun Processing Messages */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full border border-blue-200 dark:border-blue-700">
          <div className="animate-pulse w-2 h-2 bg-blue-500 rounded-full" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            AI is working its magic...
          </span>
        </div>
      </div>
    </div>
  );
}