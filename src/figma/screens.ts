import part1 from "./screens-1.json";
import part2 from "./screens-2.json";
import part3 from "./screens-3.json";
import part4 from "./screens-4.json";
import part5 from "./screens-5.json";
import part6 from "./screens-6.json";
import part7 from "./screens-7.json";
import part8 from "./screens-8.json";
import part9 from "./screens-9.json";
import part10 from "./screens-10.json";
import part11 from "./screens-11.json";
import part12 from "./screens-12.json";
import type { DesignScreen } from "./types";
import { EXTRA_SCREENS } from "./extraScreens";
export const SCREENS: DesignScreen[] = [
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
  ...part10,
  ...part11,
  ...part12
] as unknown as DesignScreen[];
export const SCREENS_BY_ID: ReadonlyMap<string, DesignScreen> =
  new Map(SCREENS.map((screen) => [screen.id, screen]));
export const FIGMA_FILE_URL =
  "https://www.figma.com/design/Ma4ulIMoSkGhp06w8F0JHz/KRONO-%E2%80%94-Dise%C3%B1o-visual-del-producto";

/** El catálogo histórico de Figma permanece intacto (40 frames). */
export const APP_SCREENS: DesignScreen[] = [...SCREENS, ...EXTRA_SCREENS];
export const APP_SCREENS_BY_ID: ReadonlyMap<string, DesignScreen> =
  new Map(APP_SCREENS.map((screen) => [screen.id, screen]));
