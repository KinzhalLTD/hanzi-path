// Recover Web Audio cleanly after iOS WKWebView backgrounding or audio-session
// interruptions. iOS WebKit uses a non-standard 'interrupted' AudioContext state
// that `state === 'suspended'` checks miss, and `musUnlock()` exits early once
// `MUS.unlocked` is already true.
(function hpInstallAudioRecovery() {
  const boundContexts = new WeakSet();
  let hpAppBackgrounded = false;
  let hpRecoveryTimers = [];

  function clearRecoveryTimers() {
    while (hpRecoveryTimers.length) clearTimeout(hpRecoveryTimers.pop());
  }

  function hpPauseMusicTimer() {
    if (MUS.timer) {
      clearInterval(MUS.timer);
      MUS.timer = null;
    }
  }

  const prevMusTick = musTick;
  musTick = function hpMusTick() {
    if (!AC || AC.state !== 'running' || hpAppBackgrounded || document.hidden) return;
    return prevMusTick();
  };

  function hpSyncMusicClock() {
    if (!AC || AC.state !== 'running') return;
    if (MUS.cur && MUS.ready && MUS.node && musVol() > 0) {
      const nextEv = MUS.ev && MUS.ev[MUS.ei];
      const nextOffset = nextEv ? nextEv.t : 0;
      const nextTime = MUS.t0 + (MUS.base + nextOffset) * MUS.spb;
      // If the scheduler fell behind while suspended/interrupted, re-anchor t0
      // so playback resumes cleanly instead of stalling or bursting past notes.
      if (!Number.isFinite(nextTime) || nextTime < AC.currentTime - 0.5) {
        MUS.t0 = AC.currentTime + 0.08 - (MUS.base + nextOffset) * MUS.spb;
      }
      if (!MUS.timer) MUS.timer = setInterval(musTick, 50);
      try { musTick(); } catch {}
    } else if (MUS.unlocked && musVol() > 0 && !MUS.node && !hpAppBackgrounded && !document.hidden) {
      const k = MUS.want || trackFor(route);
      MUS.key = null;
      try { musPlay(k); } catch {}
    }
    if (MUS.unlocked && AMB.kind && AMB.kind !== 'none' && AMB.nodes.length === 0 && !hpAppBackgrounded && !document.hidden) {
      try { ambStart(AMB.kind); } catch {}
    }
  }

  function hpBindAudioContext(c) {
    if (!c || boundContexts.has(c)) return c;
    boundContexts.add(c);
    const onStateChange = () => {
      if (c !== AC) return;
      if (c.state === 'running') {
        clearRecoveryTimers();
        hpSyncMusicClock();
      } else if (!hpAppBackgrounded && !document.hidden && MUS.unlocked && c.state !== 'closed') {
        hpScheduleAudioRecovery();
      }
    };
    try {
      if (typeof c.addEventListener === 'function') c.addEventListener('statechange', onStateChange);
      else c.onstatechange = onStateChange;
    } catch {}
    return c;
  }

  function hpResumeAudio(force = false) {
    const c = AC;
    if (!c || c.state === 'closed') return;
    hpBindAudioContext(c);
    if (!force && (hpAppBackgrounded || document.hidden)) return;
    if (c.state === 'running') {
      clearRecoveryTimers();
      hpSyncMusicClock();
      return;
    }
    try {
      const result = c.resume();
      if (result && typeof result.then === 'function') {
        result.then(() => {
          if (c === AC && c.state === 'running') {
            clearRecoveryTimers();
            hpSyncMusicClock();
          }
        }, () => {});
      }
    } catch {}
  }

  function hpScheduleAudioRecovery() {
    clearRecoveryTimers();
    if (hpAppBackgrounded || document.hidden || !MUS.unlocked) return;
    for (const delay of [0, 150, 500, 1200]) {
      const timer = setTimeout(() => {
        if (hpAppBackgrounded || document.hidden || !MUS.unlocked) return;
        if (!AC || AC.state === 'running') {
          hpSyncMusicClock();
          clearRecoveryTimers();
          return;
        }
        hpResumeAudio(false);
      }, delay);
      hpRecoveryTimers.push(timer);
    }
  }

  const prevAc = ac;
  ac = function hpAc() {
    return hpBindAudioContext(prevAc());
  };

  const prevMusInit = musInit;
  musInit = function hpMusInit() {
    return hpBindAudioContext(prevMusInit());
  };

  const prevMusUnlock = musUnlock;
  musUnlock = function hpMusUnlock() {
    if (!MUS.unlocked) {
      prevMusUnlock();
    }
    hpResumeAudio(true);
  };

  const prevMusPlay = musPlay;
  musPlay = function hpMusPlay(key, opt) {
    const out = prevMusPlay(key, opt);
    if (MUS.unlocked && musVol() > 0) hpResumeAudio(true);
    return out;
  };

  const prevMusSetVol = musSetVol;
  musSetVol = function hpMusSetVol(v) {
    const out = prevMusSetVol(v);
    if (+v > 0 && MUS.unlocked) hpResumeAudio(true);
    return out;
  };

  const prevAmbStart = ambStart;
  ambStart = function hpAmbStart(kind) {
    const out = prevAmbStart(kind);
    if (kind && kind !== 'none' && MUS.unlocked) hpResumeAudio(true);
    return out;
  };

  const prevFx = fx;
  fx = function hpFx(inst, midi, vel, dur, delay) {
    if (S.sound && AC && AC.state !== 'running') hpResumeAudio(true);
    return prevFx(inst, midi, vel, dur, delay);
  };

  const prevTone = tone;
  tone = function hpTone(freq, dur, type, vol, delay) {
    if (S.sound && AC && AC.state !== 'running') hpResumeAudio(true);
    return prevTone(freq, dur, type, vol, delay);
  };

  const onUserGesture = () => {
    if (MUS.unlocked && AC && AC.state !== 'running') hpResumeAudio(true);
  };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => {
    document.addEventListener(ev, onUserGesture, { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearRecoveryTimers();
      hpPauseMusicTimer();
      return;
    }
    hpAppBackgrounded = false;
    hpScheduleAudioRecovery();
  });
  window.addEventListener('pageshow', () => {
    hpAppBackgrounded = false;
    hpScheduleAudioRecovery();
  });
  window.addEventListener('focus', () => {
    if (!document.hidden) {
      hpAppBackgrounded = false;
      hpScheduleAudioRecovery();
    }
  });

  const prevFromNative = window.__fromNative;
  window.__fromNative = message => {
    try {
      const parsed = typeof message === 'string' ? JSON.parse(message) : message;
      if (parsed && parsed.type === 'hp:app-state') {
        if (parsed.state === 'background' || parsed.state === 'inactive') {
          hpAppBackgrounded = true;
          clearRecoveryTimers();
          hpPauseMusicTimer();
          if (AC && AC.state === 'running') {
            try { AC.suspend(); } catch {}
          }
        } else if (parsed.state === 'active') {
          hpAppBackgrounded = false;
          hpScheduleAudioRecovery();
        }
        return;
      }
    } catch {}
    return prevFromNative && prevFromNative(message);
  };

  // Expose hooks for automated lifecycle verification.
  window.__hpAudioRecovery = {
    resume: hpResumeAudio,
    syncClock: hpSyncMusicClock,
    scheduleRecovery: hpScheduleAudioRecovery,
  };
})();
