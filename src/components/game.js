// Shared game-layer helpers: stage names, a tiny window event bus and synthesized 8-bit sound effects.
export const STAGES = [
  ["home", "CHARACTER"], ["metrics", "ACHIEVEMENTS"], ["capabilities", "SKILL TREE"], ["work", "QUEST LOG"], ["foundations", "PASSIVES"],
  ["experience", "WORLD MAP"], ["stack", "INVENTORY"], ["side-projects", "SIDE QUESTS"], ["sharing", "BROADCAST"], ["contact", "CONTINUE?"],
];
export const stageNumber = (id) => String(STAGES.findIndex(([key]) => key === id) + 1).padStart(2, "0");
export const stageCode = (id) => STAGES.find(([key]) => key === id)?.[1] ?? "";
export const emitGame = (type, detail) => window.dispatchEvent(new CustomEvent(`game:${type}`, { detail }));
export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// [frequency, start, duration, gain, slide-to frequency]
const NOTES = {
  blip: [[1320, 0, 0.03, 0.018]],
  select: [[660, 0, 0.05], [990, 0.05, 0.07]],
  tick: [[440, 0, 0.06, 0.025]],
  discover: [[523, 0, 0.07], [659, 0.07, 0.07], [784, 0.14, 0.16]],
  unlock: [[784, 0, 0.06], [988, 0.06, 0.06], [1175, 0.12, 0.06], [1568, 0.18, 0.22]],
  save: [[392, 0, 0.06], [784, 0.07, 0.14]],
  coin: [[988, 0, 0.07], [1319, 0.07, 0.32]],
  start: [[262, 0, 0.08], [330, 0.08, 0.08], [392, 0.16, 0.08], [523, 0.24, 0.26]],
  shoot: [[1400, 0, 0.1, 0.025, 240]],
  clear: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1047, 0.3, 0.12], [784, 0.42, 0.08], [1047, 0.5, 0.36]],
};
let audio = null, enabled = false, lastBlip = 0;

/** Sound effects follow the header sound toggle, which starts off. */
export const setSfxEnabled = (value) => { enabled = value; };

export function sfx(name) {
  if (!enabled) return;
  if (name === "blip") { const now = performance.now(); if (now - lastBlip < 70) return; lastBlip = now; }
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t0 = audio.currentTime + 0.01;
    if (name === "explode") { noise(t0); return; }
    for (const [freq, at, dur, gain = 0.035, to] of NOTES[name] || []) {
      const osc = audio.createOscillator(), amp = audio.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, t0 + at);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + at + dur);
      amp.gain.setValueAtTime(gain, t0 + at);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      osc.connect(amp).connect(audio.destination);
      osc.start(t0 + at); osc.stop(t0 + at + dur + 0.02);
    }
  } catch { /* Sound effects are decorative; ignore unsupported audio. */ }
}

function noise(t0) {
  const length = Math.round(audio.sampleRate * 0.3), buffer = audio.createBuffer(1, length, audio.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
  const source = audio.createBufferSource(), amp = audio.createGain();
  source.buffer = buffer; amp.gain.value = 0.07;
  source.connect(amp).connect(audio.destination); source.start(t0);
}
