/** Datos visuales exportados de la página App de KRONO — Diseño visual del producto.
 * Cada capa conserva geometría, tipografía, colores y conexiones de prototipo.
 * Nunca editar a mano los archivos screens-N.json: para actualizar, importar desde Figma.
 */
export type LayerFont = {
  family?: string;
  size: number;
  weight?: number;
  align?: "LEFT" | "CENTER" | "RIGHT" | "JUSTIFIED";
  vertical?: "TOP" | "CENTER" | "BOTTOM";
  letterSpacing?: number;
  decoration?: string;
  lineHeight?: number | string;
};
export type LayerEffect = {
  type: string;
  radius?: number;
  offset?: { x: number; y: number };
  color?: string;
};
export type ScreenLayer = {
  id: string;
  n: string;
  k: "rect" | "text" | "ellipse" | "svg" | "vector" | "instance" | "frame" | "group" | string;
  x: number; y: number; w: number; h: number;
  bg?: string;
  text?: string;
  font?: LayerFont;
  stroke?: { color: string; width: number };
  radius?: number | number[];
  opacity?: number;
  clip?: boolean;
  asset?: string;
  svg?: string;
  effects?: LayerEffect[];
  react?: Array<{ to: string; trigger?: string }>;
};
export type DesignScreen = {
  id: string;
  name: string;
  width: number;
  height: number;
  bg: string;
  layers: ScreenLayer[];
};

/** Los valores de Figma expresados en píxeles requieren unidad CSS explícita. */
export function cssLineHeight(value: number | string | undefined): string {
  return typeof value === "number" ? value + "px" : value ?? "normal";
}
