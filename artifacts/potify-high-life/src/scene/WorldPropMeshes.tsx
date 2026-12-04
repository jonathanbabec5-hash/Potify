import { propsOn, worldProp, type PropFloor, type PropShape } from '@/game/worldProps';
import { useUI } from '@/game/runtime';
import { mat } from './materials';
type Vec=[number,number,number];
const oak='#75563d', brass='#b58c4c', cream='#e6c999', jade='#537466', iron='#4d5752';
function Block({at,size,color}:{at:Vec;size:Vec;color:string}){
  return <mesh position={at} material={mat(color)}><boxGeometry args={size}/></mesh>;
}
function Cylinder({at,shape,color,front=false}:{at:Vec;shape:Vec;color:string;front?:boolean}){
  return <mesh position={at} rotation-x={front?Math.PI/2:0} material={mat(color)}><cylinderGeometry args={[...shape,12]}/></mesh>;
}
function Ring({at,r,color}:{at:Vec;r:number;color:string}){
  return <mesh position={at} material={mat(color)}><torusGeometry args={[r,.014,5,14]}/></mesh>;
}
function Fixture({shape,active}:{shape:PropShape;active:boolean}){
  switch(shape){
    case 'lamp':return <>
      <Cylinder at={[0,.12,0]} shape={[.13,.19,.24]} color={oak}/>
      <Cylinder at={[0,.33,0]} shape={[.13,.24,.21]} color={active?'#ffd185':'#8f7559'}/>
      {active&&<mesh position={[0,.22,0]}><sphereGeometry args={[.065,8,6]}/><meshBasicMaterial color="#ffe0a7"/></mesh>}
    </>;
    case 'kettle':return <>
      <Cylinder at={[0,.13,0]} shape={[.156,.19,.26]} color={jade}/>
      <Cylinder at={[0,.278,0]} shape={[.105,.145,.045]} color={brass}/>
      <Ring at={[-.172,.203,0]} r={.08} color={oak}/>
      <mesh position={[.19,.19,0]} rotation-z={-.65} material={mat(jade)}><cylinderGeometry args={[.029,.054,.2,8]}/></mesh>
      {active&&[0,1,2].map(i=><mesh key={i} position={[.25+.033*i,.34+.069*i,0]}><sphereGeometry args={[.029+.009*i,7,5]}/><meshBasicMaterial color="#eadcca" transparent opacity={.45-i*.11} depthWrite={false}/></mesh>)}
    </>;
    case 'deck':return <>
      <Block at={[0,.11,0]} size={[.78,.22,.36]} color={oak}/>
      <Block at={[0,.11,.192]} size={[.67,.158,.03]} color={iron}/>
      <Block at={[-.07,.13,.215]} size={[.34,.049,.019]} color={active?'#ffd581':'#706856'}/>
      <Cylinder at={[.23,.11,.222]} shape={[.052,.052,.032]} color={brass} front/>
    </>;
    case 'gauge':return <>
      <Cylinder at={[0,0,0]} shape={[.22,.22,.088]} color={brass} front/>
      <Cylinder at={[0,0,.049]} shape={[.163,.163,.013]} color={cream} front/>
      <group rotation-z={.58}><Block at={[0,.061,.064]} size={[.014,.135,.012]} color={iron}/></group>
      <Cylinder at={[0,0,.072]} shape={[.027,.027,.018]} color={iron} front/>
    </>;
    case 'keys':return <>
      <Block at={[0,.13,-.026]} size={[.34,.105,.09]} color={oak}/>
      <Ring at={[0,.062,.045]} r={.08} color={iron}/>
      {[-.056,0,.055].map((x,i)=><group key={x} position={[x,-.032+i*.007,.059+i*.017]} rotation-z={(i-1)*.28}><Ring at={[0,0,0]} r={.025} color={brass}/><Block at={[0,-.075,0]} size={[.03,.121,.026]} color={brass}/><Block at={[.022,-.12,0]} size={[.027,.029,.026]} color={brass}/></group>)}
    </>;
    case 'bell':return <>
      <Cylinder at={[0,.033,0]} shape={[.18,.2,.055]} color={oak}/>
      <Cylinder at={[0,.105,0]} shape={[.116,.173,.118]} color={brass}/>
      <Cylinder at={[0,.189,0]} shape={[.031,.029,.049]} color={iron}/>
    </>;
    case 'chime':return <>
      <Block at={[0,.21,0]} size={[.38,.045,.10]} color={oak}/>
      {[-.12,0,.12].map((x,i)=><group key={x}><Cylinder at={[x,.13,0]} shape={[.006,.006,.12]} color={iron}/><Cylinder at={[x,-.035-i*.035,0]} shape={[.028,.028,.21+i*.07]} color={brass}/></group>)}
    </>;
    case 'latch':return <>
      <Block at={[0,0,0]} size={[.27,.18,.065]} color={oak}/>
      <Block at={[0,.01,.054]} size={[.18,.079,.04]} color={brass}/>
      <Ring at={[.061,.02,.085]} r={.032} color={iron}/>
    </>;
    case 'glass':return <><Block at={[0,0,-.014]} size={[.45,.51,.045]} color={jade}/><Block at={[0,0,.012]} size={[.36,.42,.017]} color="#a1b7a6"/><Block at={[0,0,.029]} size={[.027,.45,.022]} color={jade}/><Block at={[0,-.244,.05]} size={[.5,.055,.16]} color={oak}/></>;
    case 'planter':return <>
      <Block at={[0,.17,0]} size={[.76,.32,.45]} color="#a26046"/>
      <Block at={[0,.32,0]} size={[.68,.04,.36]} color="#594438"/>
      {[-.22,-.075,.075,.22].map((x,i)=><group key={x} position={[x,.42+(i%2)*.035,0]} rotation-z={x}>
        <mesh material={mat(i%2?'#698756':'#476a48')}><icosahedronGeometry args={[.135,0]}/></mesh>
      </group>)}
    </>;
    default:return <>
      <Block at={[0,.108,0]} size={[.49,.21,.32]} color={oak}/>
      {[-.07,.016,.103].map((y,i)=><Block key={y} at={[0,y+.105,.167]} size={[.5,.049,.02]} color={i%2?'#a98459':'#c29c6e'}/>)}
      <Block at={[0,.218,0]} size={[.51,.041,.34]} color={shape==='basket'?'#a78771':oak}/>
      <Block at={[.05,.245,.013]} size={[.22,.034,.15]} color={shape==='basket'?jade:cream}/>
    </>;
  }
}
export function WorldPropMeshes({floor}:{floor:PropFloor}){
  const state=useUI(s=>s.worldProps);
  return <group name="Tactile world props">{propsOn(floor).map(id=>{
    const p=worldProp(id);
    const [dx,y,dz]=p.mesh??[0,0,0];
    const yaw=dx<-.35?Math.PI/2:dx>.4&&floor!=='R'?-Math.PI/2:0;
    return <group key={id} name={p.label} position={[p.x+dx,y,p.z+dz]} rotation-y={yaw}>
      <Fixture shape={p.shape} active={Boolean(state[id])}/>
    </group>;
  })}</group>;
}
