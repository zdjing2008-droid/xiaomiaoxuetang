/* =========================================================
   小苗学堂 · 轻量音效合成（零素材，WebAudio，离线可用）
   提供 window.SFX.play('ding'|'whoosh'|'clap'|'laugh') / unlock()
   说明：音效在用户手势（开启朗读/点击播放）后首次调用会自动解锁 AudioContext。
   ========================================================= */
(function () {
  let ctx = null;
  function getCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }
  function unlock() {
    const c = getCtx();
    if (c && c.state === 'suspended') { try { c.resume(); } catch (e) {} }
  }

  // 单音（可滑音）
  function tone(c, opt) {
    const t0 = c.currentTime + (opt.delay || 0);
    const dur = opt.dur || 0.2;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(opt.f0, t0);
    if (opt.f1) o.frequency.exponentialRampToValueAtTime(opt.f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(opt.vol || 0.25, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  // 噪声脉冲（可带滤波扫频）
  function noise(c, delay, dur, vol, filterType, f0, f1) {
    const t0 = c.currentTime + delay;
    const len = Math.ceil(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = filterType || 'bandpass';
    f.frequency.setValueAtTime(f0 || 1000, t0);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }

  function playDing(c) {                 // 叮：清脆双音
    tone(c, { f0: 880, f1: 1320, dur: 0.28, vol: 0.28 });
    tone(c, { f0: 1320, f1: 1760, dur: 0.42, vol: 0.15, delay: 0.10 });
  }
  function playWhoosh(c) {               // 咻：带通扫频噪声
    noise(c, 0, 0.45, 0.22, 'bandpass', 300, 3200);
  }
  function playClap(c) {                 // 鼓掌：三连拍
    for (let k = 0; k < 3; k++) noise(c, k * 0.13, 0.09, 0.3, 'highpass', 1200, 0);
  }
  function playLaugh(c) {                // 哈哈：下行短音组
    for (let k = 0; k < 4; k++) {
      tone(c, { type: 'triangle', f0: 620 - k * 40, f1: 500 - k * 30, dur: 0.12, vol: 0.14, delay: k * 0.14 });
    }
  }
  const LIB = { ding: playDing, whoosh: playWhoosh, clap: playClap, laugh: playLaugh };

  function play(name) {
    const c = getCtx(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
    const fn = LIB[name]; if (!fn) return;
    try { fn(c); } catch (e) {}
  }

  window.SFX = { play: play, unlock: unlock, names: Object.keys(LIB) };
})();
