# Hanzi Path study and reward verification

**Preview score: 8.8/10, up from 7.6/10.** This is a scoped assessment of the guest learning loop, not a new App Store readiness score or an assessment of every level.

| Category | Before | After | Evidence |
|---|---:|---:|---|
| Learning and gameplay (25%) | 8.5 | 8.5 | First lesson and Lantern Riddles completed and replayed in both languages; no curriculum or scoring change. |
| Visual design and navigation (20%) | 8 | 9 | Direct beginner route, reachable lesson controls on small screens, and explicit next lesson, map, and replay actions. |
| Rewards and progression (20%) | 6.5 | 9 | One completed lesson outcome survives close and offline reopen. Tested replay, single payout, stars, first-try accuracy, the daily goal and a higher riddle score. |
| Arabic and accessibility (15%) | 6.5 | 8.5 | Arabic RTL, script directions, named controls, focus checks, progress and answer feedback, a written alternative to Mandarin audio, reduced motion and 200% layout reflow in Chromium. iPhone VoiceOver is unverified. |
| Preview reliability (20%) | 8 | 9 | Both languages ran without browser runtime errors; write failures and double-taps were exercised with a simulated native bridge. |

The result scores use real attempt data. Lesson stars are based on first-try accuracy (one for finishing, two at 75%, three at 100%). Lantern Riddles uses the existing eight-round score, so personal bests are comparable. Stars are feedback, not a new currency. Coins and XP still use the existing rules.

## Re-run the checks

```sh
npm run check:store
pnpm --filter @workspace/hanzi-path run typecheck
pnpm --filter @workspace/hanzi-path run check:auth
pnpm --filter @workspace/hanzi-path run check:ad-rewards
pnpm --filter @workspace/hanzi-path run check:study-browser
```

`check:study-browser` needs Playwright with Chromium; it is a test-only tool, not a mobile runtime dependency. When using a separately installed runner, set `PLAYWRIGHT_MODULE` to its module path and `CHROMIUM_PATH` to its browser executable. The regression loads the packaged HTML with networking disabled. It checks English at 375 px, Arabic at 320 px, onboarding at 768 px and 1280 px, wrong-answer recovery, written fallback, durable completion, replay, next-lesson routing, and opening and closing the riddle instructions with focus restored.

## Still to verify on signed iOS

- Test force-closing the app immediately after the completion screen, then reopening offline. Confirm the completed unit and its coins/XP appear together. The browser regression exercises the same lesson code and the acknowledgement contract, but is not a device test of AsyncStorage timing.
- Check VoiceOver, system text sizes, reduced motion and installed Mandarin voices on a small iPhone. The accessibility tree and layout checks do not substitute for a learner or device test.
- Observe first-time learners in both languages. Do not claim an independently verified 10/10 or public-release readiness from automated checks.
