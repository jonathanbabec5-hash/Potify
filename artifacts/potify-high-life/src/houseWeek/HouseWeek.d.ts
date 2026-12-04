import type { ComponentType } from 'react';
import type { game } from '@/game/store';
import type { ui, Interactable } from '@/game/runtime';
export function createHouseWeek(bindings: {
  React: typeof import('react');
  useFrame: typeof import('@react-three/fiber').useFrame;
  game: typeof game;
  ui: typeof ui;
  useG: typeof import('@/game/runtime').useG;
  Sheet: typeof import('@/ui/common').Sheet;
  meetingFloor: typeof import('@/game/house').meetingFloor;
  npcSchedule: typeof import('@/game/world').npcSchedule;
  storey: number;
}): {
  rooms: {
    Directory: ComponentType;
    DoorVisit: ComponentType<{ unit: string }>;
    NeighborConversation: ComponentType<{ name: string; currentStop?: string }>;
  };
  People: ComponentType;
  Directory: ComponentType;
  NeighborRead: ComponentType<{id:number}>;
  prompt(s:ReturnType<typeof game.getState>, view:ReturnType<typeof ui.get>, player:{x:number;z:number}):Interactable|null;
};
