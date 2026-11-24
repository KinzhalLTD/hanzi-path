// Optional reward after a won mini-game. The base payout already happened.
function hpMountRewardedOffer(m, bonus, won) {
  if (!RN || window.__hanziRewardedAvailable !== true || !won || !Number.isInteger(bonus) || bonus < 1 || bonus > 60) return;
  const back = $('#bk',m);
  if (!back) return;
  const stateAtCompletion = S;
  let watching = false;
  let awarded = false;
  const offer = document.createElement('button');
  offer.id = 'hp-watch-bonus';
  offer.className = 'btn ghost block';
  offer.type = 'button';
  offer.textContent = hpText(`Watch ad for +${fmt(bonus)} coins`, `شاهد إعلانًا مقابل ${fmt(bonus)} عملة إضافية`);
  const status = document.createElement('p');
  status.className = 'sub hp-bonus-status';
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.hidden = true;
  back.after(offer,status);
  offer.onclick = async () => {
    if (watching || awarded) return;
    watching = offer.disabled = true;
    status.hidden = false;
    status.textContent = hpText('Opening ad…', 'جارٍ فتح الإعلان…');
    const replay = $('#again',m);
    try {
      const prepared = await adWrap(native('prepareRewardedBonus',{}));
      if (!offer.isConnected || S !== stateAtCompletion) return;
      if (prepared?.result !== 'ready') {
        status.textContent = hpText('No ad available. You kept your normal reward.', 'لا يوجد إعلان متاح. احتفظت بمكافأتك العادية.');
        return;
      }
      // A player can leave during loading; once presentation starts, let the system close it.
      back.disabled = true;
      if (replay) replay.disabled = true;
      const response = await adWrap(native('rewardedBonus',{}));
      if (response?.result === 'earned') {
        awarded = true;
        offer.remove();
        // An explicit local-data reset must not be reversed by a late callback.
        if (S !== stateAtCompletion) return;
        S.coins += bonus;
        save();
        updateTop();
        SFX.coin();
        status.textContent = hpText(`+${fmt(bonus)} bonus coins added`, `أُضيفت ${fmt(bonus)} عملة إضافية`);
        toast(status.textContent);
      } else if (response?.result === 'dismissed') {
        status.textContent = hpText('No bonus this time. You kept your normal reward.', 'لم تحصل على المكافأة الإضافية، واحتفظت بمكافأتك العادية.');
      } else {
        status.textContent = hpText('No ad available. You kept your normal reward.', 'لا يوجد إعلان متاح. احتفظت بمكافأتك العادية.');
      }
    } catch {
      status.textContent = hpText('No ad available. You kept your normal reward.', 'لا يوجد إعلان متاح. احتفظت بمكافأتك العادية.');
    } finally {
      watching = false;
      back.disabled = false;
      if (replay) replay.disabled = false;
      if (!awarded) offer.disabled = false;
    }
  };
}

const hpProfileWithAccount = SCREENS.me;
SCREENS.me = (m,a) => {
  hpProfileWithAccount(m,a);
  if (!RN || window.__hanziRewardedAvailable !== true) return;
  const privacy = document.createElement('button');
  privacy.id = 'hp-ad-privacy';
  privacy.type = 'button';
  privacy.className = 'btn ghost block';
  privacy.textContent = hpText('Ad privacy choices','خيارات خصوصية الإعلانات');
  $('#pv',m).after(privacy);
  privacy.onclick = async () => {
    privacy.disabled = true;
    try {
      const result = await native('adPrivacy',{});
      if (result?.result === 'not-required') toast(hpText('No ad privacy form is available for this device right now.', 'لا يوجد نموذج لخصوصية الإعلانات لهذا الجهاز حاليًا.'));
      else if (result?.result !== 'opened') toast(hpText('Ad privacy settings are unavailable. Try again later.', 'إعدادات خصوصية الإعلانات غير متاحة. حاول مجددًا لاحقًا.'));
    } finally {
      privacy.disabled = false;
    }
  };
};
