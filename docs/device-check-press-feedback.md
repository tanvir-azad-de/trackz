# Device check: press opacity + haptics (2026-12-28)

DEVICE-VERIFIED 2026-12-28 on production: all 6 passed, installed PWA included.

Round 1 (d5a54bb, programmatic switch click): 1 passed, 2-5 failed, no
ticks at all. Replaced by HapticButton (real tap on a hidden switch).
Round 2 DEVICE-VERIFIED 2026-12-28 on the dev server (iPhone, Safari
27.2): ticks on +, Save, Delete confirm, Undo, days-only. Recheck on
production after the deploy, steps 2-6, installed PWA included.

1. Press and hold any button (a tab, a row, a keypad key). It dims while
   held and fades back on release. A quick tap still shows a flicker.
2. Tap +. A light tick is felt. (Needs System Haptics on.)
3. Add a transaction and Save: one tick. A disabled Save: none. Open one,
   Delete, confirm: one tick on the confirm, none on the first Delete
   tap. Undo: one tick.
4. Toggle days-only on Activity: one tick each way.
5. Tab switches, keypad digits and pickers: no tick.
6. Repeat 2-4 in the installed PWA (standalone), which round 2 did not
   cover.
