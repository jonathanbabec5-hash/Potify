export const roomDirectory: readonly {
  unit: string;
  kind: 'player' | 'closed' | 'service' | 'native' | 'household';
  title: string;
  names: string[];
  detail: string;
}[];
