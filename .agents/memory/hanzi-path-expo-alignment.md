---
name: Expo patch alignment vs release-age gate
description: How Expo package alignment interacts with the workspace's 24-hour minimum release age.
---

The workspace blocks npm versions younger than 24 hours. `expo install --fix` will fail
when Expo's newest patch set is brand new. Align to the newest Expo patch that is at
least 24 hours old, using that version's own bundledNativeModules.json, rather than
bypassing the gate.

**Why:** On 2026-12-03 the owner approved the update because the iPhone build kept
crashing. Expo 58.1.1 was under a day old, so the app was aligned to 58.1.0 and its
matching module set. The online `expo install --check` keeps flagging the newer set
until it is old enough; offline validation against the installed SDK reports no
mismatches.

**How to apply:** Do not add Expo packages to minimumReleaseAgeExclude. Recheck later
for the next eligible patch set. A recovery copy of the pre-update manifests is kept
under .local/recovery/expo-patch-align.
