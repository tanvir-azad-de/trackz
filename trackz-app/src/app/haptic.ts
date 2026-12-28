/**
 * Android's half of the key-action haptic: navigator.vibrate. Call it only
 * from HapticButton, which carries the iOS half (a native switch toggled
 * by the real tap — see that file for why a programmatic trick can't).
 *
 * Must run synchronously inside the tap's handler: vibrate needs the
 * transient user activation the tap grants.
 */
type Vibrate = (pattern: number) => boolean;

function defaultVibrate(): Vibrate | undefined {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return undefined;
  return navigator.vibrate.bind(navigator);
}

export function haptic(vibrate: Vibrate | undefined = defaultVibrate()): void {
  vibrate?.(10);
}
