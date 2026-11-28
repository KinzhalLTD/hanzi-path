import chineseCopy from '../localization/zh-common.json';
// Only expose reviewed identifiers, never raw OAuth errors, URLs or tokens.
export function accountError(error: unknown, arabic: boolean, chinese = false): { message: string; reference: string } | undefined {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : null;
  const t = (en: string, ar: string) => arabic ? ar : chinese ? chineseCopy[en as keyof typeof chineseCopy] ?? en : en;
  if (code === 'cancelled' || code === 'ERR_REQUEST_CANCELED') return;
  if (code === 'auth/network-request-failed' || code === 'ERR_NETWORK_REQUEST_FAILED') return {
    reference: 'NETWORK',
    message: t('Check your connection and try again. You can keep studying offline.', 'تحقق من الاتصال وحاول مجددًا. يمكنك مواصلة الدراسة دون اتصال.'),
  };
  if (code === 'auth/account-exists-with-different-credential' || code === 'auth/credential-already-in-use') return {
    reference: 'ORIGINAL_PROVIDER',
    message: t('Use the sign-in method you originally used for this account.', 'استخدم طريقة تسجيل الدخول الأصلية لهذا الحساب.'),
  };
  if (code === 'auth/user-mismatch') return {
    reference: 'SAME_ACCOUNT',
    message: t('Confirm with the same account you signed in with.', 'أكّد العملية باستخدام الحساب نفسه الذي سجلت الدخول به.'),
  };
  if (['auth/operation-not-allowed','auth/configuration-not-found','auth/invalid-api-key','auth/app-not-authorized','auth/unauthorized-domain','oauth-configuration'].includes(String(code))) return {
    reference: 'AUTH_CONFIGURATION',
    message: t('Sign-in configuration was rejected. Contact support with this reference. You can continue as a guest.', 'رُفضت إعدادات تسجيل الدخول. تواصل مع الدعم وأرسل الرمز الموضّح. يمكنك المتابعة كضيف.'),
  };
  if (code === 'auth/invalid-credential' || code === 'auth/invalid-oauth-response' || code === 'auth/missing-or-invalid-nonce') return {
    reference: 'PROVIDER_CREDENTIAL',
    message: t('The sign-in credential was not accepted. Retry once; if this continues, contact support with this reference.', 'لم تُقبل بيانات التحقق من موفّر الدخول. حاول مرة أخرى؛ وإذا استمرت المشكلة، تواصل مع الدعم وأرسل الرمز الموضّح.'),
  };
  if (code === 'auth/too-many-requests') return {
    reference: 'TRY_LATER',
    message: t('Too many sign-in attempts. Please wait before trying again.', 'محاولات تسجيل الدخول كثيرة. يُرجى الانتظار قبل المحاولة مجددًا.'),
  };
  if (code === 'auth/user-disabled') return {
    reference: 'ACCOUNT_DISABLED',
    message: t('This account is disabled. Contact support or continue as a guest.', 'هذا الحساب معطّل. تواصل مع الدعم أو تابع كضيف.'),
  };
  if (code === 'unavailable') return {
    reference: 'SIGNED_IOS_REQUIRED',
    message: t('Sign-in needs an enabled, signed iOS build. It is unavailable in Expo Go and the browser preview.', 'يتطلب تسجيل الدخول نسخة iOS موقّعة ومفعّلًا فيها تسجيل الدخول. لا يتوفر في Expo Go أو معاينة المتصفح.'),
  };
  if (code === 'apple-revoke') return {
    reference: 'APPLE_REVOCATION',
    message: t('Apple access could not be revoked. Account deletion was stopped. Retry or contact support.', 'تعذّر إلغاء وصول Apple، لذلك أُوقف حذف الحساب. حاول مجددًا أو تواصل مع الدعم.'),
  };
  if (code === 'cloud-cleanup') return {
    reference: 'CLOUD_DELETION',
    message: t('Cloud data or team membership could not be removed, so account deletion stopped. Check your connection and retry, or contact support. Your account has not been deleted.',
      'تعذّر حذف البيانات السحابية أو عضوية الفريق، لذلك أُوقف حذف الحساب. تحقّق من الاتصال وحاول مجددًا أو تواصل مع الدعم. لم يُحذف حسابك.'),
  };
  if (code === 'unsupported') return {
    reference: 'ACCOUNT_PROVIDER',
    message: t('Contact support if you cannot reauthenticate this account.', 'تواصل مع الدعم إذا تعذّرت إعادة التحقق من هذا الحساب.'),
  };
  return {
    reference: 'ACCOUNT_REQUEST',
    message: t('The account request could not be completed. Try again or contact support. Your local study progress is unchanged.', 'تعذّر إكمال طلب الحساب. حاول مجددًا أو تواصل مع الدعم. لم يتغير تقدمك الدراسي المحفوظ محليًا.'),
  };
}
