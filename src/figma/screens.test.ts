import { describe, it, expect } from "vitest";
import svgAssets from "./assets.json";
import { SCREENS, SCREENS_BY_ID } from "./screens";
import { cssLineHeight } from "./types";

describe("Importación fiel de App de Figma", () => {
  it("mantiene el interlineado fijo en píxeles (evita desplazar botones)", () => {
    expect(cssLineHeight(20)).toBe("20px");
    expect(cssLineHeight("125%")).toBe("125%");
    expect(cssLineHeight(undefined)).toBe("normal");
  });
  it("contiene las 40 pantallas originales, con ID único y dimensiones de móvil", () => {
    expect(SCREENS).toHaveLength(40);
    expect(new Set(SCREENS.map((screen) => screen.id)).size).toBe(40);
    SCREENS.forEach((screen) => {
      expect(screen.width).toBe(390);
      expect(screen.height).toBe(844);
      expect(screen.layers.length).toBeGreaterThan(0);
    });
  });
  it("no deja enlaces de prototipo hacia pantallas inexistentes", () => {
    let count = 0;
    for (const screen of SCREENS) {
      for (const layer of screen.layers) {
        for (const reaction of layer.react || []) {
          expect(SCREENS_BY_ID.has(reaction.to), screen.name + ": " + layer.n).toBe(true);
          count++;
        }
      }
    }
    expect(count).toBeGreaterThanOrEqual(400);
  });
  it("conserva los iconos SVG locales de Figma, sin URLs temporales", () => {
    const sprites = svgAssets as Record<string, string>;
    for (const screen of SCREENS) {
      for (const layer of screen.layers) {
        if (layer.asset) {
          expect(sprites[layer.asset], screen.name + ": " + layer.asset).toMatch(/^<svg/);
        }
        expect(layer.svg || "").not.toContain("figma.com/api/mcp/asset/");
      }
    }
  });
  it("incluye pantallas de error, confirmaciones, avisos y estados vacíos", () => {
    const names = SCREENS.map((s) => s.name).join(" | ");
    for (const name of [
      "Error Formulario", "Confirmación", "Aviso Push", "Posponer aviso",
      "Historial de alertas", "Sin alertas", "Cambiar contraseña",
      "Resumen económico", "Sin pagos registrados",
    ]) {
      expect(names).toContain(name);
    }
  });
});
