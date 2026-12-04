import { residents, regulars } from '../houseWeek/cast.mjs';
import { homes, questions, services } from './rooms.mjs';

export const specialFloors = [
  { floor: 1, title: 'Night desk and street door', detail: 'Tessa’s desk and the door to the Quarter.' },
  { floor: 4, title: 'Common kitchen', detail: 'The shared supper table and Owen’s window chair.' },
  { floor: 7, title: 'Apartment 7B', detail: 'The grower’s landing.' },
  { floor: 12, title: 'Listening room', detail: 'The Canal FM deck and the listening tables.' },
  { floor: 18, title: 'Repair archive', detail: 'Jax’s workbench and the house repair records.' },
  { floor: 21, title: 'Residents’ commons', detail: 'The First Roots cabinet, shared table and mug shelf.' },
  { floor: 24, title: 'Sky garden', detail: 'The garden rail and shared watering rack.' },
  { floor: 'R', title: 'Growing roof', detail: 'The greenhouse, workbench and growing beds.' },
];
const closedUnits = ['2B', '3C', '5C', '8A', '14B', '17A', '20C'];
const unnumberedFloors = new Set(specialFloors.map(room => room.floor));
const registered = [...residents, ...regulars].filter(person => /^\d+[ABC]$/.test(person.unit));
const nativeUnits = new Set(regulars.map(person => person.unit));

function directoryEntry(unit) {
  const family = registered.filter(person => person.unit === unit);
  const names = family.map(person => person.name);
  if (unit === '7B') {
    return { unit, kind: 'player', title: 'Your apartment', names, detail: 'Your home on the seventh-floor landing.' };
  }
  if (closedUnits.includes(unit)) {
    return { unit, kind: 'closed', title: 'Unoccupied', names, detail: 'Off the rental list.' };
  }
  if (Object.hasOwn(services, unit)) {
    const service = services[unit];
    return { unit, kind: 'service', title: service.title, names, detail: service.prop };
  }
  if (!family.length) throw Error('Missing Canopy House assignment at ' + unit);
  if (nativeUnits.has(unit)) {
    return { unit, kind: 'native', title: names.join(' & '), names, detail: 'Home visits by invitation.' };
  }
  if (!Object.hasOwn(homes, unit)) throw Error('Missing Canopy House room at ' + unit);
  const jobs = [...new Set(family.map(person => person.work))];
  return { unit, kind: 'household', title: names.join(' & '), names, detail: jobs.join(' · ') };
}

export const roomDirectory = [];
for (let floor = 1; floor <= 24; floor++) {
  if (floor === 7) roomDirectory.push(directoryEntry('7B'));
  if (!unnumberedFloors.has(floor)) {
    for (const suffix of ['A', 'B', 'C']) roomDirectory.push(directoryEntry(floor + suffix));
  }
}
const byUnit = new Map(roomDirectory.map(room => [room.unit, room]));
export function lookupRoom(unit) {
  return byUnit.get(String(unit).trim().toUpperCase());
}
export function personQuestion(name) {
  return questions.get(name);
}

// The route simulator changes a traveler's target to home at departure. A
// resident can answer only after finishing the trip. Oona's scheduled landing
// visit uses host 2A and never counts as a resident of the apartment.
export function doorVisit(unit, weeklyRows, minute) {
  const room = lookupRoom(unit);
  if (!room) return null;
  const visit = {
    room, householdRows: [], hosts: [], sleeping: [],
    scene: '', prop: '', inspect: '', action: '', result: '',
  };
  if (room.kind === 'service') return { ...visit, ...services[room.unit] };
  if (room.kind !== 'household') return visit;

  visit.householdRows = weeklyRows.filter(row => row.person.unit === room.unit);
  const atHome = visit.householdRows.filter(row => row.key === 'home' && !row.moving);
  // A task from the previous evening stays current overnight. The house
  // receives callers between 07:00 and 22:00; explicit sleep shifts can run
  // through daylight too. Routes and the house clock continue as authored.
  const quietHours = minute < 420 || minute >= 1320;
  for (const row of atHome) {
    if (quietHours || /^sleeping\b/i.test(row.line)) {
      visit.sleeping.push(row.person.name);
    } else {
      visit.hosts.push(personQuestion(row.person.name));
    }
  }
  if (visit.hosts.length) Object.assign(visit, homes[room.unit]);
  return visit;
}
