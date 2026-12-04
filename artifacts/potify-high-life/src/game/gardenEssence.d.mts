import type { GameState } from './store.ts';
type Choice = {id:string;label:string;response?:string};
type Step = {id:string;floor:number;place:string;title:string;action:string;speaker:string;line:string;choices?:Choice[]};
export const STEPS: readonly Step[];
export const ESSENCE_DONE: number;
export function essenceStage(value:unknown):number;
export function essenceHere(state:GameState,station?:string):Step|null;
export function advanceEssence(state:GameState,station:string,choice?:string):number|null;
