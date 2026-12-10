import { describe, expect, it } from "vitest";
import { APP_SCREENS, APP_SCREENS_BY_ID, SCREENS } from "./screens";
import { CUSTOM_REMINDER_ID, FIRST_OBLIGATION_ID } from "./extraScreens";
import {
  MAX_CUSTOM_REMINDER_DAYS,
  needsFirstObligation,
  previewCustomReminder,
  validateCustomReminderDays,
} from "./flowLogic";

describe("Antelación personalizada", () => {
  it("mantiene los tres plazos originales y permite un valor personalizado", () => {
    expect(validateCustomReminderDays("1")).toEqual({ ok: true, days: 1 });
    expect(validateCustomReminderDays("3")).toEqual({ ok: true, days: 3 });
    expect(validateCustomReminderDays("7")).toEqual({ ok: true, days: 7 });
    expect(validateCustomReminderDays("18")).toEqual({ ok: true, days: 18 });
    expect(validateCustomReminderDays(String(MAX_CUSTOM_REMINDER_DAYS))).toEqual({
      ok: true,
      days: MAX_CUSTOM_REMINDER_DAYS,
    });
  });

  it("rechaza valores vacíos, negativos, decimales, expresiones y cifras excesivas", () => {
    for (const raw of ["", " ", "0", "-2", "1.5", "2e2", "abc", "10000000"]) {
      expect(validateCustomReminderDays(raw).ok, raw).toBe(false);
    }
  });

  it("previsualiza la fecha correcta al cruzar meses, años y bisiestos", () => {
    expect(previewCustomReminder("2027-01-03", "10", "2026-12-10")).toEqual({
      ok: true, days: 10, noticeDate: "2026-12-24", alreadyPassed: false,
    });
    expect(previewCustomReminder("2028-03-02", "3", "2028-02-01")).toEqual({
      ok: true, days: 3, noticeDate: "2028-02-28", alreadyPassed: false,
    });
  });

  it("advierte cuando la fecha calculada ya pasó", () => {
    expect(previewCustomReminder("2026-12-11", "15", "2026-12-10")).toEqual({
      ok: true, days: 15, noticeDate: "2026-11-26", alreadyPassed: true,
    });
  });

  it("no presenta una fecha si la obligación carece de vencimiento válido", () => {
    expect(previewCustomReminder("fecha inválida", "12", "2026-12-10").ok).toBe(false);
  });
});

describe("Primer uso de KRONO", () => {
  it("requiere crear una obligación si solo existen los ejemplos o la lista guardada está vacía", () => {
    expect(needsFirstObligation(3, false)).toBe(true);
    expect(needsFirstObligation(0, true)).toBe(true);
  });

  it("respeta obligaciones reales previamente guardadas", () => {
    expect(needsFirstObligation(1, true)).toBe(false);
    expect(needsFirstObligation(4, true)).toBe(false);
  });
});

describe("Nuevas pantallas sin modificar los 40 diseños de origen", () => {
  it("conserva los 40 diseños originales y añade dos pantallas navegables", () => {
    expect(SCREENS).toHaveLength(40);
    expect(APP_SCREENS).toHaveLength(42);
    expect(new Set(APP_SCREENS.map((s) => s.id)).size).toBe(42);
    expect(APP_SCREENS_BY_ID.has(FIRST_OBLIGATION_ID)).toBe(true);
    expect(APP_SCREENS_BY_ID.has(CUSTOM_REMINDER_ID)).toBe(true);
    APP_SCREENS.forEach((screen) => {
      expect(screen.width).toBe(390);
      expect(screen.height).toBe(844);
    });
  });

  it("conecta todos los botones añadidos con pantallas existentes", () => {
    for (const id of [FIRST_OBLIGATION_ID, CUSTOM_REMINDER_ID]) {
      const screen = APP_SCREENS_BY_ID.get(id)!;
      const reactions = screen.layers.flatMap((layer) => layer.react || []);
      expect(reactions.length).toBeGreaterThan(0);
      reactions.forEach((reaction) => expect(APP_SCREENS_BY_ID.has(reaction.to)).toBe(true));
    }
  });

  it("incluye un campo numérico y opciones de confirmación y cancelación", () => {
    const screen = APP_SCREENS_BY_ID.get(CUSTOM_REMINDER_ID)!;
    for (const name of ["custom-days-value", "custom-confirm", "custom-cancel", "custom-preview-value"]) {
      expect(screen.layers.some((layer) => layer.n === name), name).toBe(true);
    }
    const welcome = APP_SCREENS_BY_ID.get(FIRST_OBLIGATION_ID)!;
    expect(welcome.layers.some((layer) => layer.n === "welcome-action")).toBe(true);
  });
});
