export const dog = {
  id: 'roof-companion', kind: 'roof-companion', area: 'roof',
  label: 'Rooftop companion', verb: 'Pet dog', x: 7.45, z: 7.35, r: 1.5,
} as const;

export const dogBounds: [number, number, number, number] =
  [dog.x - .34, dog.x + .42, dog.z - .53, dog.z + .66];

export function canPet(area: string, x: number, z: number) {
  return area === dog.area && Math.hypot(x - dog.x, z - dog.z) < dog.r;
}

export const petMessage = 'The dog leans into your palm. The fur behind one ear is still warm from the sun.';
