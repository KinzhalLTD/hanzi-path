# Packaged course source

`hanzi-path.html` is the app-owned course asset imported from `hp/dist/hanzi-path.html` in the approved ZIP release. See `release-manifest.json` for its source hashes and stable vocabulary ID boundaries. The original uploads remain unchanged. This release has no tutor/chat, generated explanations or AI mock-interview implementation. Educational vocabulary, game tutorials, computer opponents and non-AI learning features remain.

The offline preparation script applies the release, saved-path compatibility, lesson, progress-transfer, help and legal adapters to this file and generates `public/hanzi-path.html`. Returning learners retain their original ten-word lesson units; fresh learners use the release's updated HSK classification and final-unit sizing. The browser and native save keys are unchanged. A pre-merge save backup is retained for recovery. An explicit full or partial progress reset also clears that backup so erased records do not remain in it.

Metro runs preparation during local and remote builds. The source asset and adapters must stay inside this app; never depend on `attached_assets`, `.local/validation`, or another workspace's files. Those folders need not be present in Expo Launch. Keep integration credentials out of this source asset.
