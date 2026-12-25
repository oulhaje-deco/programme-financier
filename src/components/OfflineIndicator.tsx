import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { AppLanguage } from '../types';
import { getPageStrings } from '../utils/locales';

interface OfflineIndicatorProps {
  language?: AppLanguage;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language = 'ar-ma' }) => {
  const isOnline = useOnlineStatus();
  const s = getPageStrings(language).common;

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 right-4 z-50 bg-[#0F3D2E] text-[#F5ECDA] border border-[#C9A86A] px-3.5 py-2 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2"
    >
      <WifiOff className="w-4 h-4 text-[#C9A86A] shrink-0" />
      <span>{s.offlineBanner}</span>
    </div>
  );
};
