/**
 * Lightweight Web Audio synthesizer for SEMHECTIC: Rumor Run.
 * Includes Golden Hour ambient music loop that gets tense as panic rises,
 * heartbeat pulse synced to the rumor wave, and crisp action-chase SFX.
 * Zero external audio assets needed.
 */

let ctx: AudioContext | null = null;
let muted = false;

let musicInterval: number | null = null;
let musicPanic = 0; // 0..100
let musicActive = false;
let musicStep = 0;

export function setMuted(m: boolean) {
  muted = m;
  if (m && musicInterval !== null) {
    window.clearTimeout(musicInterval);
    musicInterval = null;
  } else if (!m && musicActive) {
    scheduleMusicStep();
  }
}

export function isMuted(): boolean {
  return muted;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'square',
  peak = 0.06,
  delay = 0,
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(36, endFreq), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

// Soft Golden Hour music loop that becomes faster & minor-tense as panic climbs
function scheduleMusicStep() {
  if (musicInterval !== null) {
    window.clearTimeout(musicInterval);
    musicInterval = null;
  }
  if (!musicActive || muted) return;

  const tense = Math.max(0, Math.min(1, musicPanic / 100));
  const stepMs = Math.round(460 - tense * 185);

  // Warm sunset pentatonic (calm) morphs toward tense minor pulse (high panic)
  const calmNotes = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 392.0];
  const tenseNotes = [220.0, 261.63, 233.08, 293.66, 207.65, 261.63, 196.0, 246.94];
  const bassCalm = [130.81, 130.81, 146.83, 164.81];
  const bassTense = [110.0, 110.0, 103.83, 98.0];

  const idx = musicStep % 8;
  const note = tense >= 0.45 ? tenseNotes[idx] : calmNotes[idx];
  const bass = tense >= 0.45 ? bassTense[Math.floor(idx / 2)] : bassCalm[Math.floor(idx / 2)];

  if (ctx && ctx.state === 'running') {
    tone(note, note, 0.24, 'triangle', 0.017 + tense * 0.009, 0);
    if (idx % 2 === 0) {
      tone(bass, bass * 0.98, 0.28, 'sine', 0.022 + tense * 0.016, 0);
    }
    if (tense > 0.6 && idx % 2 === 1) {
      tone(note * 1.5, note * 1.48, 0.07, 'square', 0.008 * tense, 0);
    }
  }

  musicStep++;
  musicInterval = window.setTimeout(scheduleMusicStep, stepMs);
}

export function startMusicLoop() {
  musicActive = true;
  if (!muted && musicInterval === null) {
    scheduleMusicStep();
  }
}

export function stopMusicLoop() {
  musicActive = false;
  if (musicInterval !== null) {
    window.clearTimeout(musicInterval);
    musicInterval = null;
  }
}

export function setMusicPanic(panicPct: number) {
  musicPanic = Math.max(0, Math.min(100, panicPct));
}

export function sfxHeartbeat(intensity = 0.5) {
  const amp = 0.028 + Math.min(1, Math.max(0, intensity)) * 0.055;
  tone(78, 42, 0.11, 'sine', amp, 0);
  tone(64, 38, 0.09, 'sine', amp * 0.68, 0.14);
}

export function sfxCatch() {
  // Punchy impact + bright catch sparkle
  tone(190, 75, 0.11, 'sawtooth', 0.085, 0);
  tone(587.33, 880, 0.11, 'square', 0.06, 0.03);
  tone(1174.66, 1318.5, 0.16, 'triangle', 0.065, 0.08);
}

export function sfxSlide() {
  tone(320, 95, 0.18, 'sawtooth', 0.055, 0);
  tone(160, 60, 0.14, 'triangle', 0.045, 0.04);
}

export function sfxPowerUp() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(f, f * 1.03, 0.09, 'triangle', 0.065, i * 0.055);
  });
}

export function sfxBuildingDanger() {
  tone(185, 135, 0.22, 'sawtooth', 0.065, 0);
  tone(146.83, 110, 0.26, 'square', 0.04, 0.18);
}

export function sfxTitleSlam() {
  tone(140, 48, 0.26, 'sawtooth', 0.09, 0);
  tone(523.25, 261.63, 0.18, 'square', 0.055, 0.02);
}

export function sfxPhonePing() {
  tone(987, 1318, 0.09, 'triangle', 0.09, 0);
  tone(1318, 1568, 0.14, 'triangle', 0.08, 0.08);
}

export function sfxFootstep(running = false) {
  tone(running ? 165 : 122, 68, 0.04, 'triangle', running ? 0.028 : 0.017);
}

export function sfxGasp() {
  tone(260, 420, 0.08, 'sawtooth', 0.032, 0);
}

export function sfxConvert() {
  tone(523, 784, 0.075, 'triangle', 0.06, 0);
  tone(784, 1046, 0.09, 'triangle', 0.055, 0.05);
}

export function sfxProofFound() {
  tone(523.25, 523.25, 0.08, 'square', 0.065, 0);
  tone(659.25, 659.25, 0.08, 'square', 0.065, 0.075);
  tone(783.99, 783.99, 0.08, 'square', 0.065, 0.15);
  tone(1046.5, 1046.5, 0.22, 'square', 0.075, 0.225);
}

export function sfxMegaphone() {
  tone(220, 560, 0.16, 'sawtooth', 0.065, 0);
  tone(560, 880, 0.18, 'triangle', 0.055, 0.09);
}

export function sfxBroadcast() {
  tone(700, 950, 0.06, 'square', 0.05, 0);
  tone(950, 1200, 0.06, 'square', 0.05, 0.065);
  tone(1200, 1480, 0.12, 'square', 0.06, 0.13);
}

export function sfxVerifyPulse() {
  tone(440, 880, 0.14, 'triangle', 0.07, 0);
}

export function sfxWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
    tone(n, n, i === 4 ? 0.38 : 0.1, 'square', 0.07, i * 0.085);
  });
}

export function sfxFail() {
  tone(240, 150, 0.18, 'sawtooth', 0.08, 0);
  tone(180, 85, 0.32, 'sawtooth', 0.08, 0.17);
}

export function sfxClick() {
  tone(460, 560, 0.04, 'triangle', 0.045);
}
