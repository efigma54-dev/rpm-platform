import React from 'react';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ServerErrorPageProps {
  error?: Error;
  resetErrorBoundary?: () => void;
}

export default function ServerErrorPage({ error, resetErrorBoundary }: ServerErrorPageProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-danger/10 text-danger rounded-full flex items-center justify-center mb-6">
        <AlertTriangle className="w-12 h-12" />
      </div>
      
      <h1 className="text-3xl font-bold text-text-primary mb-4">
        500 - Internal Server Error
      </h1>
      
      <p className="text-text-secondary max-w-md mb-8 text-lg">
        Oops! Something went wrong on our end. We've automatically logged this issue and our team is looking into it.
      </p>

      {error && (
        <div className="bg-surface p-4 rounded-xl text-left w-full max-w-lg mb-8 overflow-auto border border-border/50">
          <p className="text-danger font-mono text-sm mb-2">{error.toString()}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={resetErrorBoundary ? resetErrorBoundary : () => window.location.reload()}
          className="flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white px-6 py-3 rounded-xl transition-colors font-medium"
        >
          <RefreshCcw className="w-5 h-5" />
          Try Again
        </button>
        <button
          onClick={() => {
            if (resetErrorBoundary) resetErrorBoundary();
            navigate('/');
          }}
          className="flex items-center justify-center gap-2 bg-surface hover:bg-surface-hover text-text-primary px-6 py-3 rounded-xl border border-border/50 transition-colors font-medium"
        >
          <Home className="w-5 h-5" />
          Back to Home
        </button>
      </div>
    </div>
  );
}
