/**
 * beep.js
 * Generates a scanner-style confirmation beep using the Web Audio API.
 * No external sound file required.
 */

/**
 * @param {object} opts
 * @param {number} opts.frequency  - Hz (default 1047 = C6, scanner-like)
 * @param {number} opts.duration   - ms  (default 80)
 * @param {'sine'|'square'|'sawtooth'|'triangle'} opts.type
 * @param {number} opts.volume     - 0..1 (default 0.25)
 */
export function playBeep({
  frequency = 1047,
  duration  = 80,
  type      = 'sine',
  volume    = 0.25,
} = {}) {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type            = type;
    osc.frequency.value = frequency;
    gain.gain.value     = volume;

    // Quick attack–decay envelope so it doesn't click
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.010);
    gain.gain.linearRampToValueAtTime(0,      ctx.currentTime + duration / 1000);

    osc.start();
    osc.stop(ctx.currentTime + duration / 1000 + 0.02);
    setTimeout(() => ctx.close(), duration + 200);
  } catch {
    // Silent fail — audio blocked in some browsers / sandboxed envs
  }
}

/** Error / warning beep (lower pitch, slightly longer) */
export function playErrorBeep() {
  playBeep({ frequency: 400, duration: 150, type: 'square', volume: 0.2 });
}
