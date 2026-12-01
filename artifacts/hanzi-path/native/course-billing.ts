import type { CustomerInfo } from 'react-native-purchases';

export type ProCourse = 'zh' | 'ar';
export type ArabicRollout = { enabled: boolean; contentReviewed: boolean; legacyPurchaseCutoff: string | null };
// Owner-approved prices, not display strings. Apple supplies all checkout prices.
export const ARABIC_TERMS = {
  monthly: { product: 'space.kinzhal.hanzipath.ar.monthly', period: 'P1M', halalas: 3745 },
  yearly: { product: 'space.kinzhal.hanzipath.ar.yearly', period: 'P1Y', halalas: 33705 },
} as const;
// Source-only staging boundary. Enable only after provider setup, content review
// and a verified purchase-cohort cutover. No date is inferred from a device save.
export const ARABIC_ROLLOUT: Readonly<ArabicRollout> = Object.freeze({
  enabled: false, contentReviewed: false, legacyPurchaseCutoff: null,
});
export function arabicSeparationReady(policy: Readonly<ArabicRollout> = ARABIC_ROLLOUT) {
  return policy.enabled && policy.contentReviewed && typeof policy.legacyPurchaseCutoff === 'string'
    && /^\d{4}-\d{2}-\d{2}T/.test(policy.legacyPurchaseCutoff)
    && Number.isFinite(Date.parse(policy.legacyPurchaseCutoff));
}
export function courseEntitlements(info: CustomerInfo, policy: Readonly<ArabicRollout> = ARABIC_ROLLOUT) {
  const pro = info.entitlements.active.pro, ar = info.entitlements.active.pro_ar;
  // Keep the existing verified-store rule. Test Store/demo receipts cannot
  // unlock either course, including through grandfathered Chinese access.
  const verified = (entry: typeof pro | undefined) => entry?.isActive === true && !!entry.store
    && entry.store !== 'TEST_STORE' && entry.store !== 'UNKNOWN_STORE';
  const chinese = verified(pro), directArabic = verified(ar);
  const separated = arabicSeparationReady(policy);
  const original = pro?.originalPurchaseDate ? Date.parse(pro.originalPurchaseDate) : NaN;
  const legacy = chinese && (!separated || (Number.isFinite(original)
    && original <= Date.parse(policy.legacyPurchaseCutoff ?? '')));
  return { chinese, arabic: directArabic || legacy, separated,
    source: directArabic ? 'arabic-pro' : legacy ? separated ? 'legacy-chinese' : 'shared-transition' : 'none' } as const;
}
