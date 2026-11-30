# Hanzi Path – In-app purchases (App Store + RevenueCat)

The app side is finished (`mobile/src/purchases.js`, paywall, shop, restore). You do the account setup below once,
then send Claude **one value**: the RevenueCat public App Store SDK key (starts with `appl_`).

Order matters: **Step 1 can take a few days to approve – start it first.**

---

## 1. App Store Connect → Business (paid apps agreement)
1. https://appstoreconnect.apple.com → **Business**.
2. **Paid Apps** agreement → **View and Agree to Terms**.
3. Add a **bank account** for KinzhalLTD.
4. Complete **tax forms** (a non-US company usually fills **W-8BEN-E**; your accountant should confirm).
5. Wait until the agreement status shows **Active**. Products cannot be bought, even in testing, before this.

## 2. Register the app (skip if it already exists)
1. https://developer.apple.com/account/resources/identifiers → **+** → App IDs → App →
   Bundle ID **explicit** `space.kinzhal.hanzipath` → tick **Sign In with Apple** (and **In-App Purchase** is on by default) → Register.
2. App Store Connect → **Apps → + → New App**: Platform iOS · Name **Hanzi Path** (or *Hanzi Path – Learn Chinese* if taken) ·
   Primary language English (U.S.) · Bundle ID `space.kinzhal.hanzipath` · SKU `HANZIPATH001`.

## 3. Create the products
App Store Connect → your app → **Monetization**.

### 3a. Subscriptions (Monetization → Subscriptions)
Create a **subscription group**: reference name `Hanzi Path Pro`.
Group display name – English: **Hanzi Path Pro** · Arabic: **هانزي باث برو** · Chinese (Simplified): **汉字之路 PRO**.
This group is the **Chinese course** only. The Arabic course for Chinese speakers has its own group (3c).

| Reference name | Product ID | Duration | Price (Saudi Arabia) |
|---|---|---|---|
| Pro Monthly | `space.kinzhal.hanzipath.pro.monthly` | 1 month | USD 9.99 base (owner's target ≈ SAR 37.45; Apple shows its nearest Saudi price point, VAT included) |
| Pro Yearly | `space.kinzhal.hanzipath.pro.yearly` | 1 year | regular price SAR 421.20 (≈ USD 112.49 base) |
| Pro Yearly Offer | `space.kinzhal.hanzipath.pro.yearly.sale` | 1 year | standing offer SAR 337 (≈ USD 89.99 base), same subscription group; this is what the yearly button buys, shown as ~~421.20~~ 337 |

On **Pro Yearly → Subscription Prices → Introductory Offers → +**: all countries · type **Free** · duration **1 week**.
Set the Saudi price and let Apple fill the other countries automatically.

### 3c. Arabic course subscriptions (separate from the Chinese course)
Owner decision (Dec 2026): the Arabic course is sold separately, at the same prices, with no bundle. Buying one course never unlocks the other.
The Kinzhal Pass and team licences unlock both courses.

Create a **second subscription group**: reference name `Hanzi Path Arabic Pro`.
Group display name – Chinese (Simplified): **阿拉伯语课程 PRO** · English: **Arabic Course Pro** · Arabic: **مسار العربية برو**.

| Reference name | Product ID | Duration | Price |
|---|---|---|---|
| Arabic Pro Monthly | `space.kinzhal.hanzipath.ar.monthly` | 1 month | same as Pro Monthly (USD 9.99 base ≈ SAR 37.45) |
| Arabic Pro Yearly | `space.kinzhal.hanzipath.ar.yearly` | 1 year | same as Pro Yearly (regular SAR 421.20 ≈ USD 112.49) |
| Arabic Pro Yearly Offer | `space.kinzhal.hanzipath.ar.yearly.sale` | 1 year | same standing offer (SAR 337 ≈ USD 89.99); the Arabic yearly button buys this |

Localizations (each product → **Localization**):

| Product | Chinese (Simplified) name | Chinese description (≤ 55 characters) | English name |
|---|---|---|---|
| Arabic Pro Monthly | 阿拉伯语课程 PRO 月度 | 解锁全部阿拉伯语课程 A1–B1、文化和游戏，无广告 | Arabic Course Pro – Monthly |
| Arabic Pro Yearly | 阿拉伯语课程 PRO 年度 | 解锁全部阿拉伯语课程 A1–B1、文化和游戏，无广告 | Arabic Course Pro – Yearly |
| Arabic Pro Yearly Offer | 阿拉伯语课程 PRO 年度（优惠） | 年度首发优惠价，解锁全部阿拉伯语课程 | Arabic Course Pro – Yearly offer |

Use the same introductory offer (if any) as the Chinese yearly product. Two groups mean a learner can hold both subscriptions at once.
Prices for China and other countries are converted automatically from the base price; check the China mainland price and only sell there once the ICP filing number is entered.

### 3b. Lifetime and coins (Monetization → In-App Purchases)
| Type | Reference name | Product ID | Price (SAR) |
|---|---|---|---|
| Consumable | 600 Coins | `space.kinzhal.hanzipath.coins.600` | 9.99 |
| Consumable | 1,500 Coins | `space.kinzhal.hanzipath.coins.1500` | 19.99 |
| Consumable | 3,500 Coins | `space.kinzhal.hanzipath.coins.3500` | 39.99 |

The app always shows Apple's real localized price, so exact price points are never hard-coded.

### 3c. Localization for every product (display name ≤ 30, description ≤ 45 characters)
| Product | English name | English description | Arabic name | Arabic description |
|---|---|---|---|---|
| pro.monthly | Pro Monthly | All HSK 1–6, writing and coding, no ads | برو شهري | كل HSK والكتابة والبرمجة بلا إعلانات |
| pro.yearly | Pro Yearly | Best value: everything unlocked, no ads | برو سنوي | الأفضل قيمة: كل شيء مفتوح بلا إعلانات |
| coins.600 | 600 Coins | Coins for hints, themes and streak saves | ٦٠٠ عملة | عملات للتلميحات والسمات وحماية السلسلة |
| coins.1500 | 1,500 Coins | Coins for hints, themes and streak saves | ١٬٥٠٠ عملة | عملات للتلميحات والسمات وحماية السلسلة |
| coins.3500 | 3,500 Coins | Coins for hints, themes and streak saves | ٣٬٥٠٠ عملة | عملات للتلميحات والسمات وحماية السلسلة |

### 3d. Review information (each product)
- **Screenshot:** upload `docs/iap/paywall-review-en.png` (780 × 1688).
- **Review notes:** “Pro unlocks all HSK levels, unlimited writing practice, the advanced coding path, all sector vocabularies and removes ads. The paywall opens from Profile → Go Pro, from the shop (coin icon), and when a free limit is reached. Restore Purchases is on the paywall and in Profile. Sign-in is optional and not required to purchase.”

New products are submitted together with the first app version (App Store Connect adds them to the version page).

## 4. In-App Purchase key for RevenueCat
App Store Connect → **Users and Access → Integrations → In-App Purchase → Generate In-App Purchase Key** →
name `RevenueCat` → **Download the .p8 once** and note the **Key ID** and the **Issuer ID** shown on the page.
Give these to **RevenueCat only** (step 5). **Never send the .p8 to anyone else or commit it to GitHub.**

## 5. RevenueCat (https://app.revenuecat.com) – free up to US$2,500 monthly tracked revenue, then 1%
1. Sign up → **Create project** `Hanzi Path`.
2. **Apps & providers → + App Store**: App name `Hanzi Path iOS`, Bundle ID `space.kinzhal.hanzipath`,
   upload the **In-App Purchase key (.p8)** with its Key ID and Issuer ID → Save.
3. Copy the **App Store Server Notifications URL** RevenueCat shows → App Store Connect → your app →
   **App Information → App Store Server Notifications** → paste it for **Production** and **Sandbox** (Version 2).
4. **Product catalog → Products → + New**: add the 6 product IDs from step 3.
5. **Entitlements → + New**: identifier **`pro`** (Chinese course) → attach **pro.monthly, pro.yearly and pro.yearly.sale** (the yearly button buys pro.yearly.sale, so it must be attached; not the coins; there is no lifetime plan).
   **+ New** again: identifier **`pro_ar`** (Arabic course) → attach **ar.monthly, ar.yearly, ar.yearly.sale**.
   The **`kinzhal_pass`** entitlement unlocks both courses in the app (no need to attach the pass to `pro_ar`).
6. (Optional) **Offerings → default** (Chinese course: Monthly, Annual) and a second offering **`arabic`** (Arabic course: Monthly, Annual) – lets you change the paywalls later without an app update.
7. **API keys** → copy the **App Store public SDK key** (`appl_…`) → **send it to Claude**. It is public and safe to ship.

## 6. Packages (Claude adds these to the Expo project)
```bash
npx expo install react-native-purchases
```
RevenueCat needs a development or production build (EAS / TestFlight); it does not run in Expo Go.

## 7. Test before submitting (TestFlight = free sandbox purchases)
App Store Connect → Users and Access → **Sandbox → Test Accounts → +** (use an email that is not an Apple Account).
On the iPhone: Settings → App Store → **Sandbox Account** → sign in with it, then test:

- [ ] Paywall shows Apple prices in riyals (and in your test account's country currency)
- [ ] Yearly shows the 7-day free trial; a second test account that already used it shows no trial
- [ ] Buy Monthly → Pro unlocks, ads disappear
- [ ] Cancel the purchase sheet → nothing changes, no error
- [ ] Delete and reinstall → **Restore Purchases** brings Pro back
- [ ] Sign in with Apple on a second device → Pro appears there too
- [ ] Let a sandbox subscription expire (renewals are accelerated: a year lasts about an hour) → Pro switches off by itself
- [ ] Buy each coin pack → coins added, Pro unchanged
- [ ] Terms of Use and Privacy Policy links open from the paywall

## How it works (for reference)
- `mobile/src/purchases.js` configures RevenueCat, loads localized prices and trial eligibility, buys, restores,
  and links purchases to the Firebase account (`Purchases.logIn(uid)`).
- The web app receives `{type:'prices'}` and `{type:'pro', active}` messages. **Pro is set only from the verified
  `pro` entitlement** – it is excluded from cloud sync, so it cannot be copied or faked.
- Paywall meets App Review 3.1.2: plan name, length and price, auto-renew terms, trial terms, Restore,
  Terms of Use (Apple standard EULA) and Privacy Policy links (hosted at `https://kinzhal.space/hanzi-path/privacy/` and `/terms/` – repo KinzhalLTD/Kinzhal.space, Netlify).
