import './firstLightAtmosphere.css';

const MOTES = [
  [31, 47, 1.4, 10, -3, 12, -28], [36, 65, 1.8, 12, -7, 20, -34],
  [43, 72, 1.2, 15, -8, 12, -22], [47, 59, 1.7, 11, -4, 17, -24],
  [52, 48, 1.2, 12, -6, 20, -30], [56, 63, 1.3, 14, -2, 22, -25],
  [59, 72, 1.6, 11, -8, 26, -36], [64, 60, 1.3, 13, -5, 23, -28],
  [66, 69, 2, 14, -8, 14, -31], [73, 74, 1.5, 16, -3, 16, -33],
] as const;

export function FirstLightAtmosphere({active,reduced}:{active:boolean;reduced:boolean}){
  if(reduced)return null;
  return <div className={active?'first-dawn first-dawn--lit':'first-dawn'} aria-hidden="true"
    data-testid="first-light-atmosphere">
    <div className="first-dawn__reflection" />
    <div className="first-dawn__sun" />
    {MOTES.map(([x,y,r,seconds,delay,dx,dy])=>
      <i key={x} className="first-dawn__dust" style={{left:x+'%',top:y+'%',width:r,height:r,
        animationDuration:seconds+'s',animationDelay:delay+'s',translate:dx+'px '+dy+'px'}} />)}
  </div>;
}
