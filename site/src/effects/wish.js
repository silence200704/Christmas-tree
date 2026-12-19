import {ramp,randomStream,mix,TAU} from '../runtime/math.js';
import {glint,shine} from './light.js';

const rng=randomStream(845);
const dust=Array.from({length:1400},(_,i)=>({
  t:i/1400,side:i%2?1:-1,jitter:rng.normal()*rng.random()**2,
  sparkle:rng.range(.25,1),phase:rng.random()*TAU,
}));

function point(t,side,curve,offset) {
  const a=(1-t)*Math.PI;
  const x=16*Math.sin(a)**3;
  const y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
  return {x:curve.cx+side*(x+offset)*curve.w/32,y:curve.cy-(y+2+offset)*curve.h/29};
}

export function heart(g,state,view) {
  const age=state.elapsed-state.secret;
  if(age<.06||age>8.3)return;
  const {width:w,height:h}=view;
  const wide=Math.min(w*.879,h*.898);
  const curve={cx:w/2,cy:h*.474,w:wide,h:Math.min(h*.603,wide*.895)};
  const fade=ramp(5.71,8.25,age);
  const front=ramp(.06,3.74,age);
  const r=Math.min(w,h);
  for(const b of dust){
    if(b.t>front)break;
    const k=front-b.t;
    const shift=fade*(3.2+Math.sin(b.phase)*2);
    const twinkle=.5+.5*Math.sin(age*3.3+b.phase);
    const p=point(b.t,b.side,curve,b.jitter*(.83+3.6*fade)+shift);
    p.y-=fade*b.sparkle*.11*h;
    p.x+=fade*Math.sin(b.phase+age)*w*.06;
    const alpha=(1-fade)*(.54+.46*twinkle)*b.sparkle;
    const size=r*mix(.006,.016,b.sparkle)*(1+.56*Math.exp(-k*9));
    shine(g,p,size,b.phase<1?'gold':'rose',{a:alpha*.76,shape:'dust'});
    if(b.phase>4.7)shine(g,p,size*.69,'silk',{a:alpha*.91,shape:'dust'});
    if(b.phase>6.13)glint(g,p,r*.018,'blush',alpha*.7);
  }
  const fire=1-ramp(3.55,4.7,age);
  for(const side of [-1,1]){
    const p=point(front,side,curve,0);
    glint(g,p,r*.063,'blush',fire);
  }
}
