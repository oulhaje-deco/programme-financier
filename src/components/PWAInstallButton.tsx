import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'sidebar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'header'
      ? 'min-h-[36px] px-2.5 rounded-lg border border-[#C9A86A]/70 bg-[#C9A86A]/15 text-[#F5ECDA] hover:bg-[#C9A86A] hover:text-[#0F3D2E] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0'
      : variant === 'card'
      ? 'min-h-[44px] px-5 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap shrink-0'
      : 'w-full min-h-[40px] px-3.5 rounded-xl border border-[#C9A86A]/65 bg-[#0A2B20] text-[#F5ECDA] hover:bg-[#C9A86A] hover:text-[#0F3D2E] text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Installer l'application"
        className={buttonClass}
        dir="ltr"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{variant === 'header' ? 'Installer' : "Installer l'application"}</span>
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
            dir="ltr"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="pwa-install-title"
                className="font-display text-lg font-bold text-[#0F3D2E]"
              >
                Installer l'application
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="p-1 rounded-lg text-[#5C6B64] hover:text-[#0F3D2E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-sm text-[#132A22] leading-relaxed">
                <p>Pour installer l'application sur iPhone / iPad :</p>
                <ol className="space-y-1.5 text-[#5C6B64]">
                  <li className="flex flex-wrap items-center gap-1">
                    <span>1. Appuyez sur le bouton</span>
                    <strong className="text-[#0F3D2E] inline-flex items-center gap-1">
                      Partager <Share className="w-3.5 h-3.5" />
                    </strong>
                    <span>dans Safari.</span>
                  </li>
                  <li>
                    2. Faites défiler et choisissez{' '}
                    <strong className="text-[#0F3D2E]">
                      Sur l'écran d'accueil
                    </strong>
                    .
                  </li>
                  <li>
                    3. Appuyez sur{' '}
                    <strong className="text-[#0F3D2E]">Ajouter</strong>.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-[#132A22] leading-relaxed">
                <p>
                  Pour installer <strong className="text-[#0F3D2E]">Finances</strong> sur
                  votre téléphone ou ordinateur :
                </p>
                <ol className="space-y-1.5 text-[#5C6B64]">
                  <li>
                    1. Ouvrez le menu de votre navigateur (<strong className="text-[#0F3D2E]">⋮</strong> ou icône d'installation dans la barre d'adresse).
                  </li>
                  <li>
                    2. Choisissez{' '}
                    <strong className="text-[#0F3D2E]">
                      Installer l'application
                    </strong>{' '}
                    ou{' '}
                    <strong className="text-[#0F3D2E]">
                      Ajouter à l'écran d'accueil
                    </strong>
                    .
                  </li>
                </ol>
                <p className="text-xs text-[#9E7B3B]">
                  Une fois installée, l'application fonctionne 100% hors connexion grâce à localStorage et au Service Worker.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[42px] rounded-xl gold-button text-sm"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
