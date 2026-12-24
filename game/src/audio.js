// Tiny WebAudio bleeps and a soft music-box loop. No audio files, no network.
let ctx = null;
let musicOn = false;
let musicTimer = null;
const NOTES = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440];

function ensureCtx() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function beep(freq = 660, dur = 0.12, type = 'sine', gain = 0.06) {
  const c = ensureCtx();
  if (!c) return;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  osc.connect(g).connect(c.destination);
  osc.start(); osc.stop(c.currentTime + dur);
}

export const sfxPickup = () => { beep(880, 0.1); setTimeout(() => beep(1318, 0.14), 70); };
export const sfxQuest = () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.22, 'triangle', 0.07), i * 110)); };
export const sfxMount = () => beep(392, 0.16, 'triangle', 0.07);
export const sfxTalk = () => beep(740, 0.08, 'sine', 0.045);

export function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) {
    let i = 0;
    const play = () => { beep(NOTES[i % NOTES.length], 0.55, 'triangle', 0.028); i++; };
    play();
    musicTimer = setInterval(play, 620);
  } else if (musicTimer) {
    clearInterval(musicTimer); musicTimer = null;
  }
  return musicOn;
}
export const isMusicOn = () => musicOn;

export const sfxSplash = () => beep(330, 0.2, 'sine', 0.04);
export const sfxBell = () => { beep(1046, 0.5, 'triangle', 0.08); setTimeout(() => beep(784, 0.6, 'triangle', 0.07), 240); };
