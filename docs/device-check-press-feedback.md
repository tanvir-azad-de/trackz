# Device check: press opacity + haptics (2026-12-28)

Run on a real iPhone against production after the next deploy.
Playwright covered it at 390x844 @2x with Vibration removed to mimic iOS:
buttons dim to 0.6 while held and return to 1; the switch-label haptic
fires once each on the FAB, a valid Save, a confirmed Delete, Undo and the
days-only toggle, and 0 times on a tab switch or the first "Delete
transaction" tap; no switch input is left in the DOM. Chromium cannot
play an iOS haptic, so whether the trick buzzes is open.

1. Press and hold any button (a tab, a row, a keypad key). It dims while
   held and fades back on release. A quick tap still shows a flicker.
2. Tap +. A light tick is felt. (iOS 18+ only; needs System Haptics on.)
3. Add a transaction and Save: one tick. Open one, Delete, confirm: one
   tick on the confirm, none on the first Delete tap. Undo: one tick.
4. Toggle days-only on Activity: one tick each way.
5. Tab switches, keypad digits and pickers: no tick.
6. Scrolling a list starting on a row does not leave the row dimmed.
