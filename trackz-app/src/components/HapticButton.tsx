import type { ComponentChildren } from "preact";
import { haptic } from "@/app/haptic";
import "./HapticButton.css";

/**
 * A button that ticks on tap, used only on key actions (FAB, Save, confirmed
 * Delete, toast actions, the days-only toggle — user decision 2026-12-28).
 *
 * iOS Safari has no Vibration API. Its one web-reachable haptic is the
 * native <input type="checkbox" switch> toggling, and only from a REAL tap:
 * measured on an iPhone (Safari 27.2) with haptics-debug.html, every
 * programmatic label.click()/input.click() variant was silent, while a
 * finger on a <label> wrapping a 1px invisible switch ticked. So this is
 * a <label>, not a <button> wrapping a hidden switch: a switch nested
 * in a <button> is invalid HTML, and the button would take the tap.
 *
 * The consequence: the tick is native and unconditional. A Save that the
 * debt check then refuses still ticks; a disabled one doesn't (a disabled
 * input doesn't toggle).
 */
interface HapticButtonProps {
  class?: string;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  ariaPressed?: boolean;
  children: ComponentChildren;
}

// `switch` isn't in Preact's JSX input types yet. `true`, never "": Safari
// has a boolean `switch` PROPERTY, so Preact assigns the property there,
// and "" coerces to false — a plain checkbox, no tick (this shipped
// silent on a real iPhone). Chromium has no property, takes the attribute
// path, and renders a switch either way, which is why it hid the bug.
const SWITCH = { switch: true } as Record<string, boolean>;

export function HapticButton({ class: cls = "", onClick, disabled, ariaLabel, ariaPressed, children }: HapticButtonProps) {
  return (
    <label class={`haptic-button ${cls}`} aria-disabled={disabled ? "true" : undefined}>
      <input
        type="checkbox"
        {...SWITCH}
        class="haptic-button__switch"
        role="button"
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        disabled={disabled}
        // On the input, not the label: a tap on the label fires the
        // label's click AND the synthetic input click that bubbles back
        // through it, so a label onClick would run the action twice.
        onClick={(e) => {
          e.stopPropagation();
          // Android's path; a no-op on iOS, where the toggle is the tick.
          haptic();
          onClick();
        }}
      />
      {children}
    </label>
  );
}
