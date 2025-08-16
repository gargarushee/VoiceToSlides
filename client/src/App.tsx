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
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-pink-50 dark:from-green-900/20 dark:via-yellow-900/20 dark:to-pink-900/20">
          <Route path="/" component={HomePage} />
          <Route path="/how-to" component={HowToPage} />
          <Route path="/job/:id" component={JobPage} />
          <Toaster />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;