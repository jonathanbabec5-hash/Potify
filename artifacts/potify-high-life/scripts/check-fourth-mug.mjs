// Check both supper memories through the touch controls in the offline edition.
// Position fixtures shorten the routes between the festival, kitchen table and bed.
import { serveOfflineEdition } from './offline-test-route.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { game, SAVE_KEY, validateSave } from '../src/game/store.ts';
import { MUG_SCENE } from '../src/game/fourthMug.ts';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: JSON.parse(process.env.CHROMIUM_ARGS || '[]'),
});
const table = { zone: 'tower', floor: 4, x: -4.30, z: 2.68 };
const gathering = { zone: 'tower', floor: 4, x: -2, z: 1.2 };
const bed = { zone: 'tower', floor: 7, x: -7.15, z: -3.45 };
const errors = [];

async function continueAt(page, position) {
  await page.evaluate(pos => sessionStorage.setItem('test-position', JSON.stringify(pos)), position);
  await page.reload();
  await page.getByTestId('button-continue').tap();
}

try {
  for (const [meal, projects, choice] of [
    [0, ['glasshouse', 'cart'], 'tea'],
    [1, ['cart', 'glasshouse'], 'please'],
    [0, [], 'tea'],
  ]) {
    const state = structuredClone(game.getState());
    Object.assign(state, { started: true, acknowledged: true, day: 24, minute: 720, projects, position: table });
    state.quest.sold = true;
    if (projects.includes('glasshouse')) state.plots.push(...[6, 7].map(id => ({ ...state.plots[0], id })));
    state.settings.muted = true;
    state.settings.showHud = false;
    assert.ok(validateSave(state));

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, offline: true,
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ key, initial }) => {
      const stored = localStorage.getItem(key);
      const firstLoad = sessionStorage.getItem('mug-fixture-started') === null;
      if (!firstLoad && stored === null) throw new Error('The resident save disappeared on reload');
      const next = firstLoad ? initial : JSON.parse(stored);
      sessionStorage.setItem('mug-fixture-started', 'yes');
      const position = sessionStorage.getItem('test-position');
      if (position) next.position = JSON.parse(position);
      sessionStorage.removeItem('test-position');
      localStorage.setItem(key, JSON.stringify(next));
    }, { key: SAVE_KEY, initial: state });
    await page.goto(await serveOfflineEdition(context, process.argv[2]));
    await page.getByTestId('button-continue').tap();
    const action = page.getByTestId('button-action');
    await action.waitFor();
    assert.doesNotMatch(await action.innerText(), /Blue kitchen mug/);

    await continueAt(page, gathering);
    await action.filter({ hasText: 'Autumn Harvest Fest' }).tap();
    await page.getByTestId('festival-' + meal).tap();
    await continueAt(page, table);
    await action.filter({ hasText: 'Blue kitchen mug' }).tap();
    await page.getByText(MUG_SCENE.project[projects[0] ?? 'none'], { exact: true }).waitFor();
    await page.getByText(MUG_SCENE.supper[meal === 0 ? 'table' : 'bowls'], { exact: true }).waitFor();
    await page.getByTestId('mug-' + choice).tap();
    const memory = page.getByTestId('mug-memory');
    assert.equal(await memory.innerText(), MUG_SCENE.replies[choice]);
    assert.equal(await page.getByTestId('mug-' + choice).count(), 0);

    await page.reload();
    await page.getByTestId('button-continue').tap();
    await action.filter({ hasText: 'Supper table' }).tap();
    assert.equal(await memory.innerText(), MUG_SCENE.replies[choice]);
    if (projects.length === 0) {
      await continueAt(page, { zone: 'town', x: 92, z: -7.3 });
      await action.filter({ hasText: 'Green Exchange' }).tap();
      await page.getByTestId('build-cart').tap();
      await page.getByTestId('confirm-roof-job').tap();
      await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).projects[0] === 'cart', SAVE_KEY);
    }
    await continueAt(page, bed);
    await action.filter({ hasText: 'Your bed' }).tap();
    await page.getByTestId('button-sleep').tap();
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).day === 25, SAVE_KEY);
    await continueAt(page, table);
    await action.filter({ hasText: 'Supper table' }).tap();
    assert.equal(await memory.innerText(), MUG_SCENE.later[choice]);
    const currentDetail = MUG_SCENE.project[projects[0] ?? 'cart'];
    await page.getByText(currentDetail, { exact: true }).waitFor();
    const recollection = page.getByTestId('modal-house-fourth-mug').locator('details');
    await recollection.locator('summary').tap();
    await recollection.getByText(MUG_SCENE.replies[choice], { exact: true }).waitFor();
    assert.equal(await recollection.getByText(currentDetail, { exact: true }).count(), 0);
    assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).life.fourthMug, SAVE_KEY),
      { choice, day: 24 });
    console.log((projects[0] ?? 'cart bought afterward') + ': supper, inspection, choice, reload, sleep, return and reread passed');
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
