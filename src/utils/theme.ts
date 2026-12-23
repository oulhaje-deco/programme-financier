import { AppSettings } from '../types';

function parseMinutes(hhmm: string): number {
  const parts = hhmm.split(':');
  if (parts.length !== 2) return 0;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function isTimeInDarkRange(
  now: Date,
  darkStart: string,
  darkEnd: string,
): boolean {
  const current = now.getHours() * 60 + now.getMinutes();
  const start = parseMinutes(darkStart);
  const end = parseMinutes(darkEnd);

  if (start === end) return false;
  if (start < end) {
    return current >= start && current < end;
  }
  // Overnight window, e.g. 19:00 -> 07:00
  return current >= start || current < end;
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveIsDarkTheme(
  settings: Pick<AppSettings, 'theme' | 'themeSchedule'>,
  now: Date = new Date(),
  systemPrefersDark: boolean = getSystemPrefersDark(),
): boolean {
  if (settings.theme === 'dark') return true;
  if (settings.theme === 'light') return false;
  if (settings.themeSchedule.followSystem) {
    return systemPrefersDark;
  }
  return isTimeInDarkRange(
    now,
    settings.themeSchedule.darkStart,
    settings.themeSchedule.darkEnd,
  );
}
