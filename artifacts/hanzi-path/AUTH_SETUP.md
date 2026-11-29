# Apple and Google sign-in for Hanzi Path

The iOS candidate uses the publisher’s existing Firebase Authentication project. Do not create a separate Auth project or delete existing records. The app stays usable as a guest without Firebase. The browser preview, Android build, and Expo Go do not implement this iOS sign-in flow. Use a signed iOS build to test it.

The publisher has confirmed both providers are enabled and supplied the four client settings. This is not yet evidence of sign-in, returning-account continuity, revocation, or deletion in the actual project. Use the [release evidence checklist](store/RELEASE_EVIDENCE.md) to record those tests against the signed build. Do not resend credentials in chat or attach them to test evidence.

## Debugging the signed build

The 29 November Expo Launch failure stopped in the Google Info.plist plugin:
the remote build could not read a valid `EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID`.
The four client settings were available to the workspace as Secrets, which did
not establish that the captured native build received them. The publisher has
now supplied the four distinct values as shared public app environment settings.
The exact failing plugin passes with those settings, and basic Firebase field
formats and the OAuth/Firebase project-number alignment pass without logging
values. This is local configuration evidence, not a successful remote build.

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
4. Set the following **client configuration** values in the project’s build environment. `EXPO_PUBLIC_` values are embedded in the app; never put service-account JSON, an Apple signing key, or a Google OAuth client secret in them.

| Variable | Value |
|---|---|
| `EXPO_PUBLIC_HANZI_FIREBASE_PROJECT_ID` | Project ID from the existing Firebase project settings |
| `EXPO_PUBLIC_HANZI_FIREBASE_APP_ID` | App ID from an app’s Firebase client configuration in that same project |
| `EXPO_PUBLIC_HANZI_FIREBASE_API_KEY` | Public Firebase client API key from the same project’s Firebase SDK config; allow the Authentication APIs for this client |
| `EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID` | Google Cloud’s iOS client ID ending in `.apps.googleusercontent.com`, not the reversed scheme |
| `EXPO_PUBLIC_HANZI_AUTH_ENABLED` | Leave unset until the other values are ready. Set to `true` for the signed iOS test build. |

## Deletion and release gate

- The app does not add account-owned records outside Firebase Authentication. Deletion reauthenticates the current account, revokes Apple’s token if Apple is linked, and then deletes the Firebase Auth account. The app does not claim success if revocation or Firebase deletion fails. It does not delete local lessons, progress, settings, or the user’s Apple or Google account.
- **Before testing deletion against the existing project**, inventory any existing user data in Firestore, Realtime Database, Cloud Storage and elsewhere. Configure and verify the owner’s existing deletion workflow or Firebase’s [Delete User Data extension](https://firebase.google.com/docs/extensions/official/delete-user-data) for the verified UID-owned paths. Never point the extension at an assumed path or shared collection. Use dedicated, disposable accounts to test deletion; confirm both the Auth record and any associated account-owned data are removed.
- On signed iOS, test both providers as a new and returning user, including a test Apple relay account if applicable. The app requests no Apple profile fields; verify what is actually offered and returned rather than assuming a Hide My Email prompt. Test restored sessions after restart, provider cancellation, offline errors, sign-out, deletion and local study continuity. Review existing Apple UID continuity; do not ship if the new App ID unexpectedly forks accounts.
- Publish the approved English and Arabic policy updates and fill out App Store Connect App Privacy for the sign-in build (review linked email address, user ID and name for app functionality; no tracking). Confirm the Firebase project’s actual data disclosures, retention, and downstream deletion before submission.
