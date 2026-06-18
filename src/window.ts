import { runAppleScript } from "@raycast/utils";
import { Preset } from "./types";

/**
 * JXA script executed via `osascript -l JavaScript`.
 *
 * It reads the frontmost app's front window and all screens (via AppKit's NSScreen),
 * converts each screen's `visibleFrame` from AppKit's bottom-left coordinate space into
 * the top-left space used by the Accessibility API (System Events), picks the screen the
 * window currently lives on, then resizes and repositions the window to match the preset.
 *
 * Arguments (all strings): width, widthUnit, height, heightUnit, hAlign, vAlign.
 * Returns JSON: {"ok": true, "app": "<name>"} or {"ok": false, "error": "<message>"}.
 */
const APPLY_SCRIPT = `
function run(argv) {
  ObjC.import("AppKit");

  var width = parseFloat(argv[0]);
  var widthUnit = argv[1];
  var height = parseFloat(argv[2]);
  var heightUnit = argv[3];
  var hAlign = argv[4];
  var vAlign = argv[5];

  var se = Application("System Events");

  var procs = se.applicationProcesses.whose({ frontmost: true });
  if (procs.length === 0) {
    return JSON.stringify({ ok: false, error: "No foreground application found." });
  }
  var proc = procs[0];
  var appName = proc.name();

  var windows = proc.windows;
  if (windows.length === 0) {
    return JSON.stringify({ ok: false, error: appName + " has no window to move." });
  }
  var win = windows[0];

  var pos, size;
  try {
    pos = win.position();
    size = win.size();
  } catch (e) {
    return JSON.stringify({ ok: false, error: "Could not read the window of " + appName + "." });
  }

  // Convert every screen's visible frame to top-left (Accessibility) coordinates.
  // NSScreen uses a bottom-left origin; System Events measures Y downward from the top
  // of the primary display.
  var nsScreens = $.NSScreen.screens;
  var screenCount = nsScreens.count;
  var primaryHeight = nsScreens.objectAtIndex(0).frame.size.height;

  var screens = [];
  for (var i = 0; i < screenCount; i++) {
    var vf = nsScreens.objectAtIndex(i).visibleFrame;
    screens.push({
      x: vf.origin.x,
      y: primaryHeight - (vf.origin.y + vf.size.height),
      w: vf.size.width,
      h: vf.size.height,
    });
  }

  // Pick the screen holding the window's center; otherwise the nearest screen.
  var cx = pos[0] + size[0] / 2;
  var cy = pos[1] + size[1] / 2;
  var screen = null;
  for (var j = 0; j < screens.length; j++) {
    var s = screens[j];
    if (cx >= s.x && cx < s.x + s.w && cy >= s.y && cy < s.y + s.h) {
      screen = s;
      break;
    }
  }
  if (screen === null) {
    var best = Infinity;
    for (var k = 0; k < screens.length; k++) {
      var sk = screens[k];
      var dx = Math.max(sk.x - cx, 0, cx - (sk.x + sk.w));
      var dy = Math.max(sk.y - cy, 0, cy - (sk.y + sk.h));
      var dist = dx * dx + dy * dy;
      if (dist < best) {
        best = dist;
        screen = sk;
      }
    }
  }
  if (screen === null) {
    return JSON.stringify({ ok: false, error: "No screen detected." });
  }

  // Resolve the target size, clamped to the visible area.
  var targetW = widthUnit === "percent" ? (screen.w * width) / 100 : width;
  var targetH = heightUnit === "percent" ? (screen.h * height) / 100 : height;
  targetW = Math.round(Math.min(targetW, screen.w));
  targetH = Math.round(Math.min(targetH, screen.h));

  var targetX;
  if (hAlign === "left") targetX = screen.x;
  else if (hAlign === "right") targetX = screen.x + screen.w - targetW;
  else targetX = screen.x + (screen.w - targetW) / 2;
  targetX = Math.round(targetX);

  var targetY;
  if (vAlign === "top") targetY = screen.y;
  else if (vAlign === "bottom") targetY = screen.y + screen.h - targetH;
  else targetY = screen.y + (screen.h - targetH) / 2;
  targetY = Math.round(targetY);

  try {
    // Order matters. Moving the window to its target corner first frees the screen space
    // it needs to grow into; resizing first would let macOS clamp the new size against the
    // screen edge from the window's old position (the cause of windows not reaching full
    // width/height). The trailing position set re-anchors it, since resizing can nudge a
    // window that briefly overflowed the visible area.
    win.position = [targetX, targetY];
    win.size = [targetW, targetH];
    win.position = [targetX, targetY];
  } catch (e) {
    return JSON.stringify({ ok: false, error: "Could not move the window of " + appName + "." });
  }

  return JSON.stringify({ ok: true, app: appName });
}
`;

/** Raised when macOS hasn't granted Raycast permission to control windows. */
export class AccessibilityError extends Error {
  constructor() {
    super(
      "Raycast needs Accessibility access to move windows. Grant it in System Settings → Privacy & Security → Accessibility, then try again.",
    );
    this.name = "AccessibilityError";
  }
}

function isAccessibilityError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes("assistive access") ||
    m.includes("not allowed") ||
    m.includes("not authorized") ||
    m.includes("-1719") ||
    m.includes("-25211")
  );
}

/**
 * Apply a preset to the current foreground window.
 * Returns the name of the app whose window was moved.
 */
export async function applyPreset(preset: Preset): Promise<string> {
  const args = [
    String(preset.width),
    preset.widthUnit,
    String(preset.height),
    preset.heightUnit,
    preset.hAlign,
    preset.vAlign,
  ];

  let raw: string;
  try {
    raw = await runAppleScript(APPLY_SCRIPT, args, { language: "JavaScript" });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (isAccessibilityError(message)) throw new AccessibilityError();
    throw new Error(message);
  }

  let result: { ok: boolean; app?: string; error?: string };
  try {
    result = JSON.parse(raw);
  } catch {
    throw new Error(
      raw || "Unexpected empty response while moving the window.",
    );
  }

  if (!result.ok) throw new Error(result.error ?? "Could not move the window.");
  return result.app ?? "the window";
}
