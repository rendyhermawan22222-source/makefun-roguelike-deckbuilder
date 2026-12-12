// Synthesised WebAudio kiln sounds — no audio files, no network.
let ctx = null;
export function beep(kind, muted) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { play: [392, 587], hit: [196, 147], block: [262, 262], vent: [880, 440],
      win: [523, 659, 784, 1046], lose: [330, 262, 196], click: [660], gold: [988, 1319] }[kind] || [440];
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator(); const gain = ctx.createGain();
      o.type = kind === 'hit' ? 'sawtooth' : 'triangle';
      o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(gain).connect(ctx.destination);
      o.start(t); o.stop(t + 0.24);
    });
  } catch { /* audio is decoration; never break the game */ }
}
