import { Router, Route } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import HomePage from '@/pages/HomePage';
import JobPage from '@/pages/JobPage';
import HowToPage from '@/pages/HowToPage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gamified animate-gradient relative overflow-hidden">
          {/* Dynamic Background Elements */}
          <div className="fixed inset-0 bg-mesh"></div>
          
          {/* Floating Geometric Shapes */}
          <div className="fixed inset-0 pointer-events-none">
            {/* Large floating orbs */}
            <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-r from-green-300/20 to-emerald-400/20 rounded-full animate-drift blur-sm"></div>
            <div className="absolute top-1/3 right-20 w-24 h-24 bg-gradient-to-r from-pink-300/25 to-rose-400/25 animate-morph blur-sm"></div>
            <div className="absolute bottom-1/4 left-1/4 w-20 h-20 bg-gradient-to-r from-yellow-300/20 to-amber-400/20 rounded-full animate-pulse-scale blur-sm"></div>
            
            {/* Medium floating elements */}
            <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-gradient-to-r from-emerald-400/15 to-green-500/15 animate-orbit"></div>
            <div className="absolute top-20 right-1/3 w-12 h-12 bg-gradient-to-r from-rose-300/20 to-pink-500/20 rounded-lg animate-float"></div>
            <div className="absolute bottom-1/3 right-10 w-14 h-14 bg-gradient-to-r from-amber-300/15 to-yellow-500/15 animate-drift" style={{animationDelay: '5s'}}></div>
            
            {/* Small decorative particles */}
            {[...Array(15)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-gradient-to-r from-white/20 to-white/10 rounded-full animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 10}s`,
                  animationDuration: `${4 + Math.random() * 6}s`
                }}
              />
            ))}
          </div>
          
          {/* Content Layer */}
          <div className="relative z-10">
          <Route path="/" component={HomePage} />
          <Route path="/how-to" component={HowToPage} />
          <Route path="/job/:id" component={JobPage} />
            <Toaster />
          </div>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;