import { createRoomViews } from '../houseRooms/views.jsx';
import { owenAtTheKitchenTable } from './cast.mjs';
import { currentWeek, nearNeighbor, clock, namesOfDays, weekday, rushNote, regulars } from './week.mjs';

const shirts=['#547669','#aa724e','#516c81','#7b6857','#b18452','#626d81','#8c7552','#586e57','#9b5f51','#668381','#887148','#696382'];
const skins=['#ba8564','#d1aa84','#946846','#dfa981','#9e7053','#b58767','#78513c'];
const hair=['#42382d','#685041','#777068','#423a36','#51382b','#7e6956'];
const breaks={
  'Solberg “Solly” Lindqvist':'“Pass me the radio. There’s a whole quiet song under the static.”',
  'Gideon Brooks':'“If the call bell goes, put this out for me. First quiet minute I’ve had all night.”',
  'Sora Takahashi':'“I had a couple of puffs and finally saw the shape of that fern. Here, look from this side.”',
  'Freya Lindholm':'“That wool needs another hour. Want a little company while the smoke clears?”',
};
const textureColors=new Map();
export function createHouseWeek({ React, useFrame, game, ui, useG, Sheet, meetingFloor, npcSchedule, storey }) {
  const rooms = createRoomViews({ React, game, useG, currentWeek, regulars, nativeLocation });
  function nativeLocation(person,s) {
    if(['mira','moss','jun'].includes(person.id))return npcSchedule(person.id,s.minute,s.day,s.quest.met).place;
    if (person.id === 'inez' || person.id === 'ansel') return 'Canopy House · ' + person.unit;
    const floor=meetingFloor(person.id,s.day,s.minute,s.life.partner);
    return ({1:'Night desk',4:'Common kitchen',7:'Apartment 7B',12:'Listening room',18:'Repair archive',24:'Sky garden'})[floor]+' · '+floor;
  }
  function useTime() {
    useG(s=>s.day);
    useG(s=>Math.floor(s.minute));
    return game.getState();
  }
  function Directory() {
    const [open,setOpen]=React.useState(false);
    const [filter,setFilter]=React.useState('');
    const state=useTime();
    const term=filter.trim().toLowerCase();
    const match=(p)=>!term||(p.name+' '+p.unit).toLowerCase().includes(term);
    const day=namesOfDays[weekday(state.day)];
    const list=open?currentWeek(state).filter(s=>match(s.person)):[];
    return <details className="rounded-xl border-2 border-ink bg-cream p-3 mb-3" onToggle={e=>setOpen(e.currentTarget.open)} data-testid="week-directory">
      <summary className="cursor-pointer font-bold py-2">House routines · {day}</summary>
      {open&&<div>
        <p className="mt-2 text-sm">{day} · {clock(state.minute)}. {rushNote(state.day)||'Market crews share the Wednesday ferry. On Fridays, the workshop collection comes in with the late shift.'}</p>
        <label className="mt-2 block text-sm">Find a neighbor or door
          <input className="mt-1 w-full rounded border border-ink bg-white p-2" type="search" value={filter} onChange={e=>setFilter(e.target.value)}/>
        </label>
        <div className="mt-2 space-y-2">
          {regulars.filter(match).map(p=><div key={p.id}><strong>{p.name} · {p.unit}</strong><p className="text-sm">{nativeLocation(p,state)}. {p.day}</p></div>)}
          {list.map(s=><div key={s.person.name}><strong>{s.person.name} · {s.person.unit}</strong><p className="text-sm">{s.quiet?'Taking a quiet break':s.line} · {s.place}.</p>
          {s.next&&<p className="text-xs">Next · {s.next.time>=1440?namesOfDays[weekday(state.day+Math.floor(s.next.time/1440))]+' ':''}{clock(s.next.time)} · {s.next.place.key.endsWith('Corner')?'out for a quiet break':s.next.place.label}</p>}</div>)}
          {!list.length&&!regulars.some(match)&&<p>No matching neighbor or door.</p>}
        </div>
      </div>}
    </details>;
  }
  function NeighborRead({id}) {
    const state=useTime();
    const n=currentWeek(state)[id];
    if(!n)return null;
    const withOwen=n.seated && n.person.name==='Owen Pritchard';
    const quote=n.quiet?breaks[n.person.name]:withOwen?owenAtTheKitchenTable.line:
      n.key==='queue'?'“You go ahead if you’re walking. We’re waiting for the lift.”':null;
    return <Sheet title={n.person.name} kicker={n.person.work+' · '+n.place} accent="bg-jade" test="week-encounter">
      <p className="text-sm">{withOwen ? owenAtTheKitchenTable.scene : (n.moving?'On the way · ':'')+n.line+'.'}</p>
      {quote&&<p className="mt-3">{quote}</p>}
      <rooms.NeighborConversation key={n.person.name} name={n.person.name} currentStop={n.key} />
    </Sheet>;
  }
  function prompt(state, view, player) {
    const n=nearNeighbor(state,view,player.x,player.z);
    return n?{id:'routine-'+n.index,kind:'week-neighbor',routine:n.index,label:n.person.name,verb:'Say hello',area:n.area,x:n.x,z:n.z,r:1.27}:null;
  }
  // Two instanced meshes share the entire cast and furniture. No per-actor frame
  // subscriptions, label sprites, physics bodies or persistent save entries.
  function People() {
    const boxes=React.useRef(null), rounds=React.useRef(null), pivot=React.useRef(null);
    useFrame(({clock:renderClock})=>{
      const box=boxes.current,round=rounds.current,obj=pivot.current;
      if(!box||!round||!obj)return;
      let nb=0,nr=0;
      const view=ui.get(),state=game.getState();
      const active=view.inGame&&!view.home&&!view.opening;
      function part(shape,x,y,z,w,h,d,color,yaw=0,tilt=0){
        const mesh=shape==='box'?box:round, i=shape==='box'?nb++:nr++;
        obj.position.set(x,y,z);obj.rotation.set(tilt,yaw,0,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();
        mesh.setMatrixAt(i,obj.matrix);
        let tint=textureColors.get(color);
        if(!tint){tint=mesh.material.color.clone().set(color);textureColors.set(color,tint);}
        mesh.setColorAt(i,tint);
      }
      const floorY=view.area==='tower'?(view.floor-1)*storey:0;
      if(active&&view.area==='tower'&&view.floor===4){
        // Owen's oak chair stays by the window even after he goes to bed.
        const x=-7.15,z=.75;
        part('box',x,floorY+.48,z,.70,.11,.69,'#916c43');
        part('box',x,floorY+.86,z-.30,.66,.66,.10,'#a27d52');
        for(const dx of [-.26,.26])for(const dz of [-.23,.23])part('box',x+dx,floorY+.22,z+dz,.078,.45,.08,'#6a4d36');
      }
      if(active)for(const n of currentWeek(state)){
        if(n.hidden||n.area!==view.area||(view.area==='tower'&&n.floor!==view.floor))continue;
        const i=n.index,child=n.person.name==='Pippa Okafor',sc=child?.77:.93+(i%4)*.028;
        const yaw=n.seated?0:n.yaw,sin=Math.sin(yaw),cos=Math.cos(yaw);
        const wave=n.moving?Math.sin(renderClock.elapsedTime*7.2+i)*.36:0;
        const coat=shirts[i%shirts.length],skin=skins[(i*3)%skins.length],cap=hair[i%hair.length];
        function body(shape,x,y,z,w,h,d,c,tilt=0){
          part(shape,n.x+sc*(x*cos+z*sin),floorY+y*sc,n.z+sc*(z*cos-x*sin),w*sc,h*sc,d*sc,c,yaw,tilt);
        }
        const waist=n.seated?.58:.79;
        for(const side of [-1,1]){
          if(n.seated){
            body('box',side*.14,.52,.13,.21,.20,.42,'#46524a');
            body('box',side*.14,.29,.29,.19,.40,.19,'#46524a');
            body('box',side*.14,.10,.34,.22,.18,.31,'#40372d');
          }else{
            body('box',side*.14,.45,side*wave*.18,.21,.62,.23,'#46524a',side*wave);
            body('box',side*.14,.11,side*wave*.40+.04,.23,.17,.32,'#41362e',side*wave*.45);
          }
        }
        body('sphere',0,waist+.25,0,.35,.43,.25,coat);
        body('box',0,waist-.01,0,.48,.19,.36,'#495148');
        for(const side of [-1,1]){
          body('box',side*.31,waist+.22,0,.17,.37,.20,coat,-side*wave);
          body('sphere',side*.31,waist+.03,.038-side*wave*.18,.086,.117,.087,skin);
        }
        body('sphere',0,waist+.85,0,.254,.315,.238,skin);
        body('sphere',0,waist+1.02,-.045,.26,.19,.245,cap);
        for(const side of [-1,1])body('box',side*.095,waist+.88,.220,.045,.047,.022,'#352d29');
        body('sphere',0,waist+.818,.232,.045,.05,.053,skin);
        if(i%3===0){body('box',0,waist+1.09,.025,.54,.09,.49,coat);}
        if(n.seated){body('box',0,.86,.36,.43,.030,.29,'#decfab',-.24);}
        if(n.quiet && breaks[n.person.name]){
          body('box',.325,waist+.055,.132,.035,.036,.13,'#ebdfc1');
          body('box',.325,waist+.055,.203,.033,.030,.018,'#a16d47');
        }
      }
      for(const [mesh,count] of [[box,nb],[round,nr]]){
        mesh.count=count;
        if(count){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
      }
    });
    return <group name="Canopy House weekly routines">
      <group ref={pivot}/>
      <instancedMesh ref={boxes} args={[undefined,undefined,768]} count={0} frustumCulled={false} name="Weekly workwear and furniture">
        <boxGeometry args={[1,1,1]}/><meshLambertMaterial color="#ffffff"/>
      </instancedMesh>
      <instancedMesh ref={rounds} args={[undefined,undefined,384]} count={0} frustumCulled={false} name="Weekly neighbor figures">
        <sphereGeometry args={[1,8,6]}/><meshLambertMaterial color="#ffffff"/>
      </instancedMesh>
    </group>;
  }
  return { rooms, Directory, NeighborRead, People, prompt };
}
