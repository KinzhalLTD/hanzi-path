// External links the offline lesson bundle may open. Exact matches only, so a
// changed page cannot send people elsewhere. The support address alone may
// carry a prefilled subject/body (the optional device report), never another
// recipient, CC/BCC or extra parameters.
export const externalLinks: ReadonlySet<string> = new Set([
  'https://wa.me/966547245934',
  'mailto:it@kinbss.org',
  'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
  'https://apps.apple.com/account/subscriptions',
  'https://kinzhal.space/apps/',
  'https://kinzhal.space/hanzi-path/',
  'https://kinzhal.space/hanzi-path/privacy/',
  'https://kinzhal.space/hanzi-path/terms/',
  'https://kinzhal.space/hanzi-path/support/',
]);
const supportMail = /^mailto:it@kinbss\.org\?subject=[A-Za-z0-9%._~!*'()-]{1,300}(?:&body=[A-Za-z0-9%._~!*'()-]{1,3500})?$/;

export function isAllowedLink(url: unknown): url is string {
  return typeof url === 'string' && (externalLinks.has(url) || (url.length <= 4000 && supportMail.test(url)));
}
