/**
 * A light tap of haptic feedback, fired only on key actions — save, delete,
 * undo, the add button, the days-only toggle (user decision 2026-12-28).
 * iOS apps reserve haptics for actions that matter; buzzing every tap
 * reads as noise.
 *
 * Two paths, because iOS Safari has no Vibration API at all:
 *   - Android/Chrome: navigator.vibrate.
 *   - iOS 18+: an undocumented side effect. Toggling an
 *     `<input type="checkbox" switch>` plays the system switch haptic, and
 *     clicking its <label> toggles it even while hidden. Apple may break
 *     this in any release; it then fails silently, which is the right
 *     failure for feedback. Only a real iPhone can confirm it fires.
 *
 * Must be called synchronously inside the click handler: both paths need
 * the transient user activation the tap grants.
 */

interface HapticEnv {
  vibrate?: (pattern: number) => boolean;
  document: Pick<Document, "createElement" | "head">;
}

function defaultEnv(): HapticEnv | null {
  if (typeof document === "undefined") return null;
  const vibrate = typeof navigator.vibrate === "function" ? navigator.vibrate.bind(navigator) : undefined;
  return { vibrate, document };
}

export function haptic(env: HapticEnv | null = defaultEnv()): void {
  if (!env) return;
  if (env.vibrate) {
    env.vibrate(10);
    return;
  }
  const label = env.document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.display = "none";
  const input = env.document.createElement("input");
  input.type = "checkbox";
  // The attribute is the whole trick: a plain checkbox plays no haptic.
  input.setAttribute("switch", "");
  label.appendChild(input);
  // In <head>, not <body>: keeps the bubbling click out of the app's tree.
  env.document.head.appendChild(label);
  label.click();
  label.remove();
}
