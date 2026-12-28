import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineBannerProps {
  message: string;
}

export function OfflineBanner({ message }: OfflineBannerProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-40 mx-auto flex max-w-sm items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-medium text-cream-50 border border-brass-500/40 md:bottom-5 md:left-5 md:right-auto"
    >
      <WifiOff className="h-3.5 w-3.5 text-brass-500 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
