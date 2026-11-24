# Hanzi Path — optional rewarded ads for iOS

The managed Expo app remains ad-free. It only shows the rewarded offer in a signed iOS QA binary that includes the separate `HanziRewardedAds` native adapter and explicitly enables `EXPO_PUBLIC_HANZI_REWARDED_TEST_MODE=true`. Expo Go, Android, and the browser use the existing guest/offline experience with no Ads SDK or ad requests.

| Purpose | ID |
|---|---|
| Publisher's iOS AdMob app | `ca-app-pub-5681105275743934~3852621577` |
| Publisher's rewarded unit — not active | `ca-app-pub-5681105275743934/9216628898` |
| Google's iOS sample app, for native QA | `ca-app-pub-3940256099942544~1458002511` |
| Google's iOS rewarded test unit | `ca-app-pub-3940256099942544/1712485313` |

The other supplied units are not used. No banners, app-open ads, native ads, interstitials, or rewarded interstitials are configured.

## Player experience

Finish and win a mini-game. The player receives the usual coins before seeing any offer. If the native test adapter is available, **Watch ad for +N coins** appears below the replay and back buttons. A player can leave without watching. Only the explicit earned-reward event grants the disclosed bonus, once per result. An interrupted ad, no connection, consent restrictions, or no inventory never removes the normal reward or prevents replay. The profile exposes **Ad privacy choices** in the enabled test build. English and Arabic are supported.

## Signed build handoff

- The non-autolinked source under `store/rewarded-ios` is for a separate native QA integration. The current stock Expo build does not include Google Mobile Ads or Google User Messaging Platform (UMP). A native-capable iOS build environment must compile the adapter in an Expo Modules target alongside those official SDKs and use the supplied module registration. No Expo Go changes, live ad calls, or deployment have been made.
- Use Google's iOS sample application ID in `GADApplicationIdentifier` for initial QA. To validate the publisher's UMP messages, configure the publisher app ID in the signed QA binary while leaving the hard-coded **Google test unit** unchanged. Configure the required privacy messages in the publisher's AdMob console. The adapter checks UMP before requesting an ad, does not request ATT, and requests non-personalized test inventory. Do not install mediation adapters for this QA.
- Check on a signed iPhone: guest play with no ads, the optional offer after a win, base coins before the ad, cancel/close/no-fill/offline, one payout on the Google earn event, no duplicate payout on rapid taps, no bonus after a local reset, English/Arabic, and ad privacy choices. Check that the optional native module is present before expecting an offer.
- Before live release: verify app ownership and the App Store link for `space.kinzhal.hanzipath`, AdMob app readiness, the developer website and `app-ads.txt` if required, ad SDK manifests, the correct age-rating and child-directed treatment, the privacy policy and App Store privacy answers, and ATT if the final configuration tracks users. Non-personalized ads do not by themselves eliminate consent or disclosure obligations. Review real ad content and disabled regions. The provided code deliberately cannot request the publisher's live unit; review and verify the signed integration before making that separate release change.

Official references: [Test ads](https://developers.google.com/admob/ios/test-ads) · [Rewarded iOS](https://developers.google.com/admob/ios/rewarded) · [UMP / ad privacy](https://developers.google.com/admob/ios/privacy) · [Rewarded ad policy](https://support.google.com/admob/answer/7313578).
