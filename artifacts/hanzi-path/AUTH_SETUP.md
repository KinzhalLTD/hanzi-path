# Apple and Google sign-in for Hanzi Path

The iOS candidate uses the publisher’s existing Firebase Authentication project. Do not create a separate Auth project or delete existing records. The app stays usable as a guest without Firebase. The browser preview, Android build, and Expo Go do not implement this iOS sign-in flow. Use a signed iOS build to test it.

The publisher has confirmed both providers are enabled and supplied the four client settings. This is not yet evidence of sign-in, returning-account continuity, revocation, or deletion in the actual project. Use the [release evidence checklist](store/RELEASE_EVIDENCE.md) to record those tests against the signed build. Do not resend credentials in chat or attach them to test evidence.

## Debugging the signed build

Repeated 29 November Expo Launch runs stopped in the Google Info.plist plugin
because the remote client environment value was invalid, even though the
current workspace settings matched the publisher's valid Firebase file. The
exact remote value and source archive were not exposed by the retained logs.

The canonical client configuration is now `auth/GoogleService-Info.plist`,
copied from the publisher's matching iOS registration in the existing project.
It contains public mobile-client identifiers, not Admin SDK or signing secrets.
The config plugin validates the bundle, required fields, project numbers and
reverse client scheme, then publishes only the needed fields in
`extra.hanziAuth`. Both the native Google redirect and Firebase runtime use that
same validated identity. Legacy client environment variables are no longer a
second source of truth. The sign-in enable flag and Expo Go restrictions remain.

`pnpm run check:auth` verifies the real Expo public-config path and fixtures
with invalid legacy client variables, plus rejection of wrong bundles/projects,
invalid fields and private credential material. These are local configuration
checks, not evidence of successful signed-device provider login.

Refresh the published source/settings checkpoint, wait for that update to
succeed, then start a fresh Expo Launch iOS run. Do not disable sign-in, remove
the validation guard, change the bundle ID or create another Firebase project
to bypass this failure. These are public client settings embedded in the app;
private provider credentials remain outside the client configuration.

The November 27 investigation found the four client settings present but the sign-in enable flag missing. An already-built binary cannot pick up a new `EXPO_PUBLIC_` flag: refresh the published source/build settings and create a new iOS build through Expo Launch. The browser and Expo Go remain guest-only by design.

The **Your account → Open account** card is at the top of both **Home** and **Me**, immediately after the header. It names Apple and Google and stays visible even when sign-in is unsupported or disabled. On signed, configured iOS it opens the native account sheet. Browser and other unsupported previews explain that sign-in requires the enabled iOS build; they do not simulate provider authentication. An older installed binary needs an updated build to display this change. The `check:account-browser` regression verifies that the entry is in the first viewport without scrolling, in both languages.

The account sheet now shows safe English/Arabic error references rather than provider tokens or raw error descriptions:

- `AUTH_CONFIGURATION`: inspect the enabled provider in the existing Firebase project, allowed client API configuration, and Google iOS client binding and return URL for the publisher-confirmed `app.replit.hanzipath`.
- `PROVIDER_CREDENTIAL`: retry once; verify the Apple capability and Firebase Apple configuration or Google client binding if it persists.
- `NETWORK`: retry with connectivity; offline study is unaffected.
- `ORIGINAL_PROVIDER` or `SAME_ACCOUNT`: use the original provider or the same account for reauthentication; do not create a replacement account.
- `APPLE_REVOCATION`: deletion stopped before deleting the Firebase account; review Apple revocation setup in Firebase.

Use disposable accounts on the signed candidate to verify both methods, restart/restore, cancellation and deletion. Local fixture tests cannot complete the native provider dialogs or validate project-console configuration.

## Publisher setup

1. Confirm the Firebase project that holds Hanzi Path’s accounts. Verify its existing iOS app and Google iOS client are bound to the publisher-confirmed `app.replit.hanzipath`; do not create a new Firebase project or change existing users. In Apple Developer, enable **Sign in with Apple** on that same App ID. If another Apple App ID already handles Hanzi Path accounts, verify the grouping or transfer requirements with your Apple team before rollout. Test that returning accounts get the same Firebase user IDs. Existing provider credentials were preserved during the ZIP merge; their remote bundle bindings were not changed or independently verified.
2. In Firebase Authentication, enable the **Apple** and **Google** providers. Follow Firebase’s [iOS Apple configuration](https://firebase.google.com/docs/auth/ios/apple) to configure the Apple credentials needed for token revocation. Configure relay support if the project sends email to Apple relay addresses. Enter Apple private keys only in the approved Apple/Firebase console, never in the app bundle or chat.
3. In the corresponding Google Cloud project, configure the consent screen and use an **iOS OAuth client** registered for this bundle ID. Enable eligible test users before a restricted test. Confirm that the Firebase Google provider accepts the iOS client. The Expo config plugin registers the reversed client ID as an iOS URL scheme. The callback uses `com.googleusercontent.apps.<client-prefix>:/oauth2redirect`. Do not use a Web client secret in the mobile app.
4. Download `GoogleService-Info.plist` from the matching iOS app in the **existing**
   Firebase project and replace `auth/GoogleService-Info.plist`. Never substitute
   an Admin SDK JSON, Apple signing key or Google client secret. Check the bundle
   and existing project before replacing it: a format-valid file from a different
   Firebase project would not preserve the account store. Firebase's client API
   key is embedded in the app; allow the necessary Firebase Authentication APIs
   and verify appropriate API restrictions in Google Cloud.
5. Keep `EXPO_PUBLIC_HANZI_AUTH_ENABLED=true` for the signed iOS test build.
   Unsetting it or setting it to another value disables sign-in and the added
   Google scheme. The four historical `EXPO_PUBLIC_HANZI_FIREBASE_*` /
   `EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID` fields are retained for compatibility
   but no longer configure this client. Updating those fields alone does not
   rotate the bundled client: replace the public plist, verify, republish and
   create a new signed binary.

## Deletion and release gate

- The app does not add account-owned records outside Firebase Authentication. Deletion reauthenticates the current account, revokes Apple’s token if Apple is linked, and then deletes the Firebase Auth account. The app does not claim success if revocation or Firebase deletion fails. It does not delete local lessons, progress, settings, or the user’s Apple or Google account.
- **Before testing deletion against the existing project**, inventory any existing user data in Firestore, Realtime Database, Cloud Storage and elsewhere. Configure and verify the owner’s existing deletion workflow or Firebase’s [Delete User Data extension](https://firebase.google.com/docs/extensions/official/delete-user-data) for the verified UID-owned paths. Never point the extension at an assumed path or shared collection. Use dedicated, disposable accounts to test deletion; confirm both the Auth record and any associated account-owned data are removed.
- On signed iOS, test both providers as a new and returning user, including a test Apple relay account if applicable. The app requests no Apple profile fields; verify what is actually offered and returned rather than assuming a Hide My Email prompt. Test restored sessions after restart, provider cancellation, offline errors, sign-out, deletion and local study continuity. Review existing Apple UID continuity; do not ship if the new App ID unexpectedly forks accounts.
- Publish the approved English and Arabic policy updates and fill out App Store Connect App Privacy for the sign-in build (review linked email address, user ID and name for app functionality; no tracking). Confirm the Firebase project’s actual data disclosures, retention, and downstream deletion before submission.
