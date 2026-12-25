import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppLanguage } from '../types';
import { getLanguageDir, TRANSLATIONS } from '../utils/i18n';
import { getPageStrings } from '../utils/locales';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'header' | 'card';
  language?: AppLanguage;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'sidebar',
  language = 'ar-ma',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const s = getPageStrings(language).common;
  const t = TRANSLATIONS[language];
  const dir = getLanguageDir(language);

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'header'
      ? 'min-h-[34px] px-2 rounded-lg border border-[#C9A86A]/70 bg-[#C9A86A]/15 text-[#F5ECDA] hover:bg-[#C9A86A] hover:text-[#0F3D2E] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0'
      : variant === 'card'
      ? 'min-h-[44px] px-5 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap shrink-0'
      : 'w-full min-h-[40px] px-3.5 rounded-xl border border-[#C9A86A]/65 bg-[#0A2B20] text-[#F5ECDA] hover:bg-[#C9A86A] hover:text-[#0F3D2E] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={s.installApp}
        className={buttonClass}
        dir={dir}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{variant === 'header' ? s.installShort : s.installApp}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#FFFDF9] border border-[#C9A86A] p-6 text-[#0F3D2E] shadow-xl space-y-4"
            dir={dir}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="pwa-install-title"
                className="font-display text-lg font-bold text-[#0F3D2E]"
              >
                {s.installModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={s.close}
                className="p-1 rounded-lg text-[#5C6B64] hover:text-[#0F3D2E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-sm text-[#132A22] leading-relaxed">
                <p>{s.installIosIntro}</p>
                <ol className="space-y-1.5 text-[#5C6B64]">
                  <li className="flex flex-wrap items-center gap-1">
                    <span>{s.installIosStep1Pre}</span>
                    <strong className="text-[#0F3D2E] inline-flex items-center gap-1">
                      {s.installIosShare} <Share className="w-3.5 h-3.5" />
                    </strong>
                    <span>{s.installIosStep1Post}</span>
                  </li>
                  <li>
                    {s.installIosStep2Pre}{' '}
                    <strong className="text-[#0F3D2E]">
                      {s.installIosStep2Bold}
                    </strong>
                  </li>
                  <li>
                    {s.installIosStep3Pre}{' '}
                    <strong className="text-[#0F3D2E]">{s.installIosStep3Bold}</strong>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-[#132A22] leading-relaxed">
                <p>
                  {s.installOtherIntro}{' '}
                  <strong className="text-[#0F3D2E]">{t.appName}</strong>
                </p>
                <ol className="space-y-1.5 text-[#5C6B64]">
                  <li>
                    {s.installOtherStep1Pre} {s.installOtherStep1Post}
                  </li>
                  <li>
                    {s.installOtherStep2Pre}{' '}
                    <strong className="text-[#0F3D2E]">
                      {s.installOtherStep2Bold1}
                    </strong>{' '}
                    {s.installOtherStep2Or}{' '}
                    <strong className="text-[#0F3D2E]">
                      {s.installOtherStep2Bold2}
                    </strong>
                  </li>
                </ol>
                <p className="text-xs text-[#9E7B3B]">
                  {s.installOfflineNote}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[42px] rounded-xl gold-button text-sm"
            >
              {s.installGotIt}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
