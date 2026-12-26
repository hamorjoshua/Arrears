# Arrears phone checks

Build with `npm run build` and serve the result with `npm run preview`. Test in an isolated browser profile so the checks leave personal game saves alone.

## Portrait play

- Use touch-enabled WebKit at 320 × 568 and 390 × 664 CSS pixels, and mobile Chromium at 412 × 839. Start a guide, try Practice and Undo, and play a full case.
- Test browser Back while Rules is open. It should dismiss the panel. Verify focus and scroll position when re-entering a reference panel.
- Inspect controls before tapping. Automated taps can scroll to a hidden action. Check the scrolling area between the header and footer, including the bounds of any pinned content.
- For a height comparison, repeat the same case routes at 390 × 664 and 390 × 844. Check enabled actions for full visibility on entry. The winning routes used by unit tests are in `src/solutions.test.ts`.

## Game checks

- On day 1 of a new case, select an advance. Switch cases, return and confirm the draft belongs to the original case. Resetting or closing a day must clear the draft.
- On a market day, choose an advance, shipment and building. Compare the Plan receipt with Open and Left. Reload, go Home and resume. Both paths should restore all three selections.
- Remove funding from a draft that depends on it. Confirm the warning names the purchases removed. Open Ledger and check that projected supply includes active buildings, scheduled freight and any new draft.
- On day 14 confirm no construction controls are offered. Check the town, buildings and delivery breakdown against Supply. Close the day and review the final stock in History.

## Device follow-up

Emulators do not establish physical reach or screen-reader speech. On a phone, test portrait play with browser controls visible and in installed mode. Check large type, focus order and spoken action labels, including disabled actions and costs.
