import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';

export function useOfflineDetection() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOffline;
}

export function OfflineBanner() {
  const isOffline = useOfflineDetection();

  if (!isOffline) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] animate-in fade-in slide-in-from-bottom-5">
      <div className="bg-danger text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-xl shadow-danger/20 font-medium">
        <WifiOff className="w-5 h-5" />
        You are currently offline. Some features may be unavailable.
      </div>
    </div>
  );
}
