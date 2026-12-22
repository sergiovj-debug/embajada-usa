import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Language } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function pickLang<T extends Record<string, any>>(
  obj: T | null | undefined,
  field: string,
  lang: Language,
): string {
  if (!obj) return '';
  const val = obj[`${field}_${lang}`];
  if (val !== undefined && val !== null && val !== '') return String(val);
  return String(obj[`${field}_es`] ?? obj[`${field}_en`] ?? '');
}

export function formatFee(isFree: boolean, feeUsd: string | number | null, lang: Language): string {
  if (isFree || feeUsd === null || feeUsd === undefined || Number(feeUsd) === 0) {
    return lang === 'es' ? 'Gratuito' : 'Free';
  }
  return `USD $${Number(feeUsd).toFixed(0)}`;
}

export function formatTimeInZone(isoString: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone,
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function getShortTzName(timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short',
    }).formatToParts(new Date());
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? timeZone;
  } catch {
    return timeZone;
  }
}

export function calculateAgeFromBirthDate(birthDateStr: string): number {
  if (!birthDateStr) return 0;
  const dob = new Date(birthDateStr + 'T00:00:00');
  if (Number.isNaN(dob.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(0, age);
}
