import { Loader2 } from 'lucide-react';

export function GlobalLoading({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-bg-primary/80 backdrop-blur-sm z-[9999] flex flex-col items-center justify-center">
      <div className="w-16 h-16 relative flex items-center justify-center">
        <div className="absolute inset-0 border-4 border-brand/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        <Loader2 className="w-6 h-6 text-brand absolute animate-pulse" />
      </div>
      <p className="mt-6 text-text-secondary font-medium tracking-wide animate-pulse">
        {message}
      </p>
    </div>
  );
}
