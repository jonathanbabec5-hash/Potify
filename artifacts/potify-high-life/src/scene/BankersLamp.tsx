import { useMemo } from 'react';
import { Object3D } from 'three';
import { DESK_LAMP } from '@/game/deskLamp';

/** A small practical light, with no shadow pass or full-room lighting change. */
export function BankersLamp({lit}: {lit:boolean}) {
  const target=useMemo(()=>{
    const o=new Object3D();
    o.position.set(DESK_LAMP.shadeX+.31,1.025,DESK_LAMP.shadeZ+.18);
    return o;
  },[]);

  return <group name="Banker’s lamp switch">
    <mesh position={[-5.24,1.092,-4.745]} rotation-x={Math.PI/2}>
      <cylinderGeometry args={[.036,.039,.038,14]}/>
      <meshStandardMaterial color="#644c31" metalness={.52} roughness={.47}/>
    </mesh>
    <group position={[-5.24,1.101,-4.722]} rotation-x={lit ? -.51 : .54}>
      <mesh position={[0,0,.022]} rotation-x={Math.PI/2}>
        <cylinderGeometry args={[.013,.015,.064,12]}/>
        <meshStandardMaterial color="#b9935c" metalness={.58} roughness={.36}/>
      </mesh>
    </group>
    {lit && <>
      <mesh position={[DESK_LAMP.shadeX,1.517,DESK_LAMP.shadeZ]}>
        <sphereGeometry args={[.034,12,8]}/>
        <meshBasicMaterial color="#ffe0a0" toneMapped={false}/>
      </mesh>
      <primitive object={target}/>
      <spotLight
        position={[DESK_LAMP.shadeX,1.506,DESK_LAMP.shadeZ]}
        target={target} color="#ffc67c" intensity={3.6}
        angle={.86} penumbra={.86} decay={2} distance={1.54}
      />
    </>}
  </group>;
}
