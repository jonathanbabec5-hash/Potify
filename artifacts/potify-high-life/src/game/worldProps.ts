/** Static hallway props; none are carried, sold, or recorded in the save. */
export type PropFloor = number | 'R';
export type PropShape = 'keys'|'basket'|'kettle'|'lamp'|'glass'|'gauge'|'latch'|'deck'|'bell'|'crate'|'chime'|'planter';
type PropSpec = {
  floor:PropFloor; x:number; z:number;
  /** Optional mesh offset from the action point, for fixtures on a counter or wall. */
  mesh?:readonly [number,number,number];
  shape:PropShape; label:string; anchor:string;
  verb:string; text:string;
  engaged?:{verb:string;text:string};
  cue?:'latch'|'click';
};
export const WORLD_PROPS={
  deskBell:{floor:1,x:-2.1,z:-3.4,mesh:[0,1.28,-1.26],shape:'bell',label:'Night desk bell',anchor:'Tessa’s night desk',verb:'Ring bell',text:'One small note hangs over the pigeonholes. Nobody needs to come running.'},
  rejectKeys:{floor:2,x:-7.9,z:-2.9,mesh:[-.57,1.18,0],shape:'keys',label:'Old key ring',anchor:'Beside Bram and Pippa’s 2A',verb:'Jingle keys',text:'Three teeth catch the light. The flattest key makes the deepest rattle.'},
  breadCrate:{floor:2,x:.5,z:-3.65,mesh:[.25,.03,-1.1],shape:'crate',label:'Bread crate',anchor:'Outside the parcel alcove at 2C',verb:'Lift lid',text:'The lid squeaks. A cloth keeps the sharp smell of crust and yeast from escaping all at once.'},
  shiftLamp:{floor:3,x:-7.9,z:-.5,mesh:[-.54,.75,0],shape:'lamp',label:'Landing lamp',anchor:'Tessa’s landing on 3',verb:'Switch on',text:'Warm light catches the scuffs beside the stairs.',engaged:{verb:'Switch off',text:'The shade goes dark. The scuffs are still there if you look.'},cue:'latch'},
  supperKettle:{floor:4,x:-4.4,z:-3.35,mesh:[0,1.03,-.95],shape:'kettle',label:'Supper kettle',anchor:'Common kitchen counter',verb:'Warm kettle',text:'The handle warms first. A few small bubbles tick against the lid.',engaged:{verb:'Let kettle cool',text:'The steam thins until there’s only a bead of water under the spout.'},cue:'click'},
  mendingBasket:{floor:5,x:-2.3,z:-3.25,mesh:[0,.04,-1.17],shape:'basket',label:'Mending basket',anchor:'Beside Clara’s 5B',verb:'Feel patch',text:'The dark patch feels rough in one direction and smooth in the other.'},
  proofGlass:{floor:6,x:-7.85,z:.3,mesh:[-.56,1.42,0],shape:'glass',label:'Press-side window',anchor:'Inez’s landing on 6',verb:'Tap glass',text:'The inner pane gives a short, dry note. The outer one hardly answers.'},
  aerialLatch:{floor:8,x:-7.9,z:-.75,mesh:[-.56,1.17,0],shape:'latch',label:'Landing sash catch',anchor:'Floor 8 canal window, separate from Solly’s plaque and Mira’s board',verb:'Test latch',text:'The sash gives half a finger’s width before the catch holds.',cue:'latch'},
  parcelClip:{floor:10,x:-7.9,z:.4,mesh:[-.55,1.07,0],shape:'latch',label:'Parcel clip',anchor:'Mei-Ling’s landing on 10',verb:'Press clip',text:'A stripe of bare brass shows where years of thumbs have worn through the paint.',cue:'click'},
  feltStop:{floor:11,x:-7.9,z:-.65,mesh:[-.54,.29,0],shape:'latch',label:'Felt doorstop',anchor:'Workshop landing outside 11B',verb:'Press felt',text:'The felt springs back slowly. It takes the sting out of the door on the last inch.'},
  stereoDeck:{floor:12,x:-1,z:-3.35,mesh:[0,1.16,-1.27],shape:'deck',label:'Stereo deck',anchor:'Listening Room counter, away from the tuning fork and tape booth',verb:'Switch deck on',text:'The dial glows amber. The volume is turned all the way down.',engaged:{verb:'Switch deck off',text:'The amber scale goes out, one end before the other.'},cue:'click'},
  fernPress:{floor:13,x:-7.9,z:.3,mesh:[-.50,.7,0],shape:'crate',label:'Fern press',anchor:'Sora’s landing on 13',verb:'Feel straps',text:'The straps have gone stiff with age. A fern tip shows between the blotters.'},
  foldedFlats:{floor:14,x:-7.9,z:-.9,mesh:[-.52,.04,0],shape:'crate',label:'Market basket stack',anchor:'Near the 14C alcove, separate from the returns board',verb:'Test weave',text:'One willow strand flexes beneath your thumb. The rest hold firm.'},
  hallBarometer:{floor:15,x:2,z:-1.8,mesh:[.53,1.48,0],shape:'gauge',label:'Brass barometer',anchor:'Yusuf and Ansel’s landing, by the lift',verb:'Check barometer',text:'A pencil tick marks yesterday. The needle sits just to its left.'},
  dyeSwatch:{floor:16,x:-7.9,z:.35,mesh:[-.55,1.01,0],shape:'basket',label:'Dye swatches',anchor:'Freya’s landing on 16',verb:'Rub cloth',text:'The green looks brown until you turn it toward the canal.'},
  hingePlate:{floor:17,x:-7.9,z:-1.35,mesh:[-.54,1.01,0],shape:'latch',label:'Spare hinge',anchor:'Kaito’s landing on 17, not the rooftop brass pin',verb:'Flex hinge',text:'It moves cleanly until the last turn, then gives one dry squeak.',cue:'latch'},
  benchVise:{floor:18,x:-2.25,z:-3.37,mesh:[0,1.28,-1.23],shape:'latch',label:'Bench vise',anchor:'Jax’s Repair Archive counter, clear of the cabinet',verb:'Turn vise',text:'The screw turns easily. Somebody pencilled a mark at the useful width.',cue:'click'},
  copingGlass:{floor:19,x:-7.9,z:.29,mesh:[-.56,1.42,0],shape:'glass',label:'Birdwatchers’ window',anchor:'The Finches’ landing on 19',verb:'Cup hands to glass',text:'Your hands cut the reflection. A feather is snagged on the far coping stone.'},
  lavenderBasket:{floor:20,x:-7.9,z:.35,mesh:[-.54,.75,0],shape:'basket',label:'Lavender basket',anchor:'Outside Camille’s landing',verb:'Squeeze sachet',text:'The dry buds crackle through the cloth. The scent stays on a fingertip.'},
  commonsThermos:{floor:21,x:-3.15,z:-3.35,mesh:[0,1.01,-.93],shape:'kettle',label:'Commons thermos',anchor:'Commons counter, separate from the First Roots cabinet',verb:'Feel thermos',text:'The stopper is still warm. Somebody wrapped the body in a strip of old towel.'},
  ferryWatch:{floor:22,x:-7.9,z:.32,mesh:[-.53,1.35,0],shape:'gauge',label:'Spare ferry clock',anchor:'Arthur’s landing on 22',verb:'Listen to clock',text:'The second hand gives two close ticks before it crosses the top.'},
  lanternRack:{floor:23,x:-7.9,z:.35,mesh:[-.54,.95,0],shape:'lamp',label:'Spare lantern',anchor:'Mateo’s landing on 23',verb:'Light lantern',text:'A thumbprint shows on the amber glass as it warms.',engaged:{verb:'Douse lantern',text:'The glass holds its warmth a little longer than the light.'},cue:'latch'},
  skyChime:{floor:24,x:-7.85,z:-.57,mesh:[-.52,1.48,0],shape:'chime',label:'Wind chime',anchor:'Sky garden canal window, away from the bench errands',verb:'Brush chime',text:'The shortest tube rings first. You feel the next note in the hook before you hear it.'},
  herbTrough:{floor:'R',x:-8.35,z:1.85,mesh:[-.68,.04,0],shape:'planter',label:'Kitchen herb trough',anchor:'Roof lodge path, clear of the grow beds',verb:'Brush herbs',text:'A stray rosemary needle springs back, smelling like the warmth held in the paving.'},
} as const satisfies Record<string,PropSpec>;
export type WorldPropId=keyof typeof WORLD_PROPS;
export type WorldPropState=Partial<Record<WorldPropId,true>>;
export const WORLD_PROP_IDS=Object.keys(WORLD_PROPS) as WorldPropId[];
export const worldProp=(id:WorldPropId):PropSpec=>WORLD_PROPS[id];
const byFloor=new Map<PropFloor,WorldPropId[]>();
for(const id of WORLD_PROP_IDS){
  const floor=worldProp(id).floor;
  const list=byFloor.get(floor);
  if(list)list.push(id);else byFloor.set(floor,[id]);
}
export const propsOn=(floor:PropFloor):readonly WorldPropId[]=>byFloor.get(floor)??[];
export const PROP_REACH=.94;
export const propVerb=(id:WorldPropId,state:WorldPropState)=>
  (state[id]?worldProp(id).engaged?.verb:undefined)??worldProp(id).verb;

export function operateProp(id:WorldPropId,state:WorldPropState){
  const p=worldProp(id);
  if(!p.engaged)return {state,text:p.text,cue:p.cue};
  if(!state[id])return {state:{...state,[id]:true} as WorldPropState,text:p.text,cue:p.cue};
  const next={...state};
  delete next[id];
  return {state:next,text:p.engaged.text,cue:p.cue};
}
