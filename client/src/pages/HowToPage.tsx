import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Mic, 
  Upload, 
  Sparkles, 
  FileText, 
  Download, 
  ArrowRight, 
  CheckCircle, 
  Star,
  Trophy,
  Zap,
  Heart,
  Rocket,
  Home,
  Play,
  Pause,
  Volume2,
  Wand2,
  Gift,
  Target
} from 'lucide-react';

const steps = [
  {
    id: 1,
    title: "Record Your Brilliance",
    description: "Speak for up to 3 minutes about any topic",
    icon: Mic,
    color: "from-green-500 to-pink-500",
    bgColor: "bg-green-50 dark:bg-green-900/20",
    detail: "Click the microphone and start sharing your ideas. Our AI listens and understands everything you say.",
    tips: ["Speak clearly and at a normal pace", "Include main points and examples", "Don't worry about perfection!"],
    reward: "Voice Capture Master",
    xp: 50
  },
  {
    id: 2,
    title: "Upload Your Audio",
    description: "Or upload an existing audio file",
    icon: Upload,
    color: "from-pink-500 to-yellow-400",
    bgColor: "bg-pink-50 dark:bg-pink-900/20",
    detail: "Support for MP3, WAV, OGG, WebM, M4A, and FLAC formats. Max 3 minutes duration.",
    tips: ["Use clear audio quality", "Avoid background noise", "Supported formats: MP3, WAV, OGG, M4A"],
    reward: "File Upload Expert",
    xp: 30
  },
  {
    id: 3,
    title: "AI Magic Happens",
    description: "Watch as AI transforms your words",
    icon: Wand2,
    color: "from-yellow-400 to-green-500",
    bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
    detail: "Our advanced AI transcribes your speech and intelligently structures it into professional slides.",
    tips: ["Processing takes 30-60 seconds", "AI automatically organizes content", "Creates speaker notes too!"],
    reward: "AI Collaborator",
    xp: 100
  },
  {
    id: 4,
    title: "Customize Your Style",
    description: "Choose themes and output formats",
    icon: Sparkles,
    color: "from-green-500 to-pink-500",
    bgColor: "bg-green-50 dark:bg-green-900/20",
    detail: "Pick from 9 beautiful themes and export as HTML, PDF, or PowerPoint.",
    tips: ["Professional for business", "Fun for creative presentations", "Night theme for dark mode lovers"],
    reward: "Style Curator",
    xp: 75
  },
  {
    id: 5,
    title: "Download & Present",
    description: "Get your polished presentation",
    icon: Download,
    color: "from-pink-500 to-yellow-400",
    bgColor: "bg-pink-50 dark:bg-pink-900/20",
    detail: "Download your presentation in multiple formats and start presenting immediately.",
    tips: ["HTML for web sharing", "PDF for documents", "PPTX for PowerPoint"],
    reward: "Presentation Master",
    xp: 200
  }
];

const achievements = [
  { name: "First Steps", icon: Star, description: "Completed your first presentation", unlocked: true },
  { name: "Speed Demon", icon: Zap, description: "Created 5 presentations in one day", unlocked: false },
  { name: "Theme Explorer", icon: Heart, description: "Tried all 9 themes", unlocked: false },
  { name: "Format Master", icon: Trophy, description: "Downloaded all 3 formats", unlocked: false },
  { name: "Rocket Launcher", icon: Rocket, description: "Shared 10 presentations", unlocked: false }
];

export default function HowToPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [userXP, setUserXP] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [animatingStep, setAnimatingStep] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleStepComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
      const step = steps.find(s => s.id === stepId);
      if (step) {
        setUserXP(prev => prev + step.xp);
        setAnimatingStep(stepId);
        setShowConfetti(true);
        setTimeout(() => {
          setShowConfetti(false);
          setAnimatingStep(null);
        }, 2000);
      }
    }
  };

  const getLevel = (xp: number) => Math.floor(xp / 100) + 1;
  const getXPForNextLevel = (xp: number) => (getLevel(xp) * 100) - xp;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced Gamified Background Elements */}
      <div className="absolute inset-0">
        {/* Achievement-style decorative elements */}
        <div className="absolute top-16 right-16 w-8 h-8 bg-gradient-to-r from-yellow-300 to-amber-400 rounded-full animate-pulse-scale opacity-30"></div>
        <div className="absolute top-1/3 left-16 w-6 h-6 bg-gradient-to-r from-green-300 to-emerald-400 animate-morph opacity-25"></div>
        <div className="absolute bottom-1/4 right-1/4 w-10 h-10 bg-gradient-to-r from-pink-300 to-rose-400 rounded-lg animate-drift opacity-20"></div>
        
        {/* Quest path lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="questPath" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <path 
            d="M 50 200 Q 300 100 500 300 T 900 400" 
            stroke="url(#questPath)" 
            strokeWidth="3" 
            fill="none" 
            strokeDasharray="10,10"
            className="animate-pulse"
          />
        </svg>
      </div>

      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <Button variant="ghost" className="hover:bg-white/20 transition-all duration-300">
              <Home className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          
          {/* Level & XP Display */}
          <div className="glass-modern rounded-full px-6 py-3 flex items-center space-x-4 border-2 border-green-200/50 dark:border-green-700/50">
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              <span className="font-bold text-lg text-green-700 dark:text-green-300">Level {getLevel(userXP)}</span>
            </div>
            <div className="w-32">
              <Progress value={(userXP % 100)} className="h-2 bg-green-200 dark:bg-green-800" />
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">{getXPForNextLevel(userXP)} XP to next level</p>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-16 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-pink-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
          <div className="relative z-10">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-green-500 via-pink-400 to-yellow-300 bg-clip-text text-transparent mb-6 animate-slide-up">
              How to Create <span className="animate-bounce inline-block">✨</span> Amazing Presentations
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Transform your ideas into <span className="font-bold text-green-500 dark:text-green-400">professional slide decks</span> in just 3 minutes. 
              Follow our <span className="font-bold text-pink-400">epic quest</span> and become a presentation master!
            </p>
            <div className="flex justify-center space-x-4">
              <Badge variant="secondary" className="px-4 py-2 text-lg bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-200">
                <Zap className="mr-2 h-4 w-4" />
                Lightning Fast
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-lg bg-pink-100 dark:bg-pink-800 text-pink-700 dark:text-pink-200">
                <Wand2 className="mr-2 h-4 w-4" />
                AI Powered
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-lg bg-yellow-100 dark:bg-yellow-800 text-yellow-700 dark:text-yellow-200">
                <Heart className="mr-2 h-4 w-4" />
                User Friendly
              </Badge>
            </div>
          </div>
        </div>

        {/* Quest Progress */}
        <div className="glass-modern rounded-2xl p-6 mb-12 border-2 border-green-200/50 dark:border-green-700/50 animate-glow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Your Presentation Quest</h2>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Progress</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{completedSteps.length}/{steps.length}</p>
            </div>
          </div>
          <Progress value={(completedSteps.length / steps.length) * 100} className="h-3" />
        </div>

        {/* Interactive Steps */}
        <div className="grid gap-8 mb-12">
          {steps.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id);
            const isActive = currentStep === index;
            const IconComponent = step.icon;
            
            return (
              <Card 
                key={step.id}
                className={`
                  transition-all duration-500 transform hover:scale-105 cursor-pointer relative overflow-hidden
                  ${isActive ? 'ring-4 ring-green-400 shadow-2xl' : 'hover:shadow-xl'}
                  ${isCompleted ? 'bg-gradient-to-r from-green-50 to-yellow-50 dark:from-green-900/40 dark:to-yellow-900/40 border-green-200 dark:border-green-600' : step.bgColor}
                  ${animatingStep === step.id ? 'animate-bounce' : ''}
                `}
                onClick={() => handleStepComplete(step.id)}
                data-testid={`step-card-${step.id}`}
              >
                {/* Gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-r ${step.color} opacity-5`} />
                
                <CardContent className="p-8 relative z-10">
                  <div className="flex items-start space-x-6">
                    {/* Step Icon */}
                    <div className={`
                      flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-r ${step.color} 
                      flex items-center justify-center text-white shadow-lg
                      ${isActive ? 'animate-pulse' : ''}
                    `}>
                      <IconComponent className="h-8 w-8" />
                    </div>

                    {/* Step Content */}
                    <div className="flex-grow">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{step.title}</h3>
                        {isCompleted && <CheckCircle className="h-6 w-6 text-green-500 animate-bounce" />}
                        <Badge className={`bg-gradient-to-r ${step.color} text-white border-0`}>
                          +{step.xp} XP
                        </Badge>
                      </div>
                      
                      <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">{step.description}</p>
                      <p className="text-gray-700 dark:text-gray-300 mb-4">{step.detail}</p>
                      
                      {/* Tips */}
                      <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4 mb-4 border border-green-100 dark:border-green-800">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 flex items-center">
                          <Target className="h-4 w-4 mr-2 text-green-600" />
                          Pro Tips:
                        </h4>
                        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          {step.tips.map((tip, tipIndex) => (
                            <li key={tipIndex} className="flex items-start">
                              <span className="text-green-500 mr-2">•</span>
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Reward */}
                      <div className="flex items-center space-x-2">
                        <Gift className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Unlock: <span className="text-green-600 dark:text-green-400">{step.reward}</span>
                        </span>
                      </div>
                    </div>

                    {/* Step Number */}
                    <div className="flex-shrink-0 text-right">
                      <div className="text-4xl font-bold text-gray-200">
                        {step.id}
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-6 text-center">
                    <Button 
                      className={`
                        bg-gradient-to-r ${step.color} hover:shadow-lg transform hover:scale-105 
                        transition-all duration-300 px-8 py-3 text-lg
                      `}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepComplete(step.id);
                      }}
                      disabled={isCompleted}
                      data-testid={`button-complete-step-${step.id}`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle className="mr-2 h-5 w-5" />
                          Completed!
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-5 w-5" />
                          Mark as Complete
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Achievements Section */}
        <Card className="glass-modern mb-12 border-2 border-pink-200/50 dark:border-pink-700/50">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6 text-center">
              🏆 Achievements & Rewards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement, index) => {
                const IconComponent = achievement.icon;
                return (
                  <div 
                    key={index}
                    className={`
                      p-4 rounded-lg border-2 transition-all duration-300 hover:scale-105
                      ${achievement.unlocked 
                        ? 'bg-gradient-to-r from-yellow-50 to-pink-50 dark:from-yellow-900/30 dark:to-pink-900/30 border-yellow-200 dark:border-yellow-600 shadow-md' 
                        : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-600 opacity-60'
                      }
                    `}
                    data-testid={`achievement-${index}`}
                  >
                    <div className="text-center">
                      <IconComponent 
                        className={`h-8 w-8 mx-auto mb-2 ${
                          achievement.unlocked ? 'text-yellow-500' : 'text-gray-400'
                        }`} 
                      />
                      <h3 className="font-bold text-lg mb-1 text-gray-800 dark:text-gray-100">{achievement.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{achievement.description}</p>
                      {achievement.unlocked && (
                        <Badge className="mt-2 bg-yellow-500 text-white border-0">Unlocked!</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <Card className="glass-modern border-2 border-green-200/50 dark:border-green-700/50 animate-glow">
            <CardContent className="p-12">
              <h2 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
                Ready to Start Your Quest? 🚀
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
                Join thousands of users creating amazing presentations with AI
              </p>
              <Link href="/">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-green-500 to-pink-400 hover:from-green-600 hover:to-pink-500 text-xl px-12 py-4 rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-0"
                  data-testid="button-start-creating"
                >
                  <Rocket className="mr-3 h-6 w-6" />
                  Start Creating Now
                  <ArrowRight className="ml-3 h-6 w-6" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}