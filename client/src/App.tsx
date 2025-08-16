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
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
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