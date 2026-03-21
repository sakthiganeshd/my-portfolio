/**
 * SoundEngine — Web Audio API synthesizer for UI sound effects.
 * No external files needed; all sounds are generated procedurally.
 * Respects prefers-reduced-motion and provides a global mute toggle.
 */

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let _enabled = true;

const STORAGE_KEY = "dsg-sound-enabled";

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.35; // global volume
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function getMaster(): GainNode {
  getCtx();
  return masterGain!;
}

/** Check if sound is enabled */
export function isEnabled(): boolean {
  return _enabled;
}

/** Toggle sound on/off, persists to localStorage */
export function setEnabled(on: boolean): void {
  _enabled = on;
  try { localStorage.setItem(STORAGE_KEY, on ? "1" : "0"); } catch {}
}

/** Load preference from localStorage */
export function loadPreference(): void {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val !== null) _enabled = val === "1";
    // No stored value = first visit → sound ON
  } catch {}
  // Respect prefers-reduced-motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    _enabled = false;
  }
}

/** Silently wake the AudioContext (call inside a user gesture) */
export function earlyUnlock(): void {
  try {
    getCtx(); // Creates + resumes context within user gesture
  } catch {}
}

/** Guard: skip if disabled */
function guard(): boolean {
  return !_enabled;
}

// ─── Sound Effects ────────────────────────────────────────────

/** Short percussive click — buttons, links, toggles */
export function playClick(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1800, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(600, ac.currentTime + 0.06);
  gain.gain.setValueAtTime(0.18, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.06);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.07);
}

/** Soft hover sound */
export function playHover(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(2200, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1800, ac.currentTime + 0.04);
  gain.gain.setValueAtTime(0.06, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.04);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.05);
}

/** Whoosh — intro slam phrases, page transitions */
export function playWhoosh(): void {
  if (guard()) return;
  const ac = getCtx();
  const bufferSize = ac.sampleRate * 0.2;
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ac.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ac.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(1000, ac.currentTime);
  bandpass.frequency.exponentialRampToValueAtTime(300, ac.currentTime + 0.18);
  bandpass.Q.value = 2;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.3, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.2);

  noise.connect(bandpass).connect(gain).connect(getMaster());
  noise.start(ac.currentTime);
  noise.stop(ac.currentTime + 0.22);
}

/** Deep bass thud — intro beat-drop, impact moments */
export function playImpact(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, ac.currentTime + 0.25);
  gain.gain.setValueAtTime(0.5, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.3);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.32);

  // Add a snap layer
  const osc2 = ac.createOscillator();
  const gain2 = ac.createGain();
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(800, ac.currentTime);
  osc2.frequency.exponentialRampToValueAtTime(100, ac.currentTime + 0.08);
  gain2.gain.setValueAtTime(0.2, ac.currentTime);
  gain2.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.1);
  osc2.connect(gain2).connect(getMaster());
  osc2.start(ac.currentTime);
  osc2.stop(ac.currentTime + 0.12);
}

/** Shimmer/reveal — name reveal, section fadeins */
export function playShimmer(): void {
  if (guard()) return;
  const ac = getCtx();
  const t = ac.currentTime;

  // Layered ascending tones
  [800, 1200, 1600].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t + i * 0.08);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.08, t + i * 0.08 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(gain).connect(getMaster());
    osc.start(t + i * 0.08);
    osc.stop(t + 0.55);
  });
}

/** Typewriter keyclick */
export function playKeyClick(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(1200 + Math.random() * 600, ac.currentTime);
  gain.gain.setValueAtTime(0.04, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.025);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.03);
}

/** Counter tick — subtle */
export function playTick(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(3000, ac.currentTime);
  gain.gain.setValueAtTime(0.02, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.015);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.02);
}

/** Pop — scroll card reveal */
export function playPop(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(600, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1200, ac.currentTime + 0.04);
  osc.frequency.exponentialRampToValueAtTime(800, ac.currentTime + 0.1);
  gain.gain.setValueAtTime(0.12, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.14);
}

/** Flip card sound */
export function playFlip(): void {
  if (guard()) return;
  const ac = getCtx();
  const bufferSize = ac.sampleRate * 0.08;
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
  }
  const noise = ac.createBufferSource();
  noise.buffer = buffer;

  const hp = ac.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2000;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.15, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.08);

  noise.connect(hp).connect(gain).connect(getMaster());
  noise.start(ac.currentTime);
  noise.stop(ac.currentTime + 0.09);
}

/** Switch toggle — theme change */
export function playToggle(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(500, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(900, ac.currentTime + 0.05);
  gain.gain.setValueAtTime(0.15, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.08);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.09);

  // Second tone
  const osc2 = ac.createOscillator();
  const gain2 = ac.createGain();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(700, ac.currentTime + 0.05);
  osc2.frequency.exponentialRampToValueAtTime(1100, ac.currentTime + 0.1);
  gain2.gain.setValueAtTime(0, ac.currentTime);
  gain2.gain.linearRampToValueAtTime(0.1, ac.currentTime + 0.05);
  gain2.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);
  osc2.connect(gain2).connect(getMaster());
  osc2.start(ac.currentTime + 0.04);
  osc2.stop(ac.currentTime + 0.13);
}

/** Camera shutter — lightbox open */
export function playShutter(): void {
  if (guard()) return;
  const ac = getCtx();
  // Mechanical click (noise burst)
  const bufferSize = ac.sampleRate * 0.04;
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 5);
  }
  const noise = ac.createBufferSource();
  noise.buffer = buffer;

  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 3000;
  bp.Q.value = 3;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.25, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.04);

  noise.connect(bp).connect(gain).connect(getMaster());
  noise.start(ac.currentTime);
  noise.stop(ac.currentTime + 0.05);

  // Low resonance
  const osc = ac.createOscillator();
  const gain2 = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(300, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, ac.currentTime + 0.06);
  gain2.gain.setValueAtTime(0.1, ac.currentTime);
  gain2.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.08);
  osc.connect(gain2).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.09);
}

/** Soft swipe — gallery navigation, menu slide */
export function playSwipe(): void {
  if (guard()) return;
  const ac = getCtx();
  const bufferSize = ac.sampleRate * 0.1;
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ac.createBufferSource();
  noise.buffer = buffer;

  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2000, ac.currentTime);
  bp.frequency.exponentialRampToValueAtTime(800, ac.currentTime + 0.1);
  bp.Q.value = 1;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.1, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.1);

  noise.connect(bp).connect(gain).connect(getMaster());
  noise.start(ac.currentTime);
  noise.stop(ac.currentTime + 0.12);
}

/** Soft blip — timeline marker hop */
export function playBlip(): void {
  if (guard()) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(800, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1200, ac.currentTime + 0.03);
  gain.gain.setValueAtTime(0.06, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.05);
  osc.connect(gain).connect(getMaster());
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + 0.06);
}

/** Ambient drone — subtle background pulse for intro */
export function playDrone(durationMs = 5000): { stop: () => void } {
  if (guard()) return { stop: () => {} };
  const ac = getCtx();
  const osc1 = ac.createOscillator();
  const osc2 = ac.createOscillator();
  const gain = ac.createGain();

  osc1.type = "sine";
  osc1.frequency.value = 60;
  osc2.type = "sine";
  osc2.frequency.value = 90;

  const dur = durationMs / 1000;
  gain.gain.setValueAtTime(0, ac.currentTime);
  gain.gain.linearRampToValueAtTime(0.06, ac.currentTime + 0.5);
  gain.gain.setValueAtTime(0.06, ac.currentTime + dur - 1);
  gain.gain.linearRampToValueAtTime(0, ac.currentTime + dur);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(getMaster());

  osc1.start(ac.currentTime);
  osc2.start(ac.currentTime);
  osc1.stop(ac.currentTime + dur + 0.1);
  osc2.stop(ac.currentTime + dur + 0.1);

  return {
    stop: () => {
      try {
        gain.gain.cancelScheduledValues(ac.currentTime);
        gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.3);
        osc1.stop(ac.currentTime + 0.35);
        osc2.stop(ac.currentTime + 0.35);
      } catch {}
    },
  };
}

/** Counter completion celebration — ascending arpeggio */
export function playCountComplete(): void {
  if (guard()) return;
  const ac = getCtx();
  const t = ac.currentTime;
  [600, 750, 900, 1200].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.08, t + i * 0.06 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.15);
    osc.connect(gain).connect(getMaster());
    osc.start(t + i * 0.06);
    osc.stop(t + i * 0.06 + 0.18);
  });
}
