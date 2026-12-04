import { propsOn, PROP_REACH, propVerb, worldProp, type WorldPropState } from './worldProps';
import { roomDirectory } from '@/houseRooms/room-engine.mjs';
import { PILLOW_PLUSH, plushVerb, type PlushStage } from './everydayProps';
import { DESK_LAMP, deskLampVerb } from './deskLamp';
import type { GameState } from './store';
import type { Interactable } from './runtime';
import type { AABB } from './world';
import { hasFourthMugSupper } from './fourthMug';
import { hasLandingBoard } from './notices';
import { NEIGHBORS, PEOPLE, houseDate, meetingFloor, residentX } from './house';

export const DOOR_X = [-6.7, -3.6, -0.6] as const;
const roomTargets = roomDirectory
  .filter(room => room.kind !== 'player')
  .map(room => ({ ...room, floor: Number(room.unit.slice(0, -1)), x: DOOR_X['ABC'.indexOf(room.unit.at(-1)!)] }));

export const TOWER_BOUNDS = { minX: -8.45, maxX: 8.25, minZ: -5.62, maxZ: 5.35 };
const CORE: AABB[] = [
  [2.55, 2.75, -6, 1],
  [5.36, 5.54, -3.7, 1],
  [-8.8, 2.45, -5.98, -5.5],
  [-8.3, -0.9, -5.5, -4.05],
  [-0.15, 1.65, 1.5, 1.8], // lift jamb and doors
];
const KITCHEN: AABB[] = [...CORE, [-8, -4.76, 2.03, 3.33]];
export function towerColliders(floor: number, open: boolean): AABB[] {
  if (floor === 4) return KITCHEN;
  if (floor !== 12) return CORE;
  return [
    ...CORE,
    [-5.4, -5.2, -5.5, -0.5],
    [-8.6, -7.3, -0.55, -0.35],
    ...(open ? [] : [[-7.3, -5.2, -0.55, -0.35] as AABB]),
  ];
}
export function personFloor(id: keyof typeof PEOPLE, state: Pick<GameState, 'day' | 'minute' | 'life'>) {
  return meetingFloor(id, state.day, state.minute, state.life.partner);
}
const site = (
  id: string,
  kind: Interactable['kind'],
  x: number,
  z: number,
  label: string,
  verb: string,
  extra: Partial<Interactable> = {},
): Interactable => ({ id, kind, x, z, label, verb, area: 'tower', r: 1.75, ...extra });
export function towerTargets(
  floor: number,
  state: Pick<GameState, 'minute' | 'day' | 'life'>,
  plushStage: PlushStage = 'rest',
  deskLampLit = false,
  worldProps: WorldPropState = {},
): Interactable[] {
  const date = houseDate(state.day);
  const list = [site('house-lift', 'house', 0.75, 2.25, 'Passenger lift', 'Call', { room: 'lift' })];
  for (const prop of propsOn(floor)) {
    const target = worldProp(prop);
    list.push(site('prop-' + prop, 'world-prop', target.x, target.z, target.label,
      propVerb(prop, worldProps), { prop, r: PROP_REACH }));
  }
  for (const room of roomTargets) {
    if (room.floor !== floor) continue;
    list.push(site('room-' + room.unit, 'room-visit', room.x, -3.9,
      room.unit + ' · ' + room.title, room.kind === 'household' ? 'Knock' : 'Inspect', { unit: room.unit, r: 1.2 }));
  }
  if (floor === 1) list.push(site('house-street', 'street', -6, 4.8, 'Canopy Quarter', 'Go outside'));
  if (floor === 24) list.push(site('house-roof', 'house', -6, 4.8, 'Roof garden gate', 'Go outside'));
  if (floor === 7)
    list.push(
      site(PILLOW_PLUSH.id, 'pillow-plush', PILLOW_PLUSH.x, PILLOW_PLUSH.z, 'Potted sprout plush', plushVerb(plushStage), { r: PILLOW_PLUSH.reach }),
      site(DESK_LAMP.id, 'desk-lamp', DESK_LAMP.x, DESK_LAMP.z, 'Banker’s lamp', deskLampVerb(deskLampLit), { r: DESK_LAMP.reach }),
      site('flat-bed', 'sleep', -7.15, -3.6, 'Your bed', 'Sleep'),
      site('flat-lease', 'story-item', -4.4, -3.65, 'Lease for Roof 7B', 'Pick up', { storyItem: 'lease' }),
      site('flat-album', 'house', -1.6, -3.65, 'Household album', 'Open', { room: 'album' }),
      site('flat-radio', 'story-item', -7.35, 1, 'Broadcast log', 'Read', { storyItem: 'signal' }),
    );
  if (floor === 4 && hasFourthMugSupper(state.life.festivals)) {
    const label = state.life.fourthMug ? 'Supper table' : 'Blue kitchen mug';
    list.push(site('house-fourth-mug', 'house', -4.35, 2.68, label, 'Inspect', { room: 'fourth-mug' }));
  }
  if (floor === 21)
    list.push(
      site('house-commons', 'house', -4.5, -3.55, 'Residents’ commons', 'Visit', { room: 'commons' }),
    );
  if (floor === 18)
    list.push(site('house-archive', 'house', -4.5, -3.65, 'Archive cabinet', 'Inspect', { room: 'archive' }));
  if (floor === 12 && state.life.archiveOpen)
    list.push(site('house-record', 'house', -6.65, -3.6, 'Tape booth', 'Listen', { room: 'record' }));
  if (floor === date.festival.floor)
    list.push(site('house-fest', 'house', -2, 1.2, date.festival.title, 'Visit', { room: 'festival' }));
  if (hasLandingBoard(floor))
    list.push(site('house-doors', 'house', -5.15, -3.65, 'Landing notices', 'Read', { room: 'doors' }));
  for (const id of NEIGHBORS) {
    if (personFloor(id, state) === floor)
      list.push(
        site('house-' + id, 'neighbor', residentX(id), -1.35, PEOPLE[id].name, 'Talk', { who: id, r: 1.55 }),
      );
  }
  return list;
}
