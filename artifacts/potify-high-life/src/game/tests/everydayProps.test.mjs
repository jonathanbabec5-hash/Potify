import assert from 'node:assert/strict';
import test from 'node:test';
import { canCloseGreenhouseDoor, canReachGreenhouseDoor, greenhouseDoorVerb, nextPlushStage, canReachPlush, plushVerb, CLOSED_GREENHOUSE_DOOR } from '../everydayProps.ts';

test('a resident in the greenhouse threshold cannot close the door onto themselves',()=>{
  assert.equal(canCloseGreenhouseDoor(7,-2.15),false);
  assert.equal(greenhouseDoorVerb(true,7,-2.15),'Step clear to close');
  for(const z of [-3,-1.3]){
    assert.ok(canReachGreenhouseDoor(7,z));
    assert.equal(greenhouseDoorVerb(true,7,z),'Close');
    assert.equal(greenhouseDoorVerb(false,7,z),'Open');
  }
  assert.deepEqual(CLOSED_GREENHOUSE_DOOR.map(x=>+x.toFixed(2)),[6,8,-2.22,-2.08]);
});
test('the pillow plush has one reversible interaction loop',()=>{
  let s='rest';
  for (const verb of ['Pick up','Turn over','Set down']) { assert.equal(plushVerb(s),verb); s=nextPlushStage(s); }
  assert.equal(s,'rest');
  assert.equal(canReachPlush(-7.88,-3.56),true);
  assert.equal(canReachPlush(-4.4,-3.65),false);
});
