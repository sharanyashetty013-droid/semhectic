import type { WorldId } from './types';

let audioCtx: AudioContext | null = null;
let muted = false;
let volume = 0.65;
let musicTimer: number | null = null;
let musicActive = false;
let currentMood: WorldId | 'title' = 'title';
let stepIdx = 0;

export function configureAudio(nextMuted: boolean, nextVolume: number) {
  muted = nextMuted;
  volume = Math.max(0, Math.min(1, nextVolume));
  if (muted && musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  } else if (!muted && musicActive && musicTimer === null) {
    scheduleMusicNote();
  }
}

function getCtx(): AudioContext | null {
  if (muted || volume <= 0.01 || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  endFreq: number,
  dur: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delay = 0,
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
  }
  const v = Math.max(0.0002, gainPeak * volume);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(v, now + Math.min(0.02, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.03);
}

const MOOD_PATTERNS: Record<WorldId | 'title', { notes: number[]; tempoMs: number; wave: OscillatorType; bass: number; peak: number }> = {
  title: { notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66], tempoMs: 620, wave: 'sine', bass: 130.81, peak: 0.028 },
  1: { notes: [293.66, 369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 329.63], tempoMs: 520, wave: 'triangle', bass: 146.83, peak: 0.024 }, // cozy morning
  2: { notes: [392.0, 493.88, 523.25, 587.33, 523.25, 493.88, 440.0, 392.0], tempoMs: 320, wave: 'triangle', bass: 196.0, peak: 0.02 }, // busy noon
  3: { notes: [220.0, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 246.94], tempoMs: 740, wave: 'sine', bass: 110.0, peak: 0.022 }, // quiet dusk
  4: { notes: [246.94, 293.66, 369.99, 440.0, 493.88, 369.99, 329.63, 293.66], tempoMs: 360, wave: 'sawtooth', bass: 123.47, peak: 0.011 }, // electric night
  5: { notes: [220.0, 233.08, 293.66, 329.63, 293.66, 261.63, 233.08, 196.0], tempoMs: 300, wave: 'triangle', bass: 110.0, peak: 0.02 }, // tense pre-dawn
};

function scheduleMusicNote() {
  if (musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  }
  if (!musicActive || muted || volume <= 0.01) return;

  const mood = MOOD_PATTERNS[currentMood];
  const note = mood.notes[stepIdx % mood.notes.length];

  if (audioCtx && audioCtx.state === 'running') {
    playTone(note, note * 0.997, mood.tempoMs / 950, mood.wave, mood.peak, 0);
    if (stepIdx % 4 === 0) {
      playTone(mood.bass, mood.bass, (mood.tempoMs * 2.2) / 1000, 'sine', mood.peak * 1.15, 0);
    }
    if (currentMood === 5 && stepIdx % 2 === 1) {
      playTone(note * 2, note * 1.98, 0.06, 'square', mood.peak * 0.25, 0);
    }
  }
  stepIdx++;
  musicTimer = window.setTimeout(scheduleMusicNote, mood.tempoMs);
}

export function startMusic(mood: WorldId | 'title') {
  currentMood = mood;
  musicActive = true;
  if (!muted && musicTimer === null) {
    scheduleMusicNote();
  }
}

export function stopMusic() {
  musicActive = false;
  if (musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  }
}

// ─── Sound Effects ──────────────────────────────────────────────────────────

export function sfxPhonePing() {
  playTone(987.77, 1046.5, 0.14, 'sine', 0.09, 0);
  playTone(1318.51, 1318.51, 0.28, 'triangle', 0.075, 0.08);
}

export function sfxBassSlam() {
  playTone(135, 42, 0.48, 'sawtooth', 0.14, 0);
  playTone(92, 36, 0.55, 'sine', 0.18, 0);
}

export function sfxButtonClick() {
  playTone(540, 740, 0.06, 'triangle', 0.055, 0);
}

export function sfxButtonHover() {
  playTone(480, 560, 0.035, 'sine', 0.025, 0);
}

export function sfxFootstep() {
  const jitter = 0.92 + Math.random() * 0.18;
  playTone(145 * jitter, 80 * jitter, 0.045, 'triangle', 0.024, 0);
}

export function sfxDash() {
  playTone(420, 140, 0.15, 'sawtooth', 0.045, 0);
  playTone(620, 260, 0.12, 'triangle', 0.04, 0.02);
}

export function sfxCollect(streak = 1) {
  const boost = Math.pow(1.09, Math.min(5, Math.max(0, streak - 1)));
  playTone(587.33 * boost, 880 * boost, 0.1, 'triangle', 0.07, 0);
  playTone(880 * boost, 1174.66 * boost, 0.14, 'sine', 0.065, 0.06);
}

export function sfxFixMachine() {
  playTone(440, 659.25, 0.09, 'square', 0.045, 0);
  playTone(659.25, 987.77, 0.12, 'triangle', 0.06, 0.08);
  playTone(1174.66, 1318.51, 0.18, 'sine', 0.06, 0.15);
}

export function sfxDamage() {
  playTone(190, 62, 0.22, 'sawtooth', 0.12, 0);
  playTone(120, 48, 0.24, 'square', 0.065, 0.03);
}

export function sfxStarDing(idx: number) {
  const freqs = [587.33, 783.99, 1046.5];
  const f = freqs[idx % freqs.length];
  playTone(f, f * 1.03, 0.26, 'triangle', 0.08, 0);
  playTone(f * 2, f * 2, 0.22, 'sine', 0.035, 0.02);
}

export function sfxLevelClear() {
  const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  fanfare.forEach((f, i) => {
    playTone(f, f, i === fanfare.length - 1 ? 0.52 : 0.18, 'triangle', 0.075, i * 0.095);
  });
}

export function sfxLevelFail() {
  playTone(349.23, 293.66, 0.2, 'sawtooth', 0.06, 0);
  playTone(261.63, 196.0, 0.35, 'triangle', 0.07, 0.18);
}

export function sfxBossThrow() {
  playTone(320, 180, 0.16, 'square', 0.04, 0);
}

export function sfxBossHit() {
  playTone(240, 520, 0.18, 'sawtooth', 0.075, 0);
  playTone(580, 880, 0.16, 'triangle', 0.055, 0.05);
}

export function sfxWrongItem() {
  playTone(260, 170, 0.12, 'sawtooth', 0.065, 0);
  playTone(170, 110, 0.16, 'square', 0.055, 0.07);
}

export function sfxPowerUp() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    playTone(f, f * 1.04, 0.14, 'triangle', 0.065, i * 0.055);
  });
}

export function sfxPeek() {
  playTone(720, 480, 0.06, 'sine', 0.05, 0);
  playTone(960, 820, 0.08, 'triangle', 0.045, 0.04);
}
