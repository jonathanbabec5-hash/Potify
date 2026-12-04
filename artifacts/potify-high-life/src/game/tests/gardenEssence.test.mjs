import assert from 'node:assert/strict';
import test from 'node:test';
import { ESSENCE_DONE, STEPS } from '../gardenEssence.mjs';
import { worldProp } from '../worldProps.ts';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};
globalThis.window = { addEventListener() {} };
globalThis.document = { addEventListener() {} };

test('the tower mystery uses the original props, waits for the lease and survives reload', async () => {
  const { game, SAVE_KEY } = await import('../store.ts');
  game.start();
  const at = (model, step, offset = 0) => {
    const prop = worldProp(step.id);
    assert.equal(prop.floor, step.floor);
    model.setPosition({ zone: 'tower', floor: step.floor, x: prop.x + offset, z: prop.z });
  };
  const first = STEPS[0];
  at(game, first);
  assert.equal(game.progressEssence(first.id), false);
  game.readStoryItem('lease');
  at(game, first, 1.2);
  assert.equal(game.progressEssence(first.id), false);
  at(game, STEPS[1]);
  assert.equal(game.progressEssence(STEPS[1].id), false);

  for (const step of STEPS.slice(0, 4)) {
    at(game, step);
    if (step.choices) {
      assert.equal(game.progressEssence(step.id, 'tea'), false);
      assert.equal(game.progressEssence(step.id, 'pitch'), false);
    }
    assert.equal(game.progressEssence(step.id, step.choices && 'batch'), true);
    assert.equal(game.progressEssence(step.id, 'batch'), false);
  }

  const { game: resumed } = await import('../store.ts?essence-reload');
  assert.equal(resumed.getState().essence, 4);
  for (const step of STEPS.slice(4)) {
    at(resumed, step);
    assert.equal(resumed.progressEssence(step.id), true);
  }
  assert.equal(resumed.getState().essence, ESSENCE_DONE);
  assert.equal(resumed.progressEssence('stereoDeck'), false);
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).essence, ESSENCE_DONE);
  resumed.reset();
  assert.equal(resumed.getState().essence, undefined);
});
