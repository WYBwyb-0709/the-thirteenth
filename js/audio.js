/* 8-bit 风格合成音效（WebAudio，无需外部音频素材） */
const SFX = (() => {
  let ac = null;
  let master = null;
  let noiseBuf = null;

  function init() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.9;
    master.connect(ac.destination);

    const len = Math.floor(ac.sampleRate * 0.5);
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  function tone({ freq = 440, dur = 0.15, type = 'square', vol = 0.08, slide = 0, delay = 0 }) {
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function noise({ dur = 0.15, vol = 0.12, delay = 0, type = 'highpass', cutoff = 800, q = 1 }) {
    if (!ac || !noiseBuf) return;
    const t0 = ac.currentTime + delay;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(cutoff, t0);
    filter.Q.value = q;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur);
  }

  return {
    init,
    ui() { tone({ freq: 880, dur: 0.05, type: 'square', vol: 0.045 }); },
    start() {
      tone({ freq: 392, dur: 0.09, vol: 0.07, delay: 0 });
      tone({ freq: 523, dur: 0.09, vol: 0.07, delay: 0.09 });
      tone({ freq: 784, dur: 0.16, vol: 0.08, delay: 0.18 });
    },
    fight() {
      tone({ freq: 330, dur: 0.18, type: 'sawtooth', vol: 0.08, delay: 0 });
      tone({ freq: 660, dur: 0.22, type: 'square', vol: 0.08, delay: 0.08 });
    },
    jump() { tone({ freq: 300, dur: 0.14, type: 'square', vol: 0.05, slide: 260 }); },
    land() { noise({ dur: 0.09, vol: 0.06, type: 'lowpass', cutoff: 500 }); },
    melee() { noise({ dur: 0.11, vol: 0.09, type: 'highpass', cutoff: 1600, q: 0.8 }); },
    shoot() {
      tone({ freq: 760, dur: 0.16, type: 'sawtooth', vol: 0.07, slide: -560 });
      noise({ dur: 0.08, vol: 0.05, type: 'highpass', cutoff: 2000 });
    },
    hit() {
      noise({ dur: 0.14, vol: 0.14, type: 'lowpass', cutoff: 2400 });
      tone({ freq: 130, dur: 0.1, type: 'square', vol: 0.06, slide: -60 });
    },
    block() {
      tone({ freq: 1180, dur: 0.08, type: 'triangle', vol: 0.09 });
      noise({ dur: 0.06, vol: 0.05, type: 'highpass', cutoff: 2600 });
    },
    guardBreak() {
      noise({ dur: 0.28, vol: 0.16, type: 'lowpass', cutoff: 3200 });
      tone({ freq: 420, dur: 0.24, type: 'sawtooth', vol: 0.08, slide: -330 });
    },
    parry() {
      tone({ freq: 1480, dur: 0.07, type: 'triangle', vol: 0.1 });
      tone({ freq: 2200, dur: 0.1, type: 'square', vol: 0.05, delay: 0.05 });
      noise({ dur: 0.1, vol: 0.07, type: 'highpass', cutoff: 3000 });
    },
    super() {
      tone({ freq: 220, dur: 0.28, type: 'sawtooth', vol: 0.09, slide: 620 });
      tone({ freq: 660, dur: 0.2, type: 'square', vol: 0.06, delay: 0.22 });
      noise({ dur: 0.18, vol: 0.06, type: 'highpass', cutoff: 1800, delay: 0.2 });
    },
    superShot() {
      tone({ freq: 180, dur: 0.24, type: 'sawtooth', vol: 0.1, slide: -120 });
      noise({ dur: 0.22, vol: 0.12, type: 'lowpass', cutoff: 1400 });
    },
    ko() {
      tone({ freq: 190, dur: 0.5, type: 'sawtooth', vol: 0.12, slide: -130 });
      noise({ dur: 0.4, vol: 0.14, type: 'lowpass', cutoff: 1200 });
    },
    round() { tone({ freq: 523, dur: 0.12, type: 'square', vol: 0.06 }); },
    /* 地图特殊玩法音效 */
    zap() {
      tone({ freq: 1500, dur: 0.18, type: 'sawtooth', vol: 0.07, slide: -960 });
      noise({ dur: 0.14, vol: 0.08, type: 'highpass', cutoff: 2400 });
    },
    steam() {
      noise({ dur: 0.34, vol: 0.11, type: 'lowpass', cutoff: 900 });
      noise({ dur: 0.2, vol: 0.05, type: 'highpass', cutoff: 1800, delay: 0.07 });
    },
    erupt() {
      tone({ freq: 120, dur: 0.36, type: 'sawtooth', vol: 0.1, slide: -50 });
      noise({ dur: 0.3, vol: 0.13, type: 'lowpass', cutoff: 700 });
    },
    wind() {
      noise({ dur: 0.6, vol: 0.08, type: 'bandpass', cutoff: 620, q: 0.7 });
    },
    bellWarn() {
      tone({ freq: 660, dur: 0.1, type: 'triangle', vol: 0.06 });
    },
    bell() {
      tone({ freq: 196, dur: 0.55, type: 'triangle', vol: 0.13 });
      tone({ freq: 392, dur: 0.45, type: 'triangle', vol: 0.08, delay: 0.05 });
      tone({ freq: 784, dur: 0.32, type: 'triangle', vol: 0.05, delay: 0.1 });
    },
    ghost() {
      tone({ freq: 320, dur: 0.45, type: 'sine', vol: 0.05, slide: 130 });
      noise({ dur: 0.4, vol: 0.03, type: 'lowpass', cutoff: 900 });
    },
    warp() {
      tone({ freq: 620, dur: 0.2, type: 'square', vol: 0.06, slide: 880 });
      tone({ freq: 1240, dur: 0.16, type: 'triangle', vol: 0.05, delay: 0.12 });
    },
    win() {
      tone({ freq: 523, dur: 0.1, vol: 0.07, delay: 0 });
      tone({ freq: 659, dur: 0.1, vol: 0.07, delay: 0.1 });
      tone({ freq: 784, dur: 0.1, vol: 0.07, delay: 0.2 });
      tone({ freq: 1047, dur: 0.24, vol: 0.08, delay: 0.3 });
    },
  };
})();
