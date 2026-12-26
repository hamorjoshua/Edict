# Edict phone checks

Build with `npm run build` and serve the result with `npm run preview`. Test in an isolated browser profile so the checks leave personal game saves alone.

## Portrait play

- Use touch-enabled WebKit at 320 × 568 and 390 × 664 CSS pixels, and mobile Chromium at 412 × 839. Start a guide, try Practice and Undo, and play a full case.
- Test browser Back while Rules is open. It should dismiss the panel. Verify focus and scroll position when re-entering a reference panel.
- Inspect controls before tapping. Automated taps can scroll to a hidden action. Check the scrolling area between the header and footer, including the bounds of any pinned content.
- For a height comparison, repeat the same case routes at 390 × 664 and 390 × 844. Check enabled actions for full visibility on entry. The winning routes used by unit tests are in `src/solutions.test.ts`.

## Game checks

- Tap the first law twice quickly in the same spot. Expect year 2 with a single entry in History. Wait briefly and select a law intentionally to advance again.
- In year 7 check that the first law has expired. The rate shown above the ballot already includes its removal. All three laws, including any new permanent changes, should fit alongside the accounts at 390 × 664.
- Open Calendar in year 11. Confirm the highlighted year and year 12 are visible. Scroll, close and reopen at the same turn. Inspect Seals & effects without voting.
- After a loss, compare opening stock, income and crisis on the result screen with History.

## Device follow-up

Emulators do not establish physical reach or screen-reader speech. On a phone, test portrait play with browser controls visible and in installed mode. Check large type, focus order and spoken action labels, including disabled actions and costs.
