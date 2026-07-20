import { FileQuestion, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const handleReturnHome = () => {
    if (user?.role === 'patient') {
      navigate('/portal');
    } else if (user) {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-surface/50 text-text-muted rounded-full flex items-center justify-center mb-8 border border-border/30">
        <FileQuestion className="w-12 h-12" />
      </div>
      
      <h1 className="text-6xl font-bold text-text-primary mb-4 tracking-tighter">404</h1>
      <h2 className="text-2xl font-semibold text-text-primary mb-4">Page not found</h2>
      
      <p className="text-text-secondary max-w-md mb-8 text-lg">
        The page you are looking for doesn't exist or has been moved.
      </p>
      
      <button
        onClick={handleReturnHome}
        className="flex items-center gap-2 bg-brand hover:bg-brand-hover text-white px-8 py-3.5 rounded-xl font-medium transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand/20"
      >
        <Home className="w-5 h-5" />
        Return to Home
      </button>
    </div>
  );
}
