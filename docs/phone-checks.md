# Edict phone checks

Build with `npm run build` and serve the result with `npm run preview`. Test in an isolated browser profile so the checks leave personal game saves alone.

## Portrait play

- Use touch-enabled WebKit at 320 × 568 and 390 × 664 CSS pixels, and mobile Chromium at 412 × 839. Start a guide, try Practice and Undo, and play a full case.
- Test browser Back while Rules is open. It should dismiss the panel. Verify focus and scroll position when re-entering a reference panel.
- Inspect controls before tapping. Automated taps can scroll to a hidden action. Check the scrolling area between the header and footer, including the bounds of any pinned content.
- For a height comparison, repeat the same case routes at 390 × 664 and 390 × 844. Check enabled actions for full visibility on entry. The winning routes used by unit tests are in `src/solutions.test.ts`.

## Game checks

- Start Case 01. Choose Open press. The law should land on year 1 before the next three flip over. Tap the same spot and other cards during the deal. Expect year 2 with a single entry in History. Check again after reloading mid-deal.
- Look for Food −3, Knowledge +2, Order −2 and Joy +1 beside their totals. Treasury stays at 11 with no circle. Wait five seconds, open and close History, then reload. All four changes should still be visible.
- Choose Conscription. The old circles should fade as the law leaves the ballot. Only Knowledge −1 should remain beside the new totals. Compare a capped account with History and check that the final changes stay on the results page.
- Repeat with reduced motion enabled. Expect a brief year heading, the same circles and no moving cards. Check that returning home or undoing in Practice during a transition leaves the new screen usable.
- In year 7 check that the first law has expired. The rate shown above the ballot already includes its removal. All three laws, including any new permanent changes, should fit alongside the accounts at 390 × 664.
- Open Calendar in year 11. Confirm the highlighted year and year 12 are visible. Scroll, close and reopen at the same turn. Inspect Seals & effects without voting.
- After a loss, compare opening stock, income and crisis on the result screen with History.

## Device follow-up

Emulators do not establish physical reach or screen-reader speech. On a phone, test portrait play with browser controls visible and in installed mode. Check large type, focus order and spoken action labels, including disabled actions and costs.
