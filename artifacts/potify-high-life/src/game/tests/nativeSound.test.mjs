import assert from 'node:assert/strict';
import test from 'node:test';
import { NativeSound, prefersNativeAudio } from '../nativeSound.ts';

test('the reusable native player rotates clips and suppresses stale fallbacks', async () => {
  const plays = [];
  let reject;
  const media = {
    src: '', currentTime: 30, playbackRate: 1, paused: false,
    play() {
      plays.push([this.src, this.playbackRate]);
      return new Promise((resolve, fail) => {
        if (this.fail) reject = fail;
        else resolve();
      });
    },
    pause() { this.paused = true; },
  };
  let made = 0, falls = 0;
  const player = new NativeSound({ a: 'a.mp3', b: 'b.mp3' }, () => { made++; return media; });
  assert.equal(await player.play(['a', 'b'], 'steps', 1.05), true);
  assert.equal(await player.play(['a', 'b'], 'steps', 0.95), true);
  assert.deepEqual(plays, [['a.mp3', 1.05], ['b.mp3', 0.95]]);
  media.fail = true;
  const pending = player.play(['a'], 'step', 1, () => falls++);
  player.stop();
  reject(new Error('Interrupted'));
  assert.equal(await pending, false);
  assert.equal(falls, 0);
  const retry = player.play(['a'], 'step', 1, () => falls++);
  reject(new Error('Playback denied'));
  assert.equal(await retry, false);
  assert.equal(falls, 1);
  assert.equal(media.currentTime, 0);
  assert.equal(made, 1);
  assert.equal(prefersNativeAudio({ userAgent: 'iPhone AppleWebKit', platform: 'iPhone', maxTouchPoints: 5 }), true);
  assert.equal(prefersNativeAudio({ userAgent: 'Safari', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(prefersNativeAudio({ userAgent: 'Safari', platform: 'MacIntel', maxTouchPoints: 0 }), false);
});
