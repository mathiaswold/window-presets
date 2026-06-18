import { useLocalStorage } from "@raycast/utils";
import { Preset } from "./types";

const STORAGE_KEY = "window-presets";

/** Shown on first launch as editable examples. Persist only once the user changes them. */
export const DEFAULT_PRESETS: Preset[] = [
  {
    id: "default-left-half",
    name: "Left Half",
    width: 50,
    widthUnit: "percent",
    height: 100,
    heightUnit: "percent",
    hAlign: "left",
    vAlign: "top",
  },
  {
    id: "default-right-half",
    name: "Right Half",
    width: 50,
    widthUnit: "percent",
    height: 100,
    heightUnit: "percent",
    hAlign: "right",
    vAlign: "top",
  },
  {
    id: "default-top-half",
    name: "Top Half",
    width: 100,
    widthUnit: "percent",
    height: 50,
    heightUnit: "percent",
    hAlign: "left",
    vAlign: "top",
  },
  {
    id: "default-bottom-half",
    name: "Bottom Half",
    width: 100,
    widthUnit: "percent",
    height: 50,
    heightUnit: "percent",
    hAlign: "left",
    vAlign: "bottom",
  },
  {
    id: "default-maximize",
    name: "Maximize",
    width: 100,
    widthUnit: "percent",
    height: 100,
    heightUnit: "percent",
    hAlign: "left",
    vAlign: "top",
  },
  {
    id: "default-center",
    name: "Center",
    width: 60,
    widthUnit: "percent",
    height: 80,
    heightUnit: "percent",
    hAlign: "center",
    vAlign: "center",
  },
];

export function newPresetId(): string {
  return crypto.randomUUID();
}

export function usePresets() {
  const { value, setValue, isLoading } = useLocalStorage<Preset[]>(
    STORAGE_KEY,
    DEFAULT_PRESETS,
  );
  const presets = value ?? [];

  /** Insert a new preset or replace an existing one with the same id. */
  async function savePreset(preset: Preset): Promise<void> {
    const exists = presets.some((p) => p.id === preset.id);
    const next = exists
      ? presets.map((p) => (p.id === preset.id ? preset : p))
      : [...presets, preset];
    await setValue(next);
  }

  async function deletePreset(id: string): Promise<void> {
    await setValue(presets.filter((p) => p.id !== id));
  }

  return { presets, isLoading, savePreset, deletePreset };
}
