/** Catalog seed inputs only. Apple owns pricing; the app displays offering prices. */
export const hanziIosBundleId = "app.replit.hanzipath";
// Product IDs are already approved and must not change with the native bundle ID.
export const hanziProductPrefix = "space.kinzhal.hanzipath";

export const hanziReleaseCatalog = [
  { key: "pro_monthly", suffix: "pro.monthly", title: "Pro Monthly", type: "subscription", packageKey: "$rc_monthly" },
  { key: "pro_yearly", suffix: "pro.yearly", title: "Pro Yearly", type: "subscription", packageKey: "$rc_annual" },
  { key: "pro_yearly_sale", suffix: "pro.yearly.sale", title: "Pro Yearly Offer", type: "subscription", packageKey: "pro_yearly_sale" },
  { key: "coins_c1", suffix: "coins.600", title: "600 Coins", type: "consumable", packageKey: "coins_600" },
  { key: "coins_c2", suffix: "coins.1500", title: "1,500 Coins", type: "consumable", packageKey: "coins_1500" },
  { key: "coins_c3", suffix: "coins.3500", title: "3,500 Coins", type: "consumable", packageKey: "coins_3500" },
] as const;

export const hanziReleaseOffering = "hanzi_path_release";
