import React from 'react';
import { WifiOff, RefreshCcw } from 'lucide-react';

interface NetworkErrorPageProps {
  retry: () => void;
}

export default function NetworkErrorPage({ retry }: NetworkErrorPageProps) {
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-warning/10 text-warning rounded-full flex items-center justify-center mb-6">
        <WifiOff className="w-12 h-12" />
      </div>
      
      <h1 className="text-3xl font-bold text-text-primary mb-4">
        Connection Lost
      </h1>
      
      <p className="text-text-secondary max-w-md mb-8 text-lg">
        We're unable to connect to our servers. Please check your internet connection and try again.
      </p>

      <button
        onClick={retry}
        className="flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white px-6 py-3 rounded-xl transition-colors font-medium shadow-lg shadow-brand/20"
      >
        <RefreshCcw className="w-5 h-5" />
        Retry Connection
      </button>
    </div>
  );
}
