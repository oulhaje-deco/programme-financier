import React from 'react';
import { BellRing, X } from 'lucide-react';
import { AppLanguage } from '../types';
import { PUSH_STRINGS } from '../utils/pushNotifications';
import { getLanguageDir } from '../utils/i18n';

interface NotificationPermissionModalProps {
  language: AppLanguage;
  onAllow: () => void;
  onLater: () => void;
}

export const NotificationPermissionModal: React.FC<NotificationPermissionModalProps> = ({
  language,
  onAllow,
  onLater,
}) => {
  const s = PUSH_STRINGS[language] ?? PUSH_STRINGS['ar-ma'];
  const dir = getLanguageDir(language);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-prompt-title"
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
    >
      <div className="gold-card w-full max-w-md rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xl border border-[#C9A86A]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <h2
              id="notif-prompt-title"
              className="font-display text-xl font-bold text-[#0F3D2E]"
            >
              {s.promptTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onLater}
            aria-label={s.promptLaterBtn}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5C6B64] hover:bg-[#EFE2C6]/65 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#5C6B64] leading-relaxed">{s.promptDesc}</p>

        <ul className="space-y-2 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/45 p-3.5 text-xs font-semibold text-[#0F3D2E]">
          {s.promptBullets.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-[#C9A86A] shrink-0">•</span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onLater}
            className="min-h-[44px] px-4 rounded-xl border border-[#C9A86A]/70 bg-[#FFFDF9] text-[#0F3D2E] text-sm font-semibold hover:bg-[#EFE2C6]/65 transition-colors sm:w-auto"
          >
            {s.promptLaterBtn}
          </button>
          <button
            type="button"
            onClick={onAllow}
            className="flex-1 min-h-[44px] px-5 rounded-xl gold-button text-sm inline-flex items-center justify-center gap-2"
          >
            <BellRing className="w-4 h-4" />
            <span>{s.promptAllowBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
