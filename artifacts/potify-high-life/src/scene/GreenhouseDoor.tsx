import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group } from 'three';
import { useUI } from '@/game/runtime';
import { GREENHOUSE_DOOR as door } from '@/game/everydayProps';
import { mat } from './materials';

const painted=mat('#435b4b'), wood=mat('#415248'), brass=mat('#b18c50',.55);
export function GreenhouseDoor() {
  const open=useUI(s=>s.greenhouseDoorOpen);
  const hinge=useRef<Group>(null);
  useFrame((_,dt)=>{
    if(hinge.current){
      const aim=open?Math.PI/2:0;
      hinge.current.rotation.y=window.matchMedia('(prefers-reduced-motion: reduce)').matches?aim:
        MathUtils.damp(hinge.current.rotation.y,aim,15,dt);
    }
  });
  const center=door.width*.5;
  return <group ref={hinge} name="Walk-in greenhouse door" position={[door.hingeX,0,door.z]}>
    {[.035,door.width-.035].map(x=><mesh key={x} position={[x,door.height*.5,0]} material={painted}><boxGeometry args={[.07,door.height,.083]}/></mesh>)}
    {[.064,.66,1.51,door.height-.045].map(y=><mesh key={y} position={[center,y,0]} material={painted}><boxGeometry args={[door.width,.087,.083]}/></mesh>)}
    <mesh position={[center,.348,0]} material={wood}><boxGeometry args={[door.width-.12,.555,.05]}/></mesh>
    <mesh position={[center,1.59,.003]}>
      <boxGeometry args={[door.width-.13,1.79,.027]}/>
      <meshStandardMaterial color="#b3c5ae" transparent opacity={.24} roughness={.35} depthWrite={false}/>
    </mesh>
    <mesh position={[center,1.58,0]} material={painted}><boxGeometry args={[.045,1.79,.08]}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[door.width-.20,1.06,side*.073]} material={brass}><boxGeometry args={[.17,.039,.062]}/></mesh>)}
  </group>;
}
