import { computeNoticeDate, isValidISODate } from "../obligations/model";

/**
 * KRONO usa almacenamiento local; las muestras de Figma no son datos de una cuenta.
 * Se solicita la primera obligación mientras no exista ningún registro propio.
 */
export function needsFirstObligation(
  storedObligations: number,
  hasStoredData: boolean,
): boolean {
  return !hasStoredData || storedObligations === 0;
}

/** Valor único para las opciones personalizadas: 1 día a 10 años. */
export const MAX_CUSTOM_REMINDER_DAYS = 3650;

export type CustomReminderValidation =
  | { ok: true; days: number }
  | { ok: false; message: string };

export function validateCustomReminderDays(raw: string): CustomReminderValidation {
  const cleaned = raw.trim();
  if (!/^\d+$/.test(cleaned)) {
    return { ok: false, message: "Introduce un número entero de días." };
  }
  const days = Number(cleaned);
  if (!Number.isSafeInteger(days) || days < 1 || days > MAX_CUSTOM_REMINDER_DAYS) {
    return { ok: false, message: `Elige entre 1 y ${MAX_CUSTOM_REMINDER_DAYS} días.` };
  }
  return { ok: true, days };
}

export type CustomReminderPreview =
  | { ok: false; message: string }
  | { ok: true; days: number; noticeDate: string; alreadyPassed: boolean };

export function previewCustomReminder(
  dueDate: string,
  daysInput: string,
  today: string,
): CustomReminderPreview {
  const validated = validateCustomReminderDays(daysInput);
  if (!validated.ok) return validated;
  if (!isValidISODate(dueDate)) {
    return { ok: false, message: "Indica primero una fecha límite válida." };
  }
  const noticeDate = computeNoticeDate(dueDate, validated.days);
  return {
    ok: true,
    days: validated.days,
    noticeDate,
    alreadyPassed: noticeDate < today,
  };
}
