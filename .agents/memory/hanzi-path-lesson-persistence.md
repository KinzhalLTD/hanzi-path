---
name: Hanzi Path lesson persistence
description: Continuity rules for offline lesson completion and replay.
---

Treat completion as one stored outcome, not a reward grant followed later by a navigation-triggered lesson marker. Keep the old save format and preserve the distinction between intentionally replaying a lesson and retrying a write for the same attempt.

**Why:** The earlier UI displayed a completed lesson while only its coins and XP would survive closing the app. Changing the economy or inferring past lesson completions from old rewards would penalize or misclassify existing players.

**How to apply:** When changing results or storage, test closing before tapping Next and retrying a failed write without recomputing a reward. Keep the packaged HTML regression separate from native device evidence: a browser simulating the WebView acknowledgement cannot prove iOS persistence after force termination.

Preserve the original lesson sequence for returning learners when a curriculum
update reclassifies vocabulary. Fresh learners can use the updated classification.
Curriculum revision markers are not subscription or entitlement evidence.

**Why:** The owner approved merging the uploaded release while preserving saved
progress and current settings. Completed lessons were keyed by position, while
the new release changed many words' HSK levels; retaining only the numeric
completion keys could silently mark a different lesson complete.

**How to apply:** Preserve stable word identity and saved-path meaning, not just
XP totals. Progress imports and destructive resets must be acknowledged by
storage before success is shown; block competing autosaves while replacing a
state. Explicit resets must clear the relevant recovery backup. Keep billing
decisions independent of imported progress.
