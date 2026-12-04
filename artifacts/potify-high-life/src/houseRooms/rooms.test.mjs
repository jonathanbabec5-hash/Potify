import test from 'node:test';
import assert from 'node:assert/strict';
import { residents, regulars, sample } from '../houseWeek/week.mjs';
import { guestFor, guestProfiles, guestQuestion } from './guests.mjs';
import { roomDirectory, doorVisit } from './room-engine.mjs';

test('each numbered door belongs to one category and every household matches the live cast', () => {
  const expected = { household: 30, native: 5, player: 1, service: 9, closed: 7 };
  const counts = Object.fromEntries(Object.keys(expected).map(kind => [kind, 0]));
  const ids = new Set();
  for (const room of roomDirectory) {
    assert.match(room.unit, /^\d{1,2}[ABC]$/);
    assert.ok(!ids.has(room.unit), room.unit);
    ids.add(room.unit);
    counts[room.kind]++;
    if (['household', 'native'].includes(room.kind)) {
      const names = [...residents, ...regulars].filter(p => p.unit === room.unit).map(p => p.name);
      assert.deepEqual([...room.names].sort(), names.sort(), room.unit);
    }
  }
  assert.equal(ids.size, 52);
  assert.deepEqual(counts, expected);
  assert.deepEqual(roomDirectory.filter(r => r.kind === 'closed').map(r => r.unit).sort(),
    ['2B','3C','5C','8A','14B','17A','20C'].sort());
});

test('the same door can be empty, occupied by one housemate, or shared', () => {
  const hosts = minute => doorVisit('2A', sample(1, minute), minute).hosts.map(p => p.name).sort();
  assert.deepEqual(hosts(510), []);
  assert.deepEqual(hosts(630), ['Bram Okafor']);
  assert.deepEqual(hosts(1200), ['Bram Okafor', 'Pippa Okafor']);
  const oonaAtHook = sample(2, 580);
  assert.ok(oonaAtHook.some(p => p.person.name === 'Oona' && p.key === 'landing' && !p.moving));
  assert.ok(!doorVisit('2A', oonaAtHook, 580).hosts.some(p => p.name === 'Oona'));
});

test('a sleeping shift worker and a returning worker in transit cannot answer the door', () => {
  const morning = doorVisit('3B', sample(1, 600), 600);
  assert.deepEqual(morning.hosts, []);
  assert.ok(morning.sleeping.includes('Nadia Chen'));
  const departure = sample(1, 1246);
  assert.ok(departure.some(p => p.person.name === 'Declan Byrne' && p.key === 'home' && p.moving));
  assert.deepEqual(doorVisit('11A', departure, 1246).hosts, []);
  assert.deepEqual(doorVisit('11A', sample(1, 1300), 1300).hosts.map(p => p.name), ['Declan Byrne']);
});

test('ordinary homes have a reachable conversation for every housemate and an object to inspect', () => {
  const homes = roomDirectory.filter(room => room.kind === 'household');
  const reachable = new Set();
  for (let day = 1; day <= 7; day++) {
    for (let minute = 0; minute < 1440; minute += 15) {
      const now = sample(day, minute);
      for (const home of homes) {
        const visit = doorVisit(home.unit, now, minute);
        if (visit.hosts.length) assert.ok(visit.prop && visit.inspect && visit.scene, home.unit);
        else assert.equal(visit.scene, '', home.unit);
        for (const host of visit.hosts) {
          assert.ok(host.question && host.reply, host.name);
          reachable.add(host.name);
        }
      }
    }
  }
  assert.deepEqual([...reachable].sort(), homes.flatMap(home => home.names).sort());
});

test('four non-tenants keep their own names and conversations at their real stops', () => {
  assert.deepEqual(guestProfiles.map(p => p.name).sort(), ['Jun', 'Mira', 'Moss', 'Oona']);
  for (const [id, stop] of [['oona', 'archive'], ['mira', 'Seed & Signal'], ['moss', 'Petri & Pistil Lab'], ['jun', 'Green Exchange']]) {
    const profile = guestFor(id);
    assert.ok(profile.role && profile.base);
    assert.equal(guestFor(profile.name), profile);
    const talk = guestQuestion(profile.name, stop);
    assert.ok(talk.question && talk.answer);
    assert.notEqual(talk.answer, profile.answer);
  }
  assert.equal(guestFor('June Patel'), undefined);
  assert.equal(guestQuestion('unknown', 'archive'), undefined);
});

test('service work stays local and closed flats never expose a scene or a host', () => {
  const now = sample(2, 580);
  for (const room of roomDirectory) {
    const v = doorVisit(room.unit, now, 580);
    if (room.kind === 'service') assert.ok(v.action && v.result && v.prop && v.inspect, room.unit);
    if (['closed', 'native', 'player'].includes(room.kind)) {
      assert.equal(v.scene, '', room.unit);
      assert.equal(v.prop, '', room.unit);
      assert.deepEqual(v.hosts, [], room.unit);
    }
  }
  const stay = sample(1, 1200);
  for (const minute of [0, 419, 1320, 1439]) assert.deepEqual(doorVisit('2A', stay, minute).hosts, []);
  for (const minute of [420, 1319]) assert.equal(doorVisit('2A', stay, minute).hosts.length, 2);
});
