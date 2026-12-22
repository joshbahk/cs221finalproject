// The card sounds are made in the browser. The music is a file that loops.
const SONG = `${import.meta.env.BASE_URL}sounds/music.m4a`;
const SONG_LENGTH = 51.2; // seconds; 16 bars, so it loops on the beat

/** What each click of the speaker gives you. `music` is its volume, 0 to 1. */
export const LEVELS = [
  { name: "off", effects: false, music: 0 },
  { name: "sound effects only", effects: true, music: 0 },
  { name: "sound effects and quiet music", effects: true, music: 0.2 },
  { name: "sound effects and full music", effects: true, music: 0.45 },
];
const KEY = "cambio-volume";

let context = null;
let level = LEVELS.length - 1;
try {
  const saved = Number(localStorage.getItem(KEY) ?? level);
  if (LEVELS[saved]) level = saved;
} catch {
  // Storage can be blocked; the game just starts at full.
}

export const getLevel = () => level;

export function setLevel(next) {
  level = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // The choice still lasts until the page closes.
  }
  if (playing) {
    // The song keeps its place, even while it's silent
    playing.gain.cancelScheduledValues(context.currentTime);
    playing.gain.setTargetAtTime(LEVELS[level].music, context.currentTime, 0.08);
  } else playMusic();
}

/** Loudness (0 to 1) at a point in the sound, for each kind of paper sound. */
const SHAPES = {
  // A swish as the card lifts, then a snap as it lands flat
  flip: (t) => 0.55 * Math.exp(-(((t - 0.07) / 0.04) ** 2)) + (t > 0.15 ? Math.exp(-(t - 0.15) / 0.014) : 0),
  // One soft brush across the table
  slide: (t) => 0.5 * Math.exp(-(((t - 0.09) / 0.045) ** 2)),
};
const LENGTH = { flip: 0.24, slide: 0.22 };
const VOLUME = { flip: 0.5, slide: 0.22 };

/** Schedules one paper sound on an audio context. Returns its source. */
export function schedule(ctx, kind, delay = 0) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.ceil(LENGTH[kind] * rate), rate);
  const samples = buffer.getChannelData(0);
  let crackle = 0;
  for (let i = 0; i < samples.length; i++) {
    // Tiny random pops over the hiss are what make it sound like paper
    if (Math.random() < 700 / rate) crackle = 1;
    crackle *= 0.985;
    const hiss = Math.random() * 2 - 1;
    const fadeOut = Math.min(1, (samples.length - i) / (0.01 * rate));
    samples[i] = hiss * (0.45 + 0.55 * crackle) * SHAPES[kind](i / rate) * fadeOut;
  }

  const at = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = 0.9 + Math.random() * 0.25; // no two alike

  const body = ctx.createBiquadFilter();
  body.type = "bandpass";
  body.Q.value = 0.6;
  body.frequency.setValueAtTime(1500, at);
  body.frequency.exponentialRampToValueAtTime(kind === "flip" ? 4200 : 2400, at + 0.16);

  const volume = ctx.createGain();
  volume.gain.value = VOLUME[kind];
  source.connect(body).connect(volume).connect(ctx.destination);
  source.start(at);
  return source;
}

/** Schedules a fist slamming the table, just as the word "Cambio!" lands. */
export function scheduleSmash(ctx) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.ceil(1 * rate), rate);
  const samples = buffer.getChannelData(0);
  const first = Math.floor(0.19 * rate);
  let turn = 0;
  let rumble = 0;
  let rattle = 0;
  for (let i = 0; first + i < samples.length; i++) {
    const t = i / rate;
    const hiss = Math.random() * 2 - 1;
    // The boom drops in pitch as it fades, like a drum hit hard
    turn += (2 * Math.PI * (48 + 110 * Math.exp(-t / 0.045))) / rate;
    const boom = Math.sin(turn) * Math.exp(-t / 0.17);
    const crack = hiss * Math.exp(-t / 0.012);
    rumble += (hiss - rumble) * 0.12; // softened hiss: the table's body
    const body = rumble * 2.4 * Math.exp(-t / 0.07);
    // Things on the table jump and settle
    if (t > 0.09 && t < 0.4 && Math.random() < 34 / rate) rattle = 0.3 * (1 - t / 0.45);
    rattle *= 0.994;
    const fadeOut = Math.min(1, (samples.length - first - i) / (0.05 * rate));
    // tanh squashes the peak, which is what makes it sound heavy
    samples[first + i] = 0.8 * Math.tanh(1.9 * (boom + 0.7 * crack + body + hiss * rattle * 0.5)) * fadeOut;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
  return source;
}

/** Browsers only allow sound once the player has clicked or pressed a key. */
function wake() {
  if (document.hidden || navigator.userActivation?.hasBeenActive === false) return false;
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume();
  return true;
}

let playing = null; // the music's volume control, once it has started
let loading = false;

async function playMusic() {
  if (!LEVELS[level].music || playing || loading || !wake()) return;
  loading = true;
  try {
    const data = await fetch(SONG).then((res) => res.arrayBuffer());
    const source = context.createBufferSource();
    source.buffer = await context.decodeAudioData(data);
    source.loop = true;
    source.loopEnd = Math.min(SONG_LENGTH, source.buffer.duration);
    const volume = context.createGain();
    volume.gain.setValueAtTime(0, context.currentTime);
    volume.gain.setTargetAtTime(LEVELS[level].music, context.currentTime, 0.2);
    source.connect(volume).connect(context.destination);
    source.start();
    playing = volume;
  } catch {
    // The game is fine without music
  }
  loading = false;
}

// Start on the first click or key, and go quiet while the tab is in the back
for (const event of ["pointerup", "keyup"]) window.addEventListener(event, playMusic);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) context?.suspend();
  else if (context) context.resume();
});

export function smash() {
  if (!LEVELS[level].effects || !wake()) return;
  scheduleSmash(context);
  const { music } = LEVELS[level];
  if (!playing || !music) return;
  // Dip the music so the smash feels big, then bring it back
  const { gain } = playing;
  const now = context.currentTime;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(music * 0.15, now, 0.04);
  gain.setTargetAtTime(music, now + 0.9, 0.35);
}

/** Each player's hello: [pitch, start, length], in hertz and seconds. */
const HELLOS = {
  random: { wave: "square", notes: [[523, 0, 0.06], [784, 0.07, 0.1]] }, // Lucky hops up
  expectimax: { wave: "square", notes: [[587, 0, 0.05], [587, 0.09, 0.05]] }, // Planner beeps twice
  montecarlo: { wave: "triangle", notes: [[659, 0, 0.12], [494, 0.11, 0.2]] }, // Dreamer drifts down
};

export function scheduleHello(ctx, bot, out = ctx.destination) {
  const { wave, notes } = HELLOS[bot];
  for (const [pitch, start, length] of notes) {
    const at = ctx.currentTime + start;
    const tone = ctx.createOscillator();
    const volume = ctx.createGain();
    tone.type = wave;
    tone.frequency.value = pitch;
    // Square waves sound much louder than triangles at the same level
    volume.gain.setValueAtTime(wave === "square" ? 0.09 : 0.26, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + length);
    tone.connect(volume).connect(out);
    tone.start(at);
    tone.stop(at + length);
  }
}

/** Your character changing: a soft pop, at its own pitch for each look. */
const POPS = [392, 440, 494, 587];

export function schedulePop(ctx, look, out = ctx.destination) {
  const at = ctx.currentTime;
  const tone = ctx.createOscillator();
  const volume = ctx.createGain();
  tone.frequency.setValueAtTime(POPS[look], at);
  tone.frequency.exponentialRampToValueAtTime(POPS[look] * 1.8, at + 0.05);
  volume.gain.setValueAtTime(0.001, at);
  volume.gain.exponentialRampToValueAtTime(0.22, at + 0.008);
  volume.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
  tone.connect(volume).connect(out);
  tone.start(at);
  tone.stop(at + 0.1);
}

let voice = null; // the last character sound, so quick clicks replace it

function speak(play) {
  if (!LEVELS[level].effects || !wake()) return;
  voice?.gain.setTargetAtTime(0, context.currentTime, 0.006);
  voice = context.createGain();
  voice.connect(context.destination);
  play(voice);
}

export const hello = (bot) => speak((out) => scheduleHello(context, bot, out));
export const pop = (look) => speak((out) => schedulePop(context, look, out));

/** Plays a paper sound after `delay` ms. Returns a function that stops it. */
export function paper(kind, delay = 0) {
  if (!LEVELS[level].effects || !wake()) return () => {};
  // Cards that turn together riffle slightly instead of making one loud burst
  const source = schedule(context, kind, delay / 1000 + Math.random() * 0.06);
  return () => source.stop();
}
