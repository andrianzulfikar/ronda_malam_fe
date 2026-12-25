// Short effects are decoded once; music streams from a blob so it can loop
// without a server that supports range requests.
const EFFECTS = ['sweep', 'shake', 'coin', 'spirit', 'hit', 'hop', 'giggle', 'dive', 'poof', 'dodge', 'kentongan', 'win', 'lose', 'tap'];
const EFFECT_LEVEL = 0.7;
const MUSIC_LEVEL = 0.35;

export function createSound(report) {
  let context = null, enabled = false, paused = false, wanted = null;
  const buffers = new Map(), music = new Map();
  const load = (name) => fetch(`audio/${name}.mp3`).then((r) => { if (!r.ok) throw new Error(`audio ${name}: ${r.status}`); return r; });

  function open() {
    if (context) return;
    context = new AudioContext();
    for (const name of EFFECTS) {
      load(name).then((r) => r.arrayBuffer()).then((b) => context.decodeAudioData(b)).then((b) => buffers.set(name, b)).catch(report);
    }
  }
  async function track(name) {
    if (!music.has(name)) {
      const pending = load(name).then((r) => r.blob()).then((b) => Object.assign(new Audio(URL.createObjectURL(b)), { loop: true, volume: MUSIC_LEVEL }));
      music.set(name, pending);
      pending.catch(() => music.delete(name)); // The next refresh tries again.
    }
    return music.get(name);
  }
  async function refresh() {
    const live = enabled && !paused;
    if (context) await (live ? context.resume() : context.suspend());
    for (const [name, pending] of music) {
      if (name !== wanted || !live) pending.then((audio) => { if (name !== wanted || !enabled || paused) audio.pause(); }, () => {});
    }
    if (!live || !wanted) return;
    const name = wanted, audio = await track(name);
    // Browsers block audio before the first tap; the next tap calls refresh again.
    if (name === wanted && enabled && !paused) await audio.play().catch((e) => { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') throw e; });
  }
  const update = () => refresh().catch(report);

  return {
    enable(on) { enabled = on; if (on) open(); update(); },
    pause(on) { paused = on; update(); },
    music(name) { if (wanted === name) return; wanted = name; update(); },
    retry: update,
    play(name) {
      const buffer = buffers.get(name);
      if (!enabled || paused || !buffer) return;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = EFFECT_LEVEL;
      source.connect(gain).connect(context.destination);
      source.start();
    },
  };
}
