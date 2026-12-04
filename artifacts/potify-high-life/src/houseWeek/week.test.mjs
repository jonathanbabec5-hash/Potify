import test from 'node:test';
import assert from 'node:assert/strict';
import {residents, regulars, sample, lobbyPace, guestAtCounter, weekday, stopsFor, nearNeighbor} from './week.mjs';
const units='2A 5B 8C 14A 17B 20A 3B 6B 9A 9B 9C 10A 10B 10C 11A 13A 13B 13C 15A 16A 16B 16C 19A 19B 19C 20B 22A 22B 22C 23A'.split(' ');
const ui={area:'tower',floor:1,home:null,inGame:true};
const at=(name,d,m)=>sample(d,m).find(p=>p.person.name===name);
test('every inhabited plaque and every named housemate is assigned once',()=>{
  assert.equal(residents.length,37);assert.equal(regulars.length,8);
  assert.equal(new Set([...residents,...regulars].map(p=>p.name)).size,45);
  assert.deepEqual([...new Set(residents.filter(p=>!p.host).map(p=>p.unit))].sort(),units.sort());
  for(const [unit,n] of [['2A',2],['9A',2],['10C',2],['13C',2],['19A',2],['20A',2]])assert.equal(residents.filter(p=>p.unit===unit).length,n);
  assert.equal(residents.filter(p=>p.host).length,1);
});
test('40-day season cycle and 7-day weeks continue independently through year two',()=>{
  for(const d of [1,7,10,40,41,80,281])assert.equal(weekday(d+7),weekday(d));
  assert.notEqual(weekday(41),weekday(1));
  for(const d of [1,3,4,5,8,15,35,41,81]){
    for(const minute of [0,4.7,241,649,998,1155,1439.99]){
      const people=sample(d,minute);assert.equal(people.length,37);
      for(const n of people){assert.ok(n.place&&n.line&&Number.isFinite(n.x)&&Number.isFinite(n.z));assert.ok(n.next.time>minute);}
    }
  }
});
test('deckhand physically leaves, crosses the lobby, goes offsite and returns from the far edge late',()=>{
  const journey=(d,start,end)=>Array.from({length:(end-start)*4},(_,i)=>at('Declan Byrne',d,start+i/4));
  const out=journey(1,280,326),back=journey(1,1245,1290);
  for(const trip of [out,back]){
    assert.ok(trip.some(n=>n.floor===11&&!n.hidden&&n.moving));
    assert.ok(trip.some(n=>n.place==='Passenger lift'));
    assert.ok(trip.some(n=>n.floor===1&&!n.hidden&&n.moving));
    assert.ok(trip.some(n=>n.area==='town'&&n.x>108&&!n.hidden));
    assert.ok(trip.at(-1).hidden);
  }
  assert.equal(out.at(-1).key,'off');assert.equal(back.at(-1).key,'home');
  assert.ok(at('Nadia Chen',2,180).hidden);assert.equal(at('Nadia Chen',2,180).key,'off');
});
test('a fixed seat, private breaks, and a visitor retain their own rules',()=>{
  const a=at('Owen Pritchard',2,540),b=at('Owen Pritchard',5,1070);
  assert.ok(a.seated&&b.seated);assert.deepEqual([a.floor,a.x,a.z],[b.floor,b.x,b.z]);
  const corners=new Set();
  for(let d=1;d<=14;d++){
    for(let m=0;m<1440;m+=5){
      const s=sample(d,m);
      assert.ok(s.some(n=>n.quiet&&!n.hidden),'Quiet break '+d+'/'+m);
      assert.ok(!s.some(n=>n.person.name==='Pippa Okafor'&&n.quiet));
    }
    const n=at('Sora Takahashi',d,590);
    corners.add(n.place);
    assert.deepEqual(n,at('Sora Takahashi',d,590));
    assert.equal(at('Oona',d,620).hidden,![1,4].includes(weekday(d)));
  }
  assert.ok(corners.size>=3);
});
test('crowds collect twice a week, slow people locally, and leave the lift and bypass open',()=>{
  for(const [day,minute] of [[3,1016],[5,1040],[10,1016],[12,1040]]){
    const s={day,minute},q=sample(day,minute).filter(p=>p.key==='queue'&&!p.moving&&!p.hidden);
    assert.ok(q.length>=10);assert.equal(new Set(q.map(p=>p.x+','+p.z)).size,q.length);
    assert.equal(lobbyPace(s,ui,q[2].x,q[2].z),.68);
    assert.equal(lobbyPace(s,ui,.75,2.2),1);assert.equal(lobbyPace(s,ui,-3,4.4),1);
    assert.equal(lobbyPace(s,{...ui,floor:7},q[2].x,q[2].z),1);
  }
  assert.ok(!sample(2,1016).some(n=>n.key==='queue'));
  assert.equal(nearNeighbor({day:2,minute:540},{...ui,home:'tessa'},-7.15,.75),null);
});
test('festival guests and the two legacy quest contacts have definite windows',()=>{
  for(const [d,m,n,f] of [[4,650,'Linnea Berg',24],[14,440,'Mireille Laurent',12],[24,650,'June Patel',4],[34,650,'Mateo Silva',18]])assert.equal(at(n,d,m).floor,f);
  assert.ok(guestAtCounter('inez',390)&&!guestAtCounter('inez',1170));
  assert.ok(guestAtCounter('ansel',330)&&!guestAtCounter('ansel',1200));
  for(const p of residents)for(let d=1;d<=80;d++){
    const times=stopsFor(p,d).map(r=>r[0]);
    assert.equal(new Set(times).size,times.length,p.name+' on day '+d);
  }
});
