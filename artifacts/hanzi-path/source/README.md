# Packaged course source

`hanzi-path.html` is an unmodified copy of the original Hanzi Path HTML upload. It is a required app build input, not generated output. Keep it in the app's source files.

The offline preparation script applies the release, lesson and legal adapters to this file and generates `public/hanzi-path.html`. Metro runs that preparation during a local or remote build. Do not make it depend on a workspace `attached_assets` folder: that folder was absent in the failed Expo Launch iOS export.

Original content SHA-256: `7bc43a9bf11dbe5842ddc2a20abfed42261b0052be2c42b781118a1e51bdb9ef`.
