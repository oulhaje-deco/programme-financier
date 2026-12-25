import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { AppLanguage } from '../types';
import { LANGUAGE_OPTIONS, getLanguageDir } from '../utils/i18n';

interface LanguageMenuButtonProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  variant: 'header' | 'toolbar' | 'settings';
  ariaLabel?: string;
}

const CURRENT_LANG_PREFIX: Record<AppLanguage, string> = {
  'ar-ma': 'اللغة الحالية',
  ar: 'اللغة الحالية',
  fr: 'Langue actuelle',
  en: 'Current language',
  es: 'Idioma actual',
};

export const LanguageMenuButton: React.FC<LanguageMenuButtonProps> = ({
  language,
  onChangeLanguage,
  variant,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isRtl = getLanguageDir(language) === 'rtl';
  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelect = (code: AppLanguage) => {
    onChangeLanguage(code);
    setOpen(false);
  };

  const menuAlignClass =
    variant === 'settings'
      ? isRtl
        ? 'right-0'
        : 'left-0'
      : variant === 'toolbar'
      ? isRtl
        ? 'right-0 sm:left-0 sm:right-auto'
        : 'left-0 sm:right-0 sm:left-auto'
      : isRtl
      ? 'left-0'
      : 'right-0';

  return (
    <div
      ref={containerRef}
      className={`relative ${variant === 'settings' ? 'w-full sm:w-auto sm:inline-block' : 'shrink-0'}`}
    >
      {variant === 'header' && (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={ariaLabel || currentOption.label}
          title={currentOption.label}
          className={`min-h-[34px] px-2 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
            open
              ? 'bg-[#C9A86A] text-[#0F3D2E] border-[#C9A86A]'
              : 'border-[#C9A86A]/65 text-[#F5ECDA] hover:bg-[#17523E]'
          }`}
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
        </button>
      )}

      {variant === 'toolbar' && (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={ariaLabel || currentOption.label}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/65 text-[#0F3D2E] text-xs font-bold hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-[#9E7B3B] shrink-0" />
          <span>{currentOption.label}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#9E7B3B] shrink-0 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}

      {variant === 'settings' && (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={ariaLabel || `${CURRENT_LANG_PREFIX[language]}: ${currentOption.label}`}
          className="w-full sm:w-auto min-h-[48px] px-4 rounded-xl bg-[#F9F4EB] border border-[#C9A86A] text-[#0F3D2E] text-sm font-bold inline-flex items-center justify-between gap-3 hover:bg-[#EFE2C6]/65 transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Globe className="w-4 h-4 text-[#9E7B3B] shrink-0" />
            <span className="truncate">
              {CURRENT_LANG_PREFIX[language]} : {currentOption.label}
            </span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#9E7B3B] shrink-0 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}

      {open && (
        <div
          role="menu"
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`absolute top-full mt-2 z-50 min-w-[210px] rounded-xl bg-[#FFFDF9] border border-[#C9A86A] shadow-xl p-1.5 space-y-0.5 ${menuAlignClass}`}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                dir={opt.dir}
                onClick={() => handleSelect(opt.code)}
                className={`w-full min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 transition-colors ${
                  active
                    ? 'bg-[#0F3D2E] text-[#F9F4EB]'
                    : 'text-[#0F3D2E] hover:bg-[#EFE2C6]/65'
                }`}
              >
                <span className="whitespace-nowrap">{opt.label}</span>
                {active && <Check className="w-4 h-4 text-[#C9A86A] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
