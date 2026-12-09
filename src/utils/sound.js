/**
 * Синтезатор звуковых эффектов на Web Audio API.
 * Работает автономно без внешних mp3-файлов и уважает переключатель звука.
 */

const STORAGE_KEY = 'secret_dossier_sound_muted';

let audioCtx = null;
let isMuted = false;

try {
  isMuted = localStorage.getItem(STORAGE_KEY) === 'true';
} catch {
  isMuted = false;
}

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function getSoundMuted() {
  return isMuted;
}

export function setSoundMuted(muted) {
  isMuted = Boolean(muted);
  try {
    localStorage.setItem(STORAGE_KEY, String(isMuted));
  } catch {
    // ignore
  }
}

function playTone(freq, duration, { type = 'sine', volume = 0.08, delay = 0, slideTo = null } = {}) {
  if (isMuted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(620, 0.045, { type: 'triangle', volume: 0.05, slideTo: 420 });
}

export function playSwipe() {
  if (isMuted) return;
  const ctx = getContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * 0.14);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.07, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

export function playStamp() {
  playTone(135, 0.11, { type: 'sine', volume: 0.14, slideTo: 58 });
  playTone(950, 0.035, { type: 'square', volume: 0.03, delay: 0.02 });
}

export function playCorrect() {
  playTone(523.25, 0.14, { type: 'triangle', volume: 0.08, delay: 0 });
  playTone(659.25, 0.14, { type: 'triangle', volume: 0.08, delay: 0.07 });
  playTone(783.99, 0.22, { type: 'triangle', volume: 0.09, delay: 0.14 });
}

export function playWrong() {
  playTone(230, 0.14, { type: 'sawtooth', volume: 0.045, delay: 0, slideTo: 195 });
  playTone(185, 0.22, { type: 'sawtooth', volume: 0.045, delay: 0.13, slideTo: 145 });
}

export function playHeartLost() {
  playTone(420, 0.12, { type: 'square', volume: 0.05, delay: 0, slideTo: 240 });
  playTone(240, 0.18, { type: 'square', volume: 0.05, delay: 0.11, slideTo: 130 });
}

export function playTrapAlert() {
  playTone(740, 0.1, { type: 'sine', volume: 0.08, delay: 0 });
  playTone(987.77, 0.18, { type: 'sine', volume: 0.08, delay: 0.1 });
}

export function playReveal() {
  playTone(440, 0.18, { type: 'sine', volume: 0.07, delay: 0 });
  playTone(554.37, 0.18, { type: 'sine', volume: 0.07, delay: 0.06 });
  playTone(659.25, 0.26, { type: 'sine', volume: 0.08, delay: 0.12 });
  playTone(880, 0.34, { type: 'triangle', volume: 0.07, delay: 0.18 });
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.24, { type: 'triangle', volume: 0.08, delay: idx * 0.085 });
  });
}

/**
 * Проигрывает встроенную демо-мелодию для аудио-раунда, если ещё не загружено своё ГС.
 * Возвращает функцию stop() для остановки и очистки таймеров.
 */
export function playDemoAudioRound(preset = 'melody', onProgress, onEnded) {
  const ctx = getContext();
  const durationMs = 3800;
  const startTime = Date.now();
  let stopped = false;
  const nodes = [];

  const melodies = {
    melody: [
      { f: 392.0, d: 0.28, t: 0.0 },
      { f: 440.0, d: 0.25, t: 0.35 },
      { f: 493.88, d: 0.32, t: 0.68 },
      { f: 587.33, d: 0.45, t: 1.08 },
      { f: 523.25, d: 0.28, t: 1.65 },
      { f: 493.88, d: 0.28, t: 2.0 },
      { f: 440.0, d: 0.35, t: 2.38 },
      { f: 392.0, d: 0.55, t: 2.85 },
    ],
    morse: [
      { f: 680, d: 0.12, t: 0.05 },
      { f: 680, d: 0.12, t: 0.24 },
      { f: 680, d: 0.32, t: 0.44 },
      { f: 880, d: 0.12, t: 1.0 },
      { f: 880, d: 0.32, t: 1.2 },
      { f: 680, d: 0.12, t: 1.85 },
      { f: 784, d: 0.42, t: 2.15 },
      { f: 987, d: 0.5, t: 2.75 },
    ],
    retro: [
      { f: 330, d: 0.18, t: 0.0 },
      { f: 392, d: 0.18, t: 0.22 },
      { f: 523, d: 0.24, t: 0.44 },
      { f: 494, d: 0.2, t: 0.78 },
      { f: 392, d: 0.2, t: 1.04 },
      { f: 440, d: 0.42, t: 1.32 },
      { f: 523, d: 0.22, t: 1.92 },
      { f: 659, d: 0.55, t: 2.25 },
    ],
  };

  if (ctx && !isMuted) {
    const pattern = melodies[preset] || melodies.melody;
    const base = ctx.currentTime + 0.04;
    pattern.forEach((step) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = preset === 'retro' ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(step.f, base + step.t);
      gain.gain.setValueAtTime(0.0001, base + step.t);
      gain.gain.linearRampToValueAtTime(preset === 'retro' ? 0.045 : 0.085, base + step.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, base + step.t + step.d);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(base + step.t);
      osc.stop(base + step.t + step.d + 0.03);
      nodes.push(osc);
    });
  }

  const intervalId = window.setInterval(() => {
    if (stopped) return;
    const elapsed = Date.now() - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    onProgress?.(progress);
    if (progress >= 1) {
      window.clearInterval(intervalId);
      stopped = true;
      onEnded?.();
    }
  }, 75);

  return () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(intervalId);
    nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        // already stopped
      }
    });
  };
}
