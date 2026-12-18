/**
 * 純音效引擎（無語音）
 * 採用 Web Audio API 合成溫暖喜慶的五聲音階春節音效，完全離線運作
 */
window.LNY_AUDIO = (() => {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, type = "triangle", gainPeak = 0.22, freqEnd = null) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(startOffset, duration, gainPeak = 0.12, filterFreq = 1800) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const bufferSize = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // 輕快木魚/按鈕點擊聲
  function playTap() {
    tone(520, 0, 0.075, "sine", 0.16, 680);
  }

  // 選取卡片聲
  function playSelect() {
    tone(587.33, 0, 0.09, "triangle", 0.16, 783.99);
  }

  // 記憶翻牌唰聲
  function playFlip() {
    tone(360, 0, 0.07, "sine", 0.12, 620);
    noiseBurst(0, 0.055, 0.06, 2600);
  }

  // 答對喜慶五聲和弦叮咚
  function playCorrect() {
    tone(523.25, 0.0, 0.18, "triangle", 0.22); // C5
    tone(659.25, 0.08, 0.2, "triangle", 0.22); // E5
    tone(783.99, 0.16, 0.26, "triangle", 0.24); // G5
    tone(1046.5, 0.24, 0.36, "sine", 0.2); // C6
  }

  // 幼幼班點中紅色道具：俏皮鞭炮波波＋年獸彈跳音效
  function playNianRedHit() {
    // 小鞭炮清脆劈啪
    noiseBurst(0.0, 0.06, 0.14, 2400);
    noiseBurst(0.06, 0.055, 0.12, 3000);
    // 可愛彈跳音 + 叮咚
    tone(440, 0.04, 0.14, "sine", 0.18, 760);
    tone(659.25, 0.14, 0.2, "triangle", 0.2);
    tone(880, 0.22, 0.28, "triangle", 0.22);
  }

  // 答錯柔和木頭提示音（絕不尖銳嚇人）
  function playGentleWrong() {
    tone(310, 0, 0.13, "sine", 0.15, 245);
    tone(245, 0.1, 0.15, "sine", 0.13, 210);
  }

  // 過關喜慶鑼鼓＋春節五聲歡呼＋煙火音效
  function playWin() {
    // 暖鼓咚咚
    tone(160, 0.0, 0.22, "sine", 0.28, 82);
    tone(180, 0.2, 0.24, "sine", 0.28, 92);
    // 五聲音階慶典旋律 (C5 D5 E5 G5 A5 C6)
    const melody = [
      [523.25, 0.08, 0.18],
      [587.33, 0.2, 0.18],
      [659.25, 0.32, 0.18],
      [783.99, 0.44, 0.22],
      [880.0, 0.58, 0.22],
      [1046.5, 0.72, 0.55],
    ];
    melody.forEach(([f, t, d]) => {
      tone(f, t, d, "triangle", 0.22);
      tone(f * 2, t, d * 0.7, "sine", 0.07);
    });
    // 煙火綻放輕響
    noiseBurst(0.5, 0.22, 0.1, 1600);
    noiseBurst(0.82, 0.28, 0.12, 2200);
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    if (!muted) playTap();
    return muted;
  }

  return {
    playTap,
    playSelect,
    playFlip,
    playCorrect,
    playNianRedHit,
    playGentleWrong,
    playWin,
    isMuted,
    toggleMute,
  };
})();
