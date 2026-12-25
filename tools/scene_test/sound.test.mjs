// Run: node --test tools/scene_test/sound.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSound } from '../../assets/scene/js/sound.js';

test('one failed music download neither blocks the next track nor stays failed', async () => {
  const playing = [], errors = [];
  let broken = true;
  globalThis.fetch = async (url) => ({ ok: !(broken && url.includes('patrol')), status: 503, arrayBuffer: async () => url, blob: async () => url });
  globalThis.AudioContext = class { async resume() {} async suspend() {} async decodeAudioData(b) { return b; } };
  globalThis.URL.createObjectURL = (url) => url;
  globalThis.Audio = class { constructor(src) { this.src = src; } async play() { playing.push(this.src); } pause() {} };
  const settle = () => new Promise((ok) => setTimeout(ok, 20));
  const sound = createSound((e) => errors.push(e.message));
  sound.enable(true);
  sound.music('music_patrol'); await settle();
  assert.ok(errors.length > 0, 'the failure is reported');
  sound.music('music_boss'); await settle();
  assert.deepEqual(playing, ['audio/music_boss.mp3']);
  broken = false;
  sound.music('music_patrol'); await settle();
  assert.equal(playing.at(-1), 'audio/music_patrol.mp3');
});
