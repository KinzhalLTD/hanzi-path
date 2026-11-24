import type { Appearance, Language } from './hanzi-ui';

export type AccountSheetProps = { lang: Language; theme: Appearance; close: () => void };
// This flow is built for a signed iOS app. Other previews remain in guest mode.
export default function AccountSheet(_props: AccountSheetProps) { return null; }
