import "./Interior.css";

// A local view from the doorway. The interactive point and painted work surface share
// the same coordinates when the adjoining flats face the other end of the building.
const WIDTH = 480;
const HEIGHT = 248;
const propX = 330;
const propY = 174;
const paper = '#efe2bc', pale = '#fff3d2', ink = '#443d32', wood = '#986342';
const brass = '#c89852', ochre = '#e4be71', jade = '#4f7968', sage = '#91a482';
const clay = '#bb7152', dusk = '#69798a', shadow = '#614a37';

const studios = {
  paper:   {wall:'#beae88', panel:'#797e62', cloth:'#a95137', storage:'books'},
  garden:  {wall:'#d5c4a1', panel:'#657963', cloth:'#bb7950', storage:'plants'},
  metal:   {wall:'#c4b79b', panel:'#68776d', cloth:'#a67c45', storage:'tools'},
  textile: {wall:'#d0b098', panel:'#79715c', cloth:'#756b88', storage:'linens'},
  kitchen: {wall:'#d3bd99', panel:'#7c8c72', cloth:'#a26242', storage:'cups'},
  canal:   {wall:'#c1c3ad', panel:'#637b79', cloth:'#aa6d45', storage:'books'},
  music:   {wall:'#c9bba5', panel:'#89775e', cloth:'#626d81', storage:'records'}
};

// The other addresses have their own game scenes, service uses, or no visiting rights.
const occupied = {
  '2A':'canal','3B':'textile','5B':'paper','6B':'paper','8C':'music',
  '9A':'garden','9B':'canal','9C':'kitchen','10A':'paper','10B':'metal',
  '10C':'textile','11A':'canal','13A':'garden','13B':'music','13C':'kitchen',
  '14A':'kitchen','15A':'metal','16A':'textile','16B':'metal','16C':'garden',
  '17B':'metal','19A':'garden','19B':'paper','19C':'metal','20A':'kitchen',
  '20B':'textile','22A':'canal','22B':'kitchen','22C':'garden','23A':'metal'
};

function paintRoom(canvas, unit) {
  const room = studios[occupied[unit]];
  if (!room) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const floor = Number.parseInt(unit, 10);
  const side = unit.slice(-1);
  const mirror = side === 'B';
  const seed = floor * 7 + side.charCodeAt(0);
  let randomState = seed;
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  };
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  if (mirror) {ctx.translate(WIDTH, 0); ctx.scale(-1, 1);}
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const rect = (x,y,w,h,c) => {ctx.fillStyle=c; ctx.fillRect(x,y,w,h);};
  const ellipse = (x,y,rx,ry,c) => {
    ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
  };
  const path = (d,fill,stroke,width=1) => {
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill; ctx.fill(p);}
    if(stroke){ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke(p);}
  };
  const local = (x,y,scale,draw) => {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); draw(); ctx.restore();
  };
  const wash = (x1,y1,x2,y2,stops) => {
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(([t,c])=>g.addColorStop(t,c)); return g;
  };
  function leaf(x,y,a,s,c) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(s,s);
    path('M0 0 Q-8 -1 -13 -8 Q-1 -9 0 0',c);
    ctx.restore();
  }
  function sprig(x,y,scale,flower=false) {
    local(x,y,scale,()=>{
      path('M0 0 Q-2 -13 3 -27',null,jade,1.5);
      for(let i=0;i<4;i++){
        leaf(0,-4-i*4,-.18,.46-i*.045,i%2?sage:jade);
        leaf(0,-6-i*4,1.83,.42-i*.04,i%2?jade:sage);
      }
      if(flower) for(let i=0;i<5;i++)ellipse(2+i*.45,-22-i*1.9,2.4,2,'#8b7892');
    });
  }
  function book(x,y,w=20,color=jade) {
    path(`M${x} ${y} l${w} -3 6 3 -${w} 4 Z`,color);
    path(`M${x} ${y} l6 4 ${w} -4 v3 l-${w} 4 -6 -4 Z`,paper,ink,.7);
  }
  function pot(x,y,scale,color=clay) {
    local(x,y,scale,()=>{
      ellipse(0,-12,10,3,color); path('M-9 -12 L-6 0 Q0 3 6 0 L9 -12 Z',color,shadow,.8);
      ellipse(0,-12,8,2.1,shadow);
    });
  }
  function cup(x,y,s,color=paper) {
    local(x,y,s,()=>{
      path('M5 -9 C16 -14 15 0 6 -2',null,shadow,2.5);
      path('M-8 -9 L-6 0 Q0 3 6 0 L8 -9 Z',color,ink,.9);
      ellipse(0,-9,8,2.2,color); ellipse(0,-9,6,1.3,shadow);
    });
  }
  function jar(x,y,s,color=jade) {
    local(x,y,s,()=>{
      path('M-5 -19 L5 -19 V-15 Q9 -13 9 -9 V-1 Q0 3 -9 -1 V-9 Q-9 -14 -5 -15 Z',
        '#bfcec0',ink,1);
      path('M-8 -9 Q0 -7 8 -9 V-1 Q0 1 -8 -1 Z',color);
      rect(-6,-20,12,3,brass); rect(-6,-13,1.3,7,'#f4e7bb');
    });
  }
  function board(x,y,w,h,fill) {
    rect(x-2,y-2,w+4,h+4,shadow);
    rect(x,y,w,h,fill);
    rect(x,y,w,1.4,'#d2b784');
  }
  function fern(x,y,s) {
    local(x,y,s,()=>{
      for(const angle of [-.9,-.46,.12,.6,.92]) {
        ctx.save(); ctx.rotate(angle); sprig(0,0,1); ctx.restore();
      }
    });
  }
  function clock(x,y,s) {
    local(x,y,s,()=>{
      ellipse(0,0,11,11,shadow); ellipse(0,-.8,9.6,9.6,brass);
      ellipse(0,-.8,7.5,7.5,paper);
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        ellipse(Math.cos(angle)*6.3,-.8+Math.sin(angle)*6.3,.6,.6,ink);
      }
      path('M-3 -4 L0 0 4 -2',null,ink,1.15);
    });
  }
  function boots(x,y,s) {
    local(x,y,s,()=>{
      for(const [dx,dy,c] of [[11,-3,shadow],[0,0,wood]])local(dx,dy,1,()=>{
        path('M-7 -18 L1 -17 1 -8 Q1 -5 7 -4 Q11 -3 10 0 H-8 Z',c,ink,1);
        path('M-8 0 H10 M-6 -16 L0 -15',null,ink,1.5);
      });
    });
  }
  function sheet(x,y,w,h,color=paper) {
    local(x,y,1,()=>path(`M0 0 L${w} -3 ${w+4} ${h-2} 3 ${h+2} Z`,color,shadow,.8));
  }
  function map(x,y,s) {
    local(x,y,s,()=>{
      sheet(-17,-15,34,17); path('M-5 -15 L-4 3 M6 -16 L8 2',null,'#a89064',.7);
      path('M-13 -9 L-5 -10 1 -7 14 -10 M-10 -2 L-6 -6 -2 -5 3 -9 11 -7',null,jade,1.3);
    });
  }
  function tickets(x,y,s) {
    local(x,y,s,()=>{
      sheet(-12,-7,18,6,ochre); sheet(-6,-5,18,6,paper);
      path('M0 -4 L0 1 M3 -4 H8',null,shadow,.8);
    });
  }
  function key(x,y,s) {
    local(x,y,s,()=>{
      path('M-7 -2 l16 4 1 -3 3 1 1 5 -21 -5',brass,shadow,.7);
      ellipse(-10,-2,4.6,4.6,brass); ellipse(-10,-2,2.3,2.3,shadow);
    });
  }

  // Architectural layers. Low floors see the opposite quay; the upper flats look
  // over the roofs. Window mullions and the workbench share the warm side light.
  rect(0,0,WIDTH,HEIGHT,room.wall);
  path('M0 0 H53 V161 L0 193 Z','#817961');
  rect(54,0,426,160,wash(0,0,0,162,[[0,'rgba(48,43,30,.08)'],[.55,'rgba(255,239,194,.13)'],[1,'rgba(99,74,45,.12)']]));
  for(let x=65;x<WIDTH;x+=24) {
    rect(x,5,1,124,'rgba(70,54,36,.07)');
    if(seed%2===0)rect(x+3,5,1,124,'rgba(255,244,204,.13)');
  }
  rect(52,117,430,44,room.panel); rect(52,115,430,3,wood);
  for(let x=56;x<WIDTH;x+=29){rect(x,120,1.2,39,'rgba(42,48,35,.20)'); rect(x+2,120,.8,39,'rgba(255,235,184,.16)');}
  path('M0 144 L52 115 V161 L0 194 Z','#626855');
  path('M0 145 L52 115',null,shadow,3);
  path('M0 189 L50 158 H480 V248 H0 Z','#ac8055');
  for(let x=-420;x<940;x+=79)path(`M${203+(x-203)*.68} 158 L${x} 251`,null,'#785a43',1.1);
  for(const [y,strength] of [[169,.7],[183,.95],[202,1.3],[228,1.5]]){
    path(`M0 ${y} H480`,null,'#8b674a',strength);
    path(`M0 ${y+1.5} H480`,null,'rgba(251,211,145,.28)',.7);
  }
  path('M0 187 L53 157 H480',null,shadow,3.5);
  rect(52,0,428,5,shadow); rect(52,5,428,2,'#dbc092');
  rect(48,0,5,160,wood); rect(51,1,2,158,'#b89468');
  const wx=79+(seed%3)*5;
  const wy=16+(seed%2)*2;
  const ww=96+(side==='C'?12:0), wh=87;
  ctx.save(); ctx.beginPath(); ctx.rect(wx,wy,ww,wh); ctx.clip();
  rect(wx,wy,ww,wh,wash(0,wy,0,wy+wh,[[0,'#8bada8'],[.55,'#dbd6b1'],[1,'#e8bf8f']]));
  const skyline=wy+38+Math.min(floor,23)*1.2;
  for(let i=0;i<10;i++){
    const xx=wx-8+i*14, yy=skyline+Math.sin(i*4.3+seed)*6;
    rect(xx,yy,15,98,'#8c9b8e'); path(`M${xx} ${yy} l8 -5 8 5`,'#839283');
    if(i%3===0)rect(xx+9,yy-7,2.5,6,'#7c8e82');
  }
  if(floor<10){
    rect(wx,wy+wh-13,ww,13,'#92ada3');
    for(let j=0;j<8;j++)rect(wx+random()*ww,wy+wh-2-random()*9,3+random()*10,.8,'#dce1be');
  }
  ctx.restore();
  for(const size of [0,3]){
    ctx.strokeStyle=size?'#a08962':shadow; ctx.lineWidth=size?2:5;
    ctx.strokeRect(wx+size,wy+size,ww-size*2,wh-size*2);
  }
  rect(wx+ww*.54-1,wy+3,3,wh-6,wood);
  rect(wx+3,wy+wh*.53,ww-6,2.2,wood);
  rect(wx-5,wy+wh-1,ww+11,4.5,shadow); rect(wx-5,wy+wh-2,ww+10,2.3,'#c4aa7c');
  const drape=side==='C'?room.cloth:room.panel;
  path(`M${wx-6} ${wy-5} l22 0 -5 22 -7 25 -7 2 Z`,drape,shadow,.8);
  path(`M${wx-1} ${wy-2} q3 22 -2 46 M${wx+6} ${wy-2} q-1 23 -7 44`,null,'rgba(255,244,207,.23)',1);
  rect(wx-9,wy-7,ww+18,2,shadow);
  path(`M${wx+18} 106 l${ww-25} 0 128 129 -186 -11 Z`,'rgba(255,225,155,.15)');

  // Shelving and seating are part of the room's trade, even before the player inspects it.
  const shelfX=254+(seed%4)*3;
  function shelf(y) {
    path(`M${shelfX} ${y} l99 0 4 4 -106 0 Z`,wood,shadow,.8);
    for(const d of [4,85])path(`M${shelfX+d} ${y+4} l7 0 -7 7 Z`,shadow);
  }
  shelf(58); shelf(90);
  for(let r=0;r<2;r++){
    const y=r?89:57;
    switch(room.storage){
      case 'books':
      case 'records':
        for(let i=0;i<(r?9:6);i++){
          const h=(room.storage==='records'?15:10)+(i*11+seed+r)%10;
          const x=shelfX+7+i*5.2;
          rect(x,y-h,4.7,h,[jade,clay,shadow,brass,dusk][(i+seed)%5]);
          rect(x+.6,y-h+2,3,.8,paper);
        }
        if(r)pot(shelfX+79,y,.64);else book(shelfX+65,y-3,15,room.cloth);
        break;
      case 'plants':
        for(let i=0;i<3;i++){
          const x=shelfX+12+i*31;
          pot(x,y,.78,i%2?wood:clay); fern(x,y-9,.68-i*.075);
        }
        break;
      case 'tools':
        if(r){
          for(let i=0;i<4;i++)jar(shelfX+12+i*23,y,.66,i%2?dusk:ochre);
        } else {
          for(let i=0;i<5;i++){
            const x=shelfX+11+i*16;
            path(`M${x} ${y} l3 -16`,null,shadow,2);
            rect(x+1,y-17,4,7,[wood,brass,ink][i%3]);
          }
        }
        break;
      case 'linens':
        for(let i=0;i<3;i++)for(let j=0;j<2+(i%2);j++){
          const x=shelfX+7+i*28, yy=y-j*3.7;
          path(`M${x} ${yy} l20 0 3 -2 -2 -2 -21 0 Z`,[room.cloth,paper,sage][(i+j)%3],shadow,.55);
        }
        break;
      case 'cups':
        for(let i=0;i<4;i++){
          const x=shelfX+12+i*22;
          if(r||i%2)cup(x,y,.7,i%2?paper:jade);else jar(x,y,.78,ochre);
        }
        break;
    }
  }
  // A second, human-scale furnishing tells the household's story across the room.
  // Keep it behind the visitor's action surface so it never looks like another target.
  local(428,145,1,()=>{
    if (room.storage==='tools' || unit==='9B' || unit==='11A') {
      board(-21,-108,43,57,'#957d5d');
      for(let row=0;row<4;row++)for(let col=0;col<5;col++)
        ellipse(-16+col*8,-102+row*12,.85,.85,'#695e4d');
      for(let i=0;i<3;i++){
        const x=-15+i*13, y=-97+(seed+i*4)%6;
        path(`M${x} ${y} l0 20`,null,i%2?brass:dusk,2);
        path(`M${x} ${y+12} l0 9`,null,wood,3);
        if(i===1)path(`M${x-4} ${y+1} l1 3 4 0 2 -4`,null,ink,2);
      }
      path('M-23 -29 l40 -2 7 4 -39 3 Z',wood,shadow,1);
      path('M-24 -26 v16 l8 4 39 -3 v-18 l-39 2 Z',room.panel,shadow,1);
      path('M-20 -9 v11 M20 -12 v12',null,shadow,2.5);
      jar(-16,-29,.62,brass);jar(6,-30,.72,room.cloth);
    } else if(room.storage==='plants'||unit==='14A'||unit==='20B') {
      path('M-20 -107 l38 -3',null,shadow,2.5);
      for(let i=0;i<4;i++) {
        const x=-15+i*9, y=-103+(i%2)*4;
        path(`M${x} -107 V${y+6}`,null,ochre,1);
        ctx.save();ctx.translate(x,y+6);ctx.rotate(Math.PI+.15*(i-2));sprig(0,0,.7+i%2*.1,unit==='20B');ctx.restore();
      }
      path('M-17 -5 l30 -2 5 4 -31 3 Z',wood,shadow,1);
      path('M-14 -2 l-2 12 M13 -4 l4 12',null,wood,2.5);
      pot(-1,-6,1.25);fern(-1,-21,1.12);
    } else if(room.storage==='records') {
      board(-22,-106,36,42,'#66766b');
      if(unit==='13B'){
        path('M-5 -100 l3 14 q5 -4 6 1 l-1 5 q8 6 -1 12 q-10 4 -11 -4 q-4 -4 0 -8 l2 -5 -3 -14 Z',wood,ink,1);
        path('M-6 -99 l7 27',null,paper,.7);
      }else{
        for(const r of [12,8,4]){ctx.beginPath();ctx.arc(-4,-85,r,0,Math.PI*2);ctx.strokeStyle=r===12?ochre:sage;ctx.lineWidth=1.3;ctx.stroke();}
      }
      board(-21,-35,44,32,'#876b52');
      ellipse(-2,-19,11,11,shadow);ellipse(-2,-19,8.2,8.2,ink);ellipse(-2,-19,3.8,3.8,'#6b695a');
      for(let i=0;i<3;i++)rect(12,-30+i*5,7,1.3,brass);
      path('M-17 -2 l-2 9 M20 -2 l2 7',null,ink,2);
    } else if(room.storage==='linens'||unit==='20A') {
      path('M-30 -13 l35 -5 23 10 -36 6 Z',paper,shadow,1);
      path('M-30 -13 v9 l23 9 35 -5 v-8 l-36 6 Z',wood,shadow,1);
      path('M-20 -14 l20 -3 21 9 -20 4 Z',room.cloth);
      path('M-27 -14 l7 -2 10 3 -6 3 Z',pale,shadow,.5);
      path('M-26 -3 l-1 10 M-7 5 v7 M25 0 v7',null,shadow,2);
      path('M-7 -46 v-11 M-18 -44 H7',null,wood,2);
      path('M-18 -55 l6 -17 h12 l7 17 Z',ochre,shadow,.8);
      ellipse(-5,-54,12,1.7,pale);
      if(unit==='3B'){
        path('M12 -99 l20 -2 M16 -100 v5',null,shadow,1.7);
        path('M15 -95 l-5 3 -4 9 5 2 3 -4 -1 15 13 -1 -3 -15 5 3 2 -5 -8 -8 Z',dusk,ink,.7);
        path('M15 -95 l3 5 4 -6',null,paper,1);
      }
    } else {
      board(-23,-99,43,30,'#b7c1ab');
      path('M-22 -81 l9 -6 13 4 10 -6 9 3 v14 h-41 Z','#73917c');
      path('M-22 -76 l15 -2 11 1 15 -3 v6 h-41 Z','#b2b59a');
      board(-23,-33,45,30,room.panel);
      path('M-21 -23 h40 M-21 -13 h40',null,shadow,1);
      for(const y of [-27,-17,-7])rect(-3,y,7,1.5,brass);
      path('M-19 -2 l-2 7 M20 -2 l2 6',null,shadow,2.5);
      if(unit==='2A'){
        for(let i=0;i<4;i++)path(`M-34 ${-48-i*5} l${i%2?5:3} 0`,null,ink,.9);
        path('M-8 -35 l7 -4 9 2 -2 3 Z',paper,shadow,.6);
      } else if(room.storage==='cups')cup(1,-35,.7,ochre);
      else {book(-11,-34,17,jade);book(-9,-38,13,clay);}
    }
  });
  const wideRug=occupied[unit]==='music'||occupied[unit]==='textile';
  const rugRight=wideRug?337:282;
  path(`M88 173 L${rugRight-33} 173 ${rugRight} 215 49 215 Z`,room.cloth,shadow,.9);
  for(let i=0;i<3;i++)path(`M${89-i*11} ${176+i*16} H${rugRight-32+i*13}`,null,'#ddbf90',i===1?.7:1.5);
  for(let i=0;i<10;i++)path(`M${57+i*21} 214 l-4 5`,null,'#bdab82',1);
  const armchair=room.storage==='linens'||room.storage==='records'||unit==='9C'||unit==='20A';
  const cx=109+(seed%4)*7;
  local(cx,160,1,()=>{
    ellipse(3,17,32,4,'rgba(54,43,32,.19)');
    if(armchair){
      path('M-21 -4 L-23 -43 Q-23 -51 -15 -50 L9 -48 Q16 -47 17 -39 L20 0 Z',room.cloth,shadow,1.7);
      path('M-18 -10 L-19 -41 Q-19 -45 -14 -45 L8 -44 Q13 -44 13 -38 L15 -8 Z',null,'rgba(255,234,194,.3)',1);
      path('M-20 -8 L14 -9 27 -2 24 4 -10 7 -23 0 Z',room.cloth,shadow,1);
      path('M-11 6 L-10 16 M21 3 L20 13 M-22 -1 L-22 9',null,shadow,3);
      path('M-24 -19 L-15 -16 -13 -1 M16 -18 L24 -14 24 -2',null,wood,4);
    } else {
      path('M-20 -39 L-20 11 M3 -42 L4 9 M-19 -35 L2 -38 M-18 -29 L3 -32',null,shadow,3);
      path('M-20 -6 L2 -8 14 -2 -9 1 Z',wood,shadow,1);
      path('M-9 1 L-7 15 M13 -2 L13 11',null,shadow,3);
      if(unit==='2A')path('M-17 -6 L9 12 M11 -3 L-10 12',null,wood,3);
    }
    if(['2A','20A','9A','19A','10C','13C'].includes(unit)){
      path('M22 2 l14 -2 7 5 -15 3 Z',wood,shadow,1);
      path('M24 4 l-1 10 M39 5 l2 11 M30 7 l1 10',null,shadow,2.1);
    }
  });
  // A bench with a visible fascia, drawer pulls, planed edges and worn grain.
  path('M206 178 L406 167 451 199 235 217 Z','rgba(49,42,28,.2)');
  path('M215 166 L224 168 222 208 217 211 Z',wood,shadow,1);
  path('M388 169 L397 171 397 208 392 211 Z',wood,shadow,1);
  path('M254 187 L265 187 262 228 256 230 Z',wood,shadow,1);
  path('M427 177 L437 177 437 215 432 219 Z',wood,shadow,1);
  path('M209 155 L391 147 444 171 254 187 Z','#b98b5b',shadow,1.6);
  path('M209 155 L254 187 V194 L209 162 Z','#8b6245',shadow,1);
  path('M254 187 L444 171 V181 L254 197 Z','#8c6241',shadow,1);
  path('M254 187 L444 171',null,'#e1ba83',1.3);
  path('M284 188 L335 184 M347 183 L397 179',null,'#684a33',1.4);
  path('M303 189 l8 -.7 M369 183 l9 -.9',null,brass,2.2);
  for(let i=0;i<13;i++){
    let x=225+random()*144, y=156+random()*17;
    path(`M${x} ${y} l${8+random()*27} -1`,null,'rgba(88,56,35,.19)',.7);
  }
  // A small depth shadow separates each object from the broad work surface.
  ellipse(propX+3,propY-.5,32,3.9,'rgba(63,43,29,.22)');
  local(propX,propY,1.42,()=>{
    switch(unit) {
      case '2A': // The joined tally book lies open at the ferry counts.
        path('M-27 -14 Q-16 -18 -2 -12 Q8 -18 23 -17 L27 -2 Q12 -4 0 2 Q-12 -4 -25 -1 Z',paper,shadow,1);
        path('M-2 -12 L0 2',null,shadow,.8);
        for(let j=0;j<2;j++) for(let i=0;i<4;i++)path(`M${-20+i*3+j*23} ${-11-j} l-1 6`,null,ink,1);
        path('M-22 -6 l14 -5 M1 -7 l14 -6',null,ink,1); break;
      case '3B': // Shift watch and a folded ward uniform.
        path('M-25 -12 L-6 -17 10 -12 9 0 -23 1 Z',dusk,ink,1);
        path('M-16 -14 l6 5 7 -7 M-8 -9 v8',null,paper,1);
        clock(14,-6,.72);path('M12 -13 q-1 -8 4 -9 l5 2',null,brass,1.5);break;
      case '5B':
        sheet(-23,-16,36,16,jade);sheet(-21,-18,36,16,'#94a8a4');sheet(-19,-20,35,16,paper);
        path('M-13 -17 l23 -2 M-12 -13 l24 -2 M-11 -9 l23 -2 M4 -18 l2 12',null,'#997e65',.9);
        path('M16 -2 l12 -12',null,ink,1.7);break;
      case '6B':
        path('M-26 -2 L6 -5 16 -1 -15 3 Z',wood,ink,1);
        book(-19,-6,23,clay);path('M-23 -9 L6 -12 14 -9 -15 -5 Z',wood,ink,1);
        path('M-20 -7 V-22 M8 -10 V-25 M-22 -21 L12 -24 M-5 -21 V-12 M-11 -22 L1 -23',null,shadow,2.3);
        path('M11 -1 l5 -11 7 4 7 -8 1 8 -8 7 Z',wood,ink,1);
        path('M13 -10 l5 -3 5 4 6 -7 2 2 -8 9 Z',paper,shadow,.7);break;
      case '8C':
        path('M-23 -17 L9 -20 14 -16 14 -2 -20 0 Z','#875f44',ink,1.2);
        path('M-18 -14 l17 -2 0 10 -17 2 Z','#b99e70',ink,.8);
        for(let i=0;i<4;i++)path(`M${-16+i*3} -13 v7`,null,shadow,.65);
        clock(6,-10,.4);path('M16 -3 C8 -32 28 -39 32 -21 S18 6 17 -3',null,brass,1.8);break;
      case '9A':
        ellipse(0,-2,25,6,shadow);ellipse(-1,-5,25,7,clay);ellipse(-1,-6,19,4,'#d9966b');
        path('M9 -10 l-3 3 2 1 -4 3',null,paper,1.4);sprig(-13,-4,.8);break;
      case '9B':
        sheet(-26,-22,45,21);
        path('M-21 -8 l10 -7 7 1 5 -5 8 1 M-10 -4 l0 -10 M1 -7 l0 -10 M-11 -10 l13 -3 M-18 -2 l34 -5',null,'#596b66',1.3);
        path('M17 0 l12 -12',null,ink,2);break;
      case '9C':
        sheet(-21,-12,34,12,'#c8bf9e');
        path('M-15 -9 l20 -2 M-14 -5 l8 -1 M-1 -6 l7 -1',null,'#81745f',1);
        key(9,-1,.95);cup(-18,-7,.64,'#c5b798');break;
      case '10A':
        path('M-20 -3 L17 -7 20 -4 -18 0 Z',wood,ink,1);
        for(let i=0;i<3;i++) {
          const x=-11+i*9;path(`M${x} -29 l1 18`,null,[brass,wood,clay][i],1.9);
          path(`M${x-1} -12 q-1 5 3 9 q2 -6 0 -9 Z`,ink);
        }
        path('M-19 -4 v-27 l36 -3 v27',null,wood,2);
        jar(23,-1,.57,ink);break;
      case '10B':
        ellipse(-10,-7,12,9,brass);ellipse(-10,-7,9.6,6.7,'#ad835c');
        for(let i=0;i<3;i++) {ctx.save();ctx.translate(-1+i*3,-7+i*2);ctx.rotate(-.45+i*.4);key(6,0,.78);ctx.restore();}
        break;
      case '10C':
        path('M-24 -15 Q-26 -37 -9 -37 Q8 -36 9 -14',null,wood,2.5);
        path('M-27 -17 L12 -20 8 -2 -21 0 Z','#b28955',shadow,1);
        for(let i=0;i<5;i++)path(`M${-22+i*6} -17 l2 13`,null,'#7f613f',.8);
        path('M-24 -16 Q-18 -21 -10 -16 L-3 -19 7 -15',null,room.cloth,3);
        sheet(8,-11,17,10);for(let i=0;i<6;i++)ellipse(13+(i%3)*4,-9+Math.floor(i/3)*4,1.25,1.25,ink);break;
      case '11A':
        for(let i=0;i<3;i++){const rx=12-i*2;ctx.beginPath();ctx.ellipse(16,-2,rx,rx*.36,0,0,Math.PI*2);ctx.strokeStyle=ochre;ctx.lineWidth=1.3;ctx.stroke();}
        boots(-14,-4,1.3);break;
      case '13A':
        sheet(-23,-16,38,16,paper);sheet(-20,-19,35,16,'#decba4');
        ctx.save();ctx.translate(-8,-4);ctx.rotate(.9);sprig(0,0,.95);ctx.restore();
        path('M16 -3 l12 -19',null,wood,1.6);break;
      case '13B':
        path('M-27 -3 Q-8 -25 25 -26 L22 -24 Q-5 -18 -24 -1 Z',wood,ink,.8);
        path('M-25 -1 L23 -25',null,paper,1);path('M7 -5 l11 -2 4 3 -12 3 Z',brass,shadow,.8);
        ellipse(14,-6,5,2.4,'#e0a854');break;
      case '13C':
        jar(0,-2,1.55,'#b77730');path('M-12 -12 Q0 -8 12 -12 V-7 Q0 -3 -12 -7 Z','#d69a43');
        jar(-22,-3,.61,ochre);break;
      case '14A':
        path('M-26 -5 L6 -10 22 -2 -12 2 Z',wood,shadow,1);
        path('M-22 -6 Q-21 -19 -8 -18 Q1 -18 4 -9 Z','#ce9857',shadow,.9);
        path('M-15 -15 l2 5 M-8 -16 l2 5',null,pale,1.3);
        local(12,-3,.8,()=>{ctx.rotate(.75);fern(0,0,.8);path('M-3 -2 H3',null,brass,2);});break;
      case '15A':
        path('M-24 -6 L14 -10 24 -5 -15 0 Z',wood,ink,1);
        path('M-19 -7 V-24 L11 -28 17 -25 V-9 Z','#b1c4b4',ink,.9);
        path('M-14 -8 V-22 Q-10 -25 -6 -22 V-10 Z',paper,shadow,.8);
        path('M-15 -15 l3 -1 2 2 3 -4 M-2 -12 l13 -12 M1 -17 l12 -1',null,shadow,1);
        break;
      case '16A':
        for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(-6+i*2,-7,10,7,-.7,0,Math.PI*2);ctx.fillStyle=i%2?'#a2766e':'#a9887d';ctx.fill();ctx.strokeStyle='#715c54';ctx.lineWidth=.7;ctx.stroke();}
        path('M5 -1 Q17 4 23 -2 M1 -12 l21 -9 -4 7 -19 9 Z',wood,shadow,1);
        path('M6 -11 l8 -4',null,paper,1.4);break;
      case '16B':
        path('M-23 -4 Q-22 -12 -14 -12 Q-5 -11 -3 -21 Q5 -25 9 -19 L10 -11 Q12 -6 22 -5 Q26 -3 20 -1 L-17 1 Z','#bd8f61',shadow,1.2);
        path('M-14 -6 Q-5 -4 2 -9 M3 -18 l1 6',null,'#8e6544',1);break;
      case '16C':
        jar(-17,-1,.91,jade);jar(-1,-3,1.3,'#81a59a');jar(18,-1,.96,'#9a955d');
        for(const x of [-17,-1,18])rect(x-4,-9,8,4,paper);break;
      case '17B':
        path('M-22 -2 H-3 M-19 -3 v-27 l15 -2 v26 M-21 -29 l19 -2',null,wood,2.8);
        path('M-11 -28 l2 14',null,brass,1.4);ellipse(-9,-11,4.8,4.8,brass);
        clock(12,-10,.86);path('M8 -1 H19',null,shadow,2);break;
      case '19A':
        book(1,-2,17,jade);for(const dx of [-13,-3])local(dx,-3,1,()=>{
          path('M-5 -1 L0 -17 5 -17 4 -1 Z',jade,ink,1);ellipse(0,-1,5.4,2.7,ink);ellipse(0,-1,3.6,1.65,'#789f9c');
        });
        path('M-12 -10 l11 -1',null,ink,2);break;
      case '19B':
        map(-2,-1,1.35);path('M-10 -5 l0 -4 4 0 0 -3 4 0 0 -3',null,clay,1.4);break;
      case '19C':
        path('M-23 -4 l24 -5 12 4 -23 6 Z',dusk,ink,1);
        path('M-18 -7 q1 -11 5 -8 l2 6 M-5 -9 L0 -20 5 -19 2 -9 Z',wood,ink,1.3);
        path('M12 -3 q18 -19 18 -9 q0 7 -8 4 q-4 -2 0 -4',null,ochre,2.1);break;
      case '20A':
        path('M-20 -13 q-8 -13 -13 -6 l11 14',jade,ink,1);
        path('M-4 -17 q19 -8 16 4 q-1 6 -12 5',null,shadow,3);
        ellipse(-11,-10,14,9,jade);ellipse(-11,-17,10,2.2,sage);ellipse(-11,-20,2.5,2.2,brass);
        cup(10,-1,.65,paper);cup(22,-5,.58,ochre);break;
      case '20B':
        for(const [x,y,c] of [[-16,-3,room.cloth],[0,-4,paper]])local(x,y,1,()=>{
          path('M-5 -19 L5 -20 2 -15 Q11 -4 6 -1 Q0 2 -8 -1 Q-10 -5 -2 -15 Z',c,shadow,.8);path('M-4 -15 H4',null,brass,1.4);
        });local(11,-2,.9,()=>{ctx.rotate(.63);sprig(0,0,1,true);});break;
      case '22A':
        tickets(-13,-1,1);clock(10,-10,.97);
        path('M8 -20 C12 -29 17 -28 16 -23 C15 -21 13 -24 19 -29',null,brass,1.1);break;
      case '22B':
        for(let i=0;i<3;i++)path(`M${-27+i*11} -3 l7 -5 8 2 -7 6 Z`,[sage,clay,dusk][i],shadow,1);
        cup(13,-7,1.25,jade);break;
      case '22C':
        for(let i=0;i<3;i++) {
          const dx=-24+i*11,dy=-8-i*4;
          path(`M${dx} ${dy} l12 -1 2 11 -12 1 Z`,i===1?ochre:paper,shadow,.8);
          path(`M${dx} ${dy} l7 4 5 -5`,null,shadow,.8);
        }
        for(let i=0;i<4;i++)ellipse(11+i*3,-1-i%2,1.9,1.1,wood);
        break;
      case '23A':
        path('M-14 -6 L-8 -26 7 -28 16 -7 11 -2 -12 -1 Z','#b37e40',ink,1);
        path('M-9 -6 L-5 -23 4 -24 9 -6 Z','#efca75');
        path('M-7 -27 Q-5 -40 2 -39 Q8 -38 8 -28 M-9 -26 l18 -2 M-13 -3 l25 -2',null,ink,1.6);
        ellipse(0,-7,2.7,4.5,pale);break;
    }
  });

  // The same quiet, unlit foreground frames every visit; the room carries the color.
  const vignette=ctx.createRadialGradient(239,102,70,230,118,282);
  vignette.addColorStop(0,'rgba(51,44,33,0)');vignette.addColorStop(.72,'rgba(51,44,33,.025)');vignette.addColorStop(1,'rgba(44,38,29,.32)');
  rect(0,0,WIDTH,HEIGHT,vignette);
  for(let i=0;i<1150;i++)rect(random()*WIDTH,random()*HEIGHT,.45+random(),.45,i%2?'rgba(39,33,24,.085)':'rgba(251,238,200,.14)');
  path('M0 0 H12 V248 H0 Z','#544936');rect(11,0,3,248,'#86694d');
}

export function createHouseInterior(React) {
  const {createElement: h, useEffect, useRef} = React;
  return function HouseInterior({unit,propLabel,onInspect}) {
    const canvasRef=useRef(null);
    useEffect(()=>{
      if(canvasRef.current && occupied[unit]) paintRoom(canvasRef.current,unit);
    },[unit]);
    if(!occupied[unit]) return null;
    const center=unit.endsWith('B')?WIDTH-propX:propX;
    const label=propLabel||'the work surface';
    return h('div',{className:'canopy-room-picture',style:{position:'relative',width:'100%',overflow:'hidden',borderRadius:9,background:'#baaa85',aspectRatio:WIDTH+'/'+HEIGHT}},
      h('canvas',{ref:canvasRef,width:WIDTH*2,height:HEIGHT*2,'aria-label':'Inside apartment '+unit,role:'img',style:{display:'block',width:'100%',height:'100%'}}),
      h('button',{type:'button',className:'canopy-room-inspect','aria-label':'Inspect '+label,title:'Inspect '+label,onClick:onInspect,style:{left:(center/WIDTH*100)+'%',top:((propY-13)/HEIGHT*100)+'%'}},
        h('span',{'aria-hidden':true,className:'canopy-room-loupe'}))
    );
  };
}
