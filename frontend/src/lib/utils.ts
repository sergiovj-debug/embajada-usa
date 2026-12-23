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

const STATUS_LABELS: Record<string, { es: string; en: string }> = {
  pending: { es: 'Pendiente', en: 'Pending' },
  verified: { es: 'Verificado', en: 'Verified' },
  needs_correction: { es: 'Requiere corrección', en: 'Needs Correction' },
  archived: { es: 'Archivado', en: 'Archived' },
  rejected: { es: 'Rechazado', en: 'Rejected' },
  in_review: { es: 'En revisión', en: 'In Review' },
  approved: { es: 'Aprobado', en: 'Approved' },
  confirmed: { es: 'Confirmada', en: 'Confirmed' },
  checked_in: { es: 'En atención', en: 'Checked In' },
  completed: { es: 'Completada', en: 'Completed' },
  attended: { es: 'Atendida', en: 'Attended' },
  cancelled: { es: 'Cancelada', en: 'Cancelled' },
  no_show: { es: 'No asistió', en: 'No Show' },
  rescheduled: { es: 'Reprogramada', en: 'Rescheduled' },
  available: { es: 'Disponible', en: 'Available' },
  external_online: { es: 'Portal externo', en: 'External Portal' },
  coming_soon: { es: 'Próximamente', en: 'Coming Soon' },
  suspended: { es: 'Suspendido', en: 'Suspended' },
};

export function formatStatusLabel(status: string | null | undefined, lang: Language = 'es'): string {
  if (!status) return '—';
  const entry = STATUS_LABELS[status.toLowerCase()];
  if (entry) return entry[lang];
  return status.replace(/_/g, ' ');
}
