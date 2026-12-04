/** The bankers lamp on the left of the 7B desk. Coordinates are per storey. */
export const DESK_LAMP = {
  id: 'flat-desk-lamp', floor: 7, x: -5.45, z: -3.85, reach: 1.13,
  shadeX: -5.04, shadeZ: -4.93,
} as const;
export const deskLampVerb = (lit: boolean) => lit ? 'Switch off' : 'Switch on';

export function canReachDeskLamp(x: number, z: number) {
  return Math.hypot(x - DESK_LAMP.x, z - DESK_LAMP.z) < DESK_LAMP.reach;
}
