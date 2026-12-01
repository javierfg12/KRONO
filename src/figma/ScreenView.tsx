import type { CSSProperties, ReactNode } from "react";
import exportedSvgs from "./assets.json";
import type { DesignScreen, ScreenLayer } from "./types";

export type InputOverlay = {
  value: string;
  placeholder?: string;
  type?: string;
  inputMode?: "numeric" | "decimal" | "email" | "text" | "search";
  onChange: (value: string) => void;
  onKeyDown?: (key: string) => void;
};
export type InteractiveTarget = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onClick: () => void;
};

type Props = {
  screen: DesignScreen;
  scale: number;
  onAction: (layer: ScreenLayer, destination: string) => void;
  inputs?: Record<string, InputOverlay>;
  overrides?: Record<string, string>;
  visualStyles?: Record<string, CSSProperties>;
  targets?: InteractiveTarget[];
  hide?: Set<string>;
  overlay?: ReactNode;
};

const svgMap: Record<string, string> = exportedSvgs as Record<string, string>;
const svgData = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

function cornerRadius(radius: ScreenLayer["radius"]) {
  if (Array.isArray(radius)) return radius.map((r) => r + "px").join(" ");
  return radius ?? 0;
}

function layerStyle(layer: ScreenLayer): CSSProperties {
  const f = layer.font;
  const text = layer.k === "text";
  const style: CSSProperties = {
    position: "absolute",
    left: layer.x,
    top: layer.y,
    width: layer.w,
    height: layer.h,
    boxSizing: "border-box",
    margin: 0,
    padding: 0,
    opacity: layer.opacity ?? 1,
    pointerEvents: "none",
    borderRadius: cornerRadius(layer.radius),
    backgroundColor: !text ? layer.bg : undefined,
    color: text ? layer.bg : undefined,
    border: layer.stroke ? layer.stroke.width + "px solid " + layer.stroke.color : undefined,
    fontFamily: text ? (f?.family || "Inter") + ", sans-serif" : undefined,
    fontSize: text ? f?.size : undefined,
    fontWeight: text ? f?.weight : undefined,
    // Figma expresa el interlineado fijo en PIXELS; un número CSS sin unidad
    // sería un multiplicador (20 -> 20×), desplazando los textos de botones.
    lineHeight: text
      ? typeof f?.lineHeight === "number"
        ? f.lineHeight + "px"
        : (f?.lineHeight ?? "normal")
      : undefined,
    textAlign:
      f?.align === "CENTER"
        ? "center"
        : f?.align === "RIGHT"
          ? "right"
          : f?.align === "JUSTIFIED"
            ? "justify"
            : "left",
    letterSpacing: f?.letterSpacing,
    textDecoration: f?.decoration === "UNDERLINE" ? "underline" : undefined,
    whiteSpace: text ? "pre-wrap" : undefined,
    overflowWrap: text ? "break-word" : undefined,
    overflow: layer.clip ? "hidden" : undefined,
  };
  if (layer.k === "ellipse") style.borderRadius = "50%";
  if (layer.effects?.length) {
    const shadow = layer.effects.find((e) => e.type === "DROP_SHADOW");
    const blur = layer.effects.find((e) => e.type === "LAYER_BLUR");
    if (shadow) {
      style.boxShadow =
        (shadow.offset?.x || 0) + "px " +
        (shadow.offset?.y || 0) + "px " +
        (shadow.radius || 0) + "px " + (shadow.color || "rgba(0,0,0,.12)");
    }
    if (blur) style.filter = "blur(" + (blur.radius || 0) + "px)";
  }
  return style;
}

function targetStyle(target: Pick<InteractiveTarget, "x" | "y" | "w" | "h">): CSSProperties {
  return {
    position: "absolute",
    left: target.x,
    top: target.y,
    width: target.w,
    height: target.h,
  };
}

export default function ScreenView({
  screen, scale, onAction, inputs = {}, overrides = {}, visualStyles = {}, targets = [], hide, overlay,
}: Props) {
  return (
    <div className="krono-viewport" style={{ width: screen.width * scale, height: screen.height * scale }}>
      <section
        className="krono-canvas"
        aria-label={screen.name}
        data-screen-id={screen.id}
        style={{
          width: screen.width,
          height: screen.height,
          transform: "scale(" + scale + ")",
          background: screen.bg,
        }}
      >
        {screen.layers.map((layer) => {
          if (hide?.has(layer.id) || inputs[layer.id]) return null;
          const style = { ...layerStyle(layer), ...visualStyles[layer.id] };
          const svg = layer.asset ? svgMap[layer.asset] : layer.svg;
          if (layer.k === "svg" || layer.k === "vector") {
            if (!svg) return null;
            return (
              <img
                key={layer.id}
                alt=""
                draggable={false}
                className="krono-figma-svg"
                style={{ ...style, border: "none", background: "transparent" }}
                src={svgData(svg)}
              />
            );
          }
          if (layer.k === "text") {
            return (
              <span key={layer.id} style={style} data-figma-layer={layer.id}>
                {Object.prototype.hasOwnProperty.call(overrides, layer.id)
                  ? overrides[layer.id]
                  : layer.text}
              </span>
            );
          }
          return <div key={layer.id} style={style} aria-hidden="true" />;
        })}

        {screen.layers.flatMap((layer) =>
          (layer.react || []).map((action, i) => (
            <button
              type="button"
              className="krono-click-area"
              key={"click-" + layer.id + "-" + i}
              style={targetStyle(layer)}
              aria-label={layer.n.replace(/^button\//, "").replace(/ \/ Instancia$/, "")}
              title={layer.n}
              onClick={() => onAction(layer, action.to)}
            />
          )),
        )}

        {targets.map((target) => (
          <button
            type="button"
            className="krono-click-area krono-custom-target"
            key={target.id}
            style={targetStyle(target)}
            aria-label={target.label}
            title={target.label}
            onClick={target.onClick}
          />
        ))}

        {Object.entries(inputs).map(([id, field]) => {
          const layer = screen.layers.find((l) => l.id === id);
          if (!layer) return null;
          return (
            <input
              key={id}
              className="krono-figma-input"
              style={{
                ...layerStyle(layer),
                pointerEvents: "auto",
                background: "transparent",
                border: 0,
                borderRadius: 0,
                zIndex: 110,
              }}
              type={field.type || "text"}
              aria-label={field.placeholder || layer.text || "Campo"}
              placeholder={field.placeholder ?? layer.text}
              inputMode={field.inputMode}
              value={field.value}
              onChange={(e) => field.onChange(e.currentTarget.value)}
              onKeyDown={(e) => field.onKeyDown?.(e.key)}
            />
          );
        })}
        {overlay}
      </section>
    </div>
  );
}
