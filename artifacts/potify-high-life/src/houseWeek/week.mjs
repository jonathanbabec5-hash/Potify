import { residents, namesOfDays, regulars, guestAtCounter, relief, festivalGuests } from './cast.mjs';
export { residents, regulars, namesOfDays, guestAtCounter };
export const weekday = day => ((day - 1) % 7 + 7) % 7;
export const clock = minute => [Math.floor(minute / 60) % 24, Math.floor(minute % 60)].map(n => String(n).padStart(2,'0')).join(':');
const minutes = time => Number(time.slice(0,2))*60 + Number(time.slice(3));
export const rushNote = day => weekday(day) === 2 ? 'Wednesday · The canal market closes together. The stall crews share the afternoon ferry, then carry the empty crates upstairs.' : weekday(day) === 4 ? 'Friday · The last workshop collection comes in with the ferry. June takes the mending baskets while the late shift waits for the lift.' : '';
const quietCorners = ['skyCorner','listeningCorner','commonsCorner','archiveCorner'];
const labels = { home:'At home', off:'Beyond the Quarter', lobby:'Night desk · 1', queue:'Lift queue · 1', kitchen:'Common kitchen · 4', chair:'Window chair · 4',chairside:'Kitchen table · 4',office:'Tally office doorstep · 5',archive:'Repair archive · 18',sky:'Sky garden · 24',commons:'Residents’ commons · 21',listening:'Listening room · 12',pier:'Canal walk · Quarter',market:'Green Exchange · Quarter',skyCorner:'East sky-garden rail · 24',listeningCorner:'Window above the listening landing · 12',commonsCorner:'Commons window seat · 21',archiveCorner:'Archive end window · 18' };
const anchor = (floor,x,z) => ({ floor,x,z,area:floor===0?'town':'tower' });
const spots = {
  lobby:anchor(1,-6,1.75), kitchen:anchor(4,-5,1.8), chair:anchor(4,-7.15,0.75),chairside:anchor(4,-6.25,1.65),
  office:anchor(5,-6.7,-3.55), archive:anchor(18,-4.6,1.55),sky:anchor(24,-4.8,1.85),
  commons:anchor(21,-4.6,1.7), listening:anchor(12,-3.5,1.35), pier:anchor(0,101,11.8),market:anchor(0,91,-5.10),
  skyCorner:anchor(24,-8.0,3.15), listeningCorner:anchor(12,-7.8,2.25), commonsCorner:anchor(21,-8,3.25), archiveCorner:anchor(18,-7.8,3.10),
  off:anchor(0,116,13.35),
};
const visits = new Map();
const dayCache = new Map();
function quietSpot(index,day) {
  // One place for a whole break. Reloading, checking the map and changing floors
  // never reroll the location. Different neighbors visit different corners.
  let seed = (Math.imul(day + 23,2654435761) ^ Math.imul(index+97,1597334677)) >>> 0;
  seed = Math.imul(seed ^ (seed >>> 16),2246822507) >>> 0;
  const publicEvent = festivalFor(day);
  const choices = publicEvent ? quietCorners.filter(k => spots[k].floor !== spots[publicEvent.place].floor) : quietCorners;
  return choices[((seed ^ (seed >>> 13)) >>> 0) % choices.length];
}
const slotOffsets = [[0,0],[1,0],[-1,0],[0,1],[1,1],[-1,1],[2,0],[2,1],[-2,0],[-2,1],[0,-1],[1,-1]];
export function location(person,key,day,index) {
  const unit = person.host || person.unit;
  if(key==='quiet') key=quietSpot(index,day);
  if(key==='home'||key==='landing'){
    const x = {A:-6.7,B:-3.6,C:-.6}[unit.slice(-1)];
    return {...anchor(parseInt(unit,10),x,key==='home'?-3.60:-3.4),key,label:key==='home'?'Home · '+unit:'Landing · '+unit,hidden:key==='home'};
  }
  if(key==='queue'){
    const slot=person.rush;
    return {...anchor(1,-1.30-(slot%7)*.86,2.63+Math.floor(slot/7)*.93),key,label:labels.queue};
  }
  const fixed=spots[key];
  if(!fixed)throw Error('Unknown weekly stop '+key);
  // A permanent seat and the small quiet corners have a single anchor.
  const stagger=['lobby','kitchen','archive','sky','commons','listening','pier','market'].includes(key);
  const [dx,dz] = stagger ? slotOffsets[index%slotOffsets.length] : [0,0];
  return {...fixed,x:fixed.x+dx*.69,z:fixed.z+dz*.70,key,label:labels[key],hidden:key==='off'};
}
function festivalFor(day){
  if(day<1 || (day-1)%10<3 || (day-1)%10>5)return null;
  return festivalGuests[Math.floor((day-1)/10)%4];
}
export function stopsFor(person,day){
  const dow=weekday(day);
  if(person.visitDays && !person.visitDays.includes(dow))return [];
  let rows=[...(dow>=5 && person.weekend ? person.weekend : person.day)];
  const rest=relief[person.name];
  if(rest?.days.includes(dow))rows=[...rest.rows];
  if(dow===1 && person.tuesday)rows.push(...person.tuesday);
  if(dow===4 && person.friday)rows.push(...person.friday);
  if(person.rush!==undefined && (dow===2 || dow===4)){
    const start=dow===2?16*60+27:16*60+51;
    const arrival=start+person.rush*.85;
    rows=rows.filter(([time])=>minutes(time)<14*60 || minutes(time)>=19*60);
    rows.push(['14:00','off',dow===2?'Working the canal market collection':'Helping close the Friday workshops'],
      [clock(arrival),'queue',dow===2?'Waiting with the market crew for the next lift':'Coming home with the Friday collection'],
      [clock(start+39+person.rush*1.15),'home','Taking the lift home with the last load']);
  }
  const festival=festivalFor(day);
  if(festival?.names.includes(person.name)){
    const start=festival.place==='listening'?360:600, end=start+240;
    const ordinary=[...rows].sort((a,b)=>minutes(a[0])-minutes(b[0]));
    const resume=ordinary.filter(row=>minutes(row[0])<=end).at(-1)||['','home','Taking a break at home'];
    rows=rows.filter(row=>minutes(row[0])<start-15||minutes(row[0])>end);
    rows.push([clock(start-15),festival.place,festival.line],[clock(end),resume[1],resume[2]]);
  }
  return rows.sort((a,b)=>minutes(a[0])-minutes(b[0]));
}
function waypoint(area,floor,x,z){return {area,floor,x,z};}
const liftHall=f=>waypoint('tower',f,.75,2.58);
const car=f=>waypoint('tower',f,.75,.78);
const streetDoor=waypoint('tower',1,-6,5.10);
const townDoor=waypoint('town',0,80,13.15);
function hallPath(a,b){
  // Approach the south-facing lift opening from the hall. Walk around the
  // west jamb rather than drawing a diagonal through the back of the cabin.
  if(a===b)return [a];
  const hallZ=2.48;
  const points=[a];
  if(a.z<hallZ && a.x>.2 && a.x<1.35)points.push(liftHall(a.floor));
  else if(a.z<hallZ){
    const x=Math.min(a.x,-1.15);
    points.push(waypoint('tower',a.floor,x,a.z),waypoint('tower',a.floor,x,hallZ));
  }
  if(b.z<hallZ && b.x>.2 && b.x<1.35)points.push(liftHall(b.floor));
  else if(b.z<hallZ){
    const x=Math.min(b.x,-1.15);
    points.push(waypoint('tower',b.floor,x,hallZ),waypoint('tower',b.floor,x,b.z));
  }
  points.push(b);
  return points;
}
function townPath(a,b) {
  // The south towpath skirts the tree rows. The Exchange leg uses the clear
  // east frontage and never cuts through the café or the market buildings.
  const access=p=>p.z<0?[p,waypoint('town',0,98.3,p.z),waypoint('town',0,98.3,13.35)]:[p,waypoint('town',0,p.x,13.35)];
  return [...access(a),...access(b).reverse()];
}
function crossFloors(a,b){
  if(a.floor===b.floor)return hallPath(a,b);
  return [...hallPath(a,car(a.floor)),...hallPath(car(b.floor),b)];
}
function route(a,b) {
  if(a.key===b.key && a.x===b.x && a.z===b.z)return [];
  if(a.area==='town' && b.area==='town')return townPath(a,b);
  if(a.area==='tower' && b.area==='tower')return crossFloors(a,b);
  if(a.area==='tower')return [...crossFloors(a,streetDoor),...townPath(townDoor,b)];
  return [...townPath(a,townDoor),...crossFloors(streetDoor,b)];
}
function trip(from,to){
  const key=[from.floor,from.x,from.z,to.floor,to.x,to.z].join('/');
  if(visits.has(key))return visits.get(key);
  const path=route(from,to),segments=[];
  let duration=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],lift=a.floor!==b.floor&&a.area===b.area;
    const crossing=a.area!==b.area;
    const length=Math.hypot(b.x-a.x,b.z-a.z);
    const span=lift?1.3+Math.abs(b.floor-a.floor)*.12:crossing?.35:length*(a.area==='town'?.20:.53);
    if(span<.01)continue;
    segments.push({a,b,start:duration,end:duration+span,hidden:lift||crossing,lift});
    duration+=span;
  }
  const result={segments,duration};visits.set(key,result);return result;
}
function buildDay(day) {
  if(dayCache.has(day))return dayCache.get(day);
  const result=residents.map((p,i)=>{
    const entries=[];
    // A night worker's last departure belongs to yesterday; peek back a
    // full week as Oona only calls twice a week.
    for(let d=day-(p.visitDays?7:2);d<=day+(p.visitDays?7:1);d++){
      for(const [time,k,line] of stopsFor(p,d))entries.push({time:(d-day)*1440+minutes(time),place:location(p,k,d,i),line});
    }
    return entries;
  });
  if(dayCache.size>3)dayCache.clear();
  dayCache.set(day,result);return result;
}
export function sample(day,minute){
  const schedules=buildDay(day);
  return residents.map((person,index)=>{
    const entries=schedules[index];
    let lo=0,hi=entries.length;
    while(lo<hi){const mid=(lo+hi)>>1;if(entries[mid].time<=minute)lo=mid+1;else hi=mid;}
    const at=entries[lo-1], before=entries[lo-2]||at, next=entries[lo];
    const to=at.place;
    const elapsed=minute-at.time;
    const journey=trip(before.place,to);
    const s=elapsed<journey.duration && journey.segments.find(seg=>elapsed<seg.end);
    const state={person,index,to,line:at.line,next,place:to.label,...to,moving:false,seated:to.key==='chair',quiet:to.key.endsWith('Corner'),yaw:.28+index%3*.42};
    if(s){
      const t=(elapsed-s.start)/(s.end-s.start);
      return {...state,x:s.a.x+(s.b.x-s.a.x)*t,z:s.a.z+(s.b.z-s.a.z)*t,area:s.a.area,floor:s.a.floor,
        yaw:Math.atan2(s.b.x-s.a.x,s.b.z-s.a.z),moving:true,seated:false,quiet:false,hidden:s.hidden,
        place:s.hidden?(s.lift?'Passenger lift':'Street entrance'):s.a.area==='town'?'Walking through the Quarter':'Hallway · '+s.a.floor};
    }
    return state;
  });
}
let lastDay, lastMinute, lastSample;
// Share the same simulation snapshot between rendering, labels and movement.
export function currentWeek(state){
  if(state.day!==lastDay||state.minute!==lastMinute){
    lastDay=state.day;lastMinute=state.minute;lastSample=sample(lastDay,lastMinute);
  }
  return lastSample;
}
export function lobbyPace(state,ui,x,z){
  if(ui.home||ui.area!=='tower'||x>-.6||x< -7.65||z<1.95||z>3.98)return 1;
  if(!rushNote(state.day))return 1;
  const start=weekday(state.day)===2?987:1011;
  if(state.minute<start||state.minute>start+92)return 1;
  const near=currentWeek(state).some(p=>{
    if(p.hidden||p.floor!==ui.floor||p.person.rush===undefined)return false;
    const passing=p.key==='queue'||(p.key==='home'&&p.moving);
    return passing&&Math.hypot(x-p.x,z-p.z)<1;
  });
  return near?(ui.floor===1?.68:.84):1;
}
export function nearNeighbor(state,ui,x,z){
  if(ui.home||ui.opening||!ui.inGame)return null;
  let best,range=1.27;
  for(const p of currentWeek(state)){
    if(p.hidden||p.area!==ui.area||(p.area==='tower'&&p.floor!==ui.floor))continue;
    const d=Math.hypot(x-p.x,z-p.z);
    if(d<range){best=p;range=d;}
  }
  return best;
}
