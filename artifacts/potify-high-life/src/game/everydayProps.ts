/** Shared coordinates for mesh, prompt and collision. Session-only props, not quests. */
export const GREENHOUSE_DOOR = { id:'greenhouse-door', x:7, z:-2.15, reach:1.31, hingeX:6.065, width:1.87, height:2.53 } as const;
const {x,z}=GREENHOUSE_DOOR;
export const CLOSED_GREENHOUSE_DOOR:[number,number,number,number]=[x-1,x+1,z-.07,z+.07];
export const canCloseGreenhouseDoor=(px:number,pz:number)=>Math.abs(px-x)>1.36||Math.abs(pz-z)>.45;
export const canReachGreenhouseDoor=(px:number,pz:number)=>Math.hypot(px-x,pz-z)<GREENHOUSE_DOOR.reach;
export const greenhouseDoorVerb=(open:boolean,px:number,pz:number)=>open?(canCloseGreenhouseDoor(px,pz)?'Close':'Step clear to close'):'Open';

export type PlushStage='rest'|'lifted'|'turned';
export const PILLOW_PLUSH={id:'flat-pillow-plush',x:-7.88,z:-3.56,reach:1.02} as const;
export const plushVerb=(s:PlushStage)=>s==='rest'?'Pick up':s==='lifted'?'Turn over':'Set down';
export const nextPlushStage=(stage:PlushStage):PlushStage=>stage==='rest'?'lifted':stage==='lifted'?'turned':'rest';
export const canReachPlush=(px:number,pz:number)=>Math.hypot(px-PILLOW_PLUSH.x,pz-PILLOW_PLUSH.z)<PILLOW_PLUSH.reach;
