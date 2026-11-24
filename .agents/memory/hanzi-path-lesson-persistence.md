---
name: Hanzi Path lesson persistence
description: Continuity rules for offline lesson completion and replay.
---

Treat completion as one stored outcome, not a reward grant followed later by a navigation-triggered lesson marker. Keep the old save format and preserve the distinction between intentionally replaying a lesson and retrying a write for the same attempt.

**Why:** The earlier UI displayed a completed lesson while only its coins and XP would survive closing the app. Changing the economy or inferring past lesson completions from old rewards would penalize or misclassify existing players.

**How to apply:** When changing results or storage, test closing before tapping Next and retrying a failed write without recomputing a reward. Keep the packaged HTML regression separate from native device evidence: a browser simulating the WebView acknowledgement cannot prove iOS persistence after force termination.
