import React, { useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import { AppLanguage } from '../types';
import { TRANSLATIONS, getLanguageDir } from '../utils/i18n';
import { verifyBiometric, verifyPin } from '../utils/security';

interface PinLockScreenProps {
  language: AppLanguage;
  pinHash?: string;
  pinSalt?: string;
  biometricEnabled: boolean;
  biometricCredentialId?: string;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  language,
  pinHash,
  pinSalt,
  biometricEnabled,
  biometricCredentialId,
  onUnlock,
}) => {
  const t = TRANSLATIONS[language];
  const dir = getLanguageDir(language);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const attemptVerify = async (candidate: string) => {
    if (!pinHash || !pinSalt) {
      onUnlock();
      return;
    }
    setChecking(true);
    const ok = await verifyPin(candidate, pinSalt, pinHash);
    setChecking(false);
    if (ok) {
      setError(null);
      setPin('');
      onUnlock();
    } else {
      setError(t.lock.wrongPin);
      setPin('');
    }
  };

  const handleDigit = (digit: string) => {
    if (checking || pin.length >= 4) return;
    setError(null);
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      void attemptVerify(next);
    }
  };

  const handleBackspace = () => {
    if (checking || pin.length === 0) return;
    setPin((prev) => prev.slice(0, -1));
    setError(null);
  };

  const handleBiometric = async () => {
    if (!biometricCredentialId || checking) return;
    setChecking(true);
    const ok = await verifyBiometric(biometricCredentialId);
    setChecking(false);
    if (ok) {
      setError(null);
      onUnlock();
    } else {
      setError(t.settings.biometricFailedMsg);
    }
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 bg-[#0F3D2E] text-[#F9F4EB] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm rounded-3xl border border-[#C9A86A]/75 bg-[#0A2B20] p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl border border-[#C9A86A] bg-[#0F3D2E] flex items-center justify-center text-[#C9A86A]">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#F9F4EB]">
              {t.lock.title}
            </h1>
            <p className="text-xs text-[#E8D8B5]/80 mt-1">{t.lock.subtitle}</p>
          </div>
        </div>

        {/* 4 PIN Dots */}
        <div className="flex items-center justify-center gap-4 py-1" dir="ltr">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`w-4 h-4 rounded-full border-2 transition-colors ${
                pin.length > idx
                  ? 'bg-[#C9A86A] border-[#C9A86A]'
                  : 'border-[#C9A86A]/55 bg-transparent'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs font-semibold text-[#F6A59B]" role="alert">
            {error}
          </p>
        )}

        {/* Touch Keypad */}
        <div className="grid grid-cols-3 gap-3" dir="ltr">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={checking}
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-2xl bg-[#0F3D2E] border border-[#C9A86A]/35 text-xl font-bold text-[#F9F4EB] tabular-nums hover:bg-[#17523E] active:scale-95 transition-all"
            >
              {digit}
            </button>
          ))}

          {biometricEnabled && biometricCredentialId ? (
            <button
              type="button"
              disabled={checking}
              onClick={() => void handleBiometric()}
              aria-label={t.lock.useBiometric}
              className="h-14 rounded-2xl bg-[#0F3D2E] border border-[#C9A86A]/60 text-[#C9A86A] flex items-center justify-center hover:bg-[#17523E] active:scale-95 transition-all"
            >
              <Fingerprint className="w-6 h-6" />
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            disabled={checking}
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-[#0F3D2E] border border-[#C9A86A]/35 text-xl font-bold text-[#F9F4EB] tabular-nums hover:bg-[#17523E] active:scale-95 transition-all"
          >
            0
          </button>

          <button
            type="button"
            disabled={checking}
            onClick={handleBackspace}
            aria-label={t.lock.deleteKey}
            className="h-14 rounded-2xl bg-[#0F3D2E] border border-[#C9A86A]/35 text-[#E8D8B5] flex items-center justify-center hover:bg-[#17523E] active:scale-95 transition-all"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {biometricEnabled && biometricCredentialId && (
          <button
            type="button"
            disabled={checking}
            onClick={() => void handleBiometric()}
            className="w-full min-h-[44px] rounded-xl border border-[#C9A86A]/70 text-[#C9A86A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#17523E] transition-colors"
          >
            <Fingerprint className="w-4 h-4" />
            <span>{t.lock.useBiometric}</span>
          </button>
        )}
      </div>
    </div>
  );
};
