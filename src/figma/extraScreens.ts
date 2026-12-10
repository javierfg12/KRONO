import type { DesignScreen, ScreenLayer } from "./types";

/**
 * Nuevas vistas originales de KRONO (no alteran los 40 fotogramas importados de Figma).
 * Geometría móvil 390 × 844 y tokens de Foundations: marfil, terracota profundo,
 * carbón, grises cálidos y superficies blancas.
 */
export const FIRST_OBLIGATION_ID = "krono:first-obligation";
export const CUSTOM_REMINDER_ID = "krono:custom-reminder";

const colors = {
  background: "#f7f5f1",
  text: "#292725",
  muted: "#716c66",
  terracotta: "#a84a25",
  brand: "#c65d2e",
  peach: "#fbe9dd",
  border: "#d9d3cc",
  white: "#ffffff",
  green: "#386548",
};

const box = (
  id: string, x: number, y: number, w: number, h: number,
  bg: string, radius = 0, to?: string,
): ScreenLayer => ({
  id, n: id, k: "rect", x, y, w, h, bg, radius,
  ...(to ? { react: [{ to }] } : {}),
});

const text = (
  id: string, value: string, x: number, y: number, w: number, h: number,
  size = 14, color = colors.text, weight = 400, to?: string,
  align: "LEFT" | "CENTER" = "LEFT",
): ScreenLayer => ({
  id, n: id, k: "text", x, y, w, h, bg: color, text: value,
  font: { family: "Inter", size, weight, lineHeight: size * 1.4, align },
  ...(to ? { react: [{ to }] } : {}),
});

const common = (): ScreenLayer[] => [
  box("background", 0, 0, 390, 844, colors.background),
  text("system-time", "9:41", 24, 14, 50, 18, 12, colors.text, 500),
  text("system-icons", "●  ◔  ▰", 318, 14, 48, 18, 11),
  box("brand-line", 20, 48, 34, 4, colors.brand, 2),
];

export const FIRST_OBLIGATION_SCREEN: DesignScreen = {
  id: FIRST_OBLIGATION_ID,
  name: "1.5 · Tu primera obligación",
  width: 390,
  height: 844,
  bg: colors.background,
  layers: [
    ...common(),
    text("welcome-eyebrow", "BIENVENIDO A KRONO", 24, 92, 340, 23, 12, colors.terracotta, 700),
    text("welcome-title", "Empieza por lo que\nno quieres olvidar.", 24, 136, 342, 96, 29, colors.text, 700),
    text("welcome-intro", "Registra una primera obligación y tendrás tus fechas importantes organizadas desde el principio.", 24, 257, 342, 86, 15, colors.muted),
    box("welcome-card", 24, 370, 342, 229, colors.white, 18),
    box("welcome-card-rail", 43, 398, 4, 173, colors.peach, 2),
    box("welcome-step-1", 36, 406, 18, 18, colors.terracotta, 9),
    text("welcome-number-1", "1", 39, 405, 15, 20, 11, colors.white, 700, undefined, "CENTER"),
    text("welcome-task-1", "Elige qué quieres recordar", 70, 402, 266, 28, 15, colors.text, 600),
    box("welcome-step-2", 36, 475, 18, 18, colors.terracotta, 9),
    text("welcome-number-2", "2", 39, 474, 15, 20, 11, colors.white, 700, undefined, "CENTER"),
    text("welcome-task-2", "Indica cuándo vence", 70, 472, 266, 28, 15, colors.text, 600),
    box("welcome-step-3", 36, 543, 18, 18, colors.terracotta, 9),
    text("welcome-number-3", "3", 39, 542, 15, 20, 11, colors.white, 700, undefined, "CENTER"),
    text("welcome-task-3", "Configura tu aviso", 70, 539, 266, 28, 15, colors.text, 600),
    box("welcome-action", 24, 640, 342, 52, colors.terracotta, 12, "147:360"),
    text("welcome-action-label", "Añadir mi primera obligación", 38, 656, 314, 28, 15, colors.white, 700, undefined, "CENTER"),
    text("welcome-privacy", "No añadimos datos de ejemplo a tu cuenta. Tus obligaciones se guardan en este navegador.", 33, 716, 325, 78, 12, colors.muted, 400, undefined, "CENTER"),
  ],
};

export const CUSTOM_REMINDER_SCREEN: DesignScreen = {
  id: CUSTOM_REMINDER_ID,
  name: "3.2.1 · Antelación personalizada",
  width: 390,
  height: 844,
  bg: colors.background,
  layers: [
    ...common(),
    text("custom-back", "‹", 18, 60, 24, 45, 28, colors.terracotta, 600, "147:666"),
    text("custom-title", "Aviso personalizado", 45, 68, 308, 32, 21, colors.text, 700),
    box("custom-divider", 24, 107, 342, 1, colors.border),
    text("custom-subtitle", "Elige exactamente cuántos días antes quieres recibir el aviso.", 24, 124, 342, 62, 14, colors.muted),
    box("custom-due-card", 24, 211, 342, 82, colors.peach, 13),
    text("custom-due-eyebrow", "FECHA LÍMITE", 40, 226, 300, 18, 11, colors.terracotta, 700),
    text("custom-due-date", "La fecha de la obligación", 40, 252, 300, 27, 16, colors.text, 600),
    text("custom-days-label", "Días de antelación", 24, 323, 342, 26, 15, colors.text, 600),
    box("custom-input-background", 24, 360, 342, 58, colors.white, 12),
    text("custom-days-value", "", 41, 372, 312, 36, 19, colors.text, 600),
    text("custom-help", "Introduce un número entero entre 1 y 3650.", 24, 428, 342, 33, 12, colors.muted),
    box("custom-preview-box", 24, 482, 342, 133, colors.white, 15),
    text("custom-preview-label", "RECIBIRÁS EL AVISO EL", 40, 501, 308, 22, 12, colors.terracotta, 700),
    text("custom-preview-value", "Escribe los días para ver la fecha", 40, 533, 308, 56, 16, colors.text, 600),
    text("custom-error", "", 24, 624, 342, 47, 13, "#963f38", 600),
    box("custom-confirm", 24, 689, 342, 52, colors.terracotta, 12, "147:666"),
    text("custom-confirm-label", "Usar esta antelación", 34, 702, 322, 30, 15, colors.white, 700, undefined, "CENTER"),
    box("custom-cancel", 24, 759, 342, 46, colors.white, 12, "147:666"),
    text("custom-cancel-label", "Volver sin cambios", 34, 772, 322, 25, 14, colors.terracotta, 600, undefined, "CENTER"),
  ],
};

export const EXTRA_SCREENS: DesignScreen[] = [
  FIRST_OBLIGATION_SCREEN,
  CUSTOM_REMINDER_SCREEN,
];
