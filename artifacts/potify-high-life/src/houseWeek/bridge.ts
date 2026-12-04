import * as React from 'react';
import { useFrame } from '@react-three/fiber';
import { game } from '@/game/store';
import { ui, useG } from '@/game/runtime';
import { meetingFloor, STOREY } from '@/game/house';
import { npcSchedule } from '@/game/world';
import { Sheet } from '@/ui/common';
import { createHouseWeek } from './HouseWeek.jsx';
export const houseWeek = createHouseWeek({React,useFrame,game,ui,useG,Sheet,meetingFloor,npcSchedule,storey:STOREY});
