---
name: Native startup test fidelity
description: Why native billing startup fixtures must honor asynchronous SDK contracts and why passing source tests do not prove a device crash is resolved.
---

Keep startup fixtures faithful to the real SDK's asynchronous contracts. Exercise
rejected and delayed setup, module-load failure, and native initialization
acknowledgement, not only successful purchases.

**Why:** Earlier broad billing fixtures used a synchronous no-op for an API that
actually returned a Promise. They passed while a rejected setup Promise could
escape the controller's catch. The iPhone crash report lacked the underlying
exception reason, so the independent controller defects could not honestly be
declared the proven cause of that crash.

**How to apply:** Inspect installed API declarations when changing initialization,
keep failure injection in the normal release checks, and preserve account-first
entitlement reads. Distinguish JavaScript containment tests and exports from
actual signed-device startup; a generic React Native bridge abort is not proof
that a specific provider or SDK caused it. Do not upgrade unrelated native
dependencies or claim the device crash fixed merely because fixtures pass.

In release builds, a JS exception outside React render (WebView/native callbacks,
timers) becomes a fatal native abort that closes the app. Keep the root
global-handler guard and try/catch around bridge callbacks. The owner has said
they will not supply device crash reports (2026-12-03), so harden by inspection
and say plainly what stays unverified.

## TestFlight-only code paths (added 2026-12-04)
Sign-in (Firebase) and purchases (RevenueCat) are switched on only in signed builds; the preview and
Expo Go never run them. A TestFlight-only failure points at those paths first. The recovery screen
shows the error message and a step log, so ask the owner for a screenshot of "Show error details"
instead of a crash report.

## Native bridge: no null, no native objects at file load (confirmed from TestFlight, 2026-12-04)
- The iOS Expo bridge rejects `null` inside `[String: Any]` data ("Exception in HostFunction: <unknown>").
  Leave keys out instead of sending null to native modules (widget data especially).
- An error thrown while a JS file is being evaluated (including via `await import()`) is reported by
  Metro as FATAL even when the importer has a try/catch. Create native objects (e.g. `createWidget`)
  lazily inside functions, never at module top level.

## Native speech test fidelity
Do not promise that the app inherits Apple's Spoken Content preferred-voice
selection. That preference is not exposed through the installed speech API.

**Why:** A device had Han Premium installed, but the Expo adapter flattened its
quality to Default. Fixtures that only model Premium as `quality: Premium`
miss this real-device behavior. A browser preview also cannot verify native
voice availability, routing or audible playback.

**How to apply:** Model native identifiers and SDK-reported qualities together,
preserve Mandarin versus Cantonese boundaries, and distinguish automatic
available-voice selection from the user's system-wide preferred voice. Verify
audio changes on a signed iPhone before declaring the device symptom resolved.
