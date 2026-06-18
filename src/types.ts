export type Unit = "percent" | "pixels";
export type HAlign = "left" | "center" | "right";
export type VAlign = "top" | "center" | "bottom";

/** A saved window preset: a target size and an alignment within the screen's visible area. */
export interface Preset {
  id: string;
  name: string;
  width: number;
  widthUnit: Unit;
  height: number;
  heightUnit: Unit;
  hAlign: HAlign;
  vAlign: VAlign;
}

export const H_ALIGN_LABELS: Record<HAlign, string> = {
  left: "Left",
  center: "Center",
  right: "Right",
};

export const V_ALIGN_LABELS: Record<VAlign, string> = {
  top: "Top",
  center: "Center",
  bottom: "Bottom",
};

function unitSuffix(unit: Unit): string {
  return unit === "percent" ? "%" : "px";
}

/** e.g. "50% × 100%" */
export function sizeLabel(preset: Preset): string {
  return `${preset.width}${unitSuffix(preset.widthUnit)} × ${preset.height}${unitSuffix(preset.heightUnit)}`;
}

/** e.g. "Center · Top" */
export function alignmentLabel(preset: Preset): string {
  return `${H_ALIGN_LABELS[preset.hAlign]} · ${V_ALIGN_LABELS[preset.vAlign]}`;
}
