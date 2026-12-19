import {randomStream,TAU,clamp,ramp,envelope,mix} from '../runtime/math.js';
import {shine,glint} from './light.js';
import {reflection} from './ice.js';
import {heart} from './wish.js';
import {fireworks} from './fireworks.js';

const rng=randomStream(284425);
const stars=Array.from({length:268},(_,i)=>({
  x:rng.random(),y:rng.range(.01,.557),a:rng.range(.14,.77),speed:rng.range(.4,1.48),
  size:rng.range(.46,1.48),color:i%3?'blush':'ice', flare:i%11===0,
}));
const flakes=Array.from({length:1350},(_,i)=>({
  x:rng.random(),y:rng.random(),z:rng.random()**2,a:rng.range(.21,.88),speed:rng.range(.43,1.35),
  phase:rng.random()*TAU, hue:i%4===0?'ice':'silk',
}));
const fract=x=>x-Math.floor(x);

function sky(g,state,view) {
  const {width:w,height:h,base,flight}=view;
  const t=state.elapsed;
  for(const star of stars) {
    const alpha=star.a*(.6+.4*Math.sin(star.x*1253+t*star.speed));
    const p={x:w*star.x,y:h*star.y};
    if(star.flare) glint(g,p,star.size*6,star.color,alpha);
    else shine(g,p,star.size*2.6,star.color,{a:alpha,shape:'dust'});
  }
  const k=fract((t+3.1)/12.7);
  if(k<.12) {
    const y=(Math.floor((t+3.1)/12.7)%3)*.046;
    for(let i=0;i<58;i++) {
      const offset=k-i*.00048;
      const p={x:w*(.89-offset*3.16),y:h*(.063+y+offset*1.44)};
      const a=envelope(.0,.044,.068,.109,k)*(1-i/58);
      shine(g,p,i===0?7:2.24,'silk',{a:a*.69,shape:'dust'});
    }
  }
  const center={x:w/2,y:h*.55};
  shine(g,center,h*.63,'lavender',{a:.068+.14*flight});
  shine(g,{x:w/2,y:h*.68},h*.68,'rose',{a:.13,h:h*.24});
  if(base.z>.05) shine(g,base,base.unit*3.92,'rose',{a:.34,h:base.unit*.85});
}

function snow(g,state,view,front) {
  const {width:w,height:h,globeCenter:c}=view;
  const {snow,elapsed,globe}=state;
  const storm=[0,.33,1][snow];
  const count=Math.min(flakes.length,Math.floor((218+storm*798+globe*172)*clamp(w/h,.77,1.15)));
  const unit=clamp(h/812,.68,1.36);
  const t=elapsed;
  const gust=Math.sin(.83*elapsed)*.51+Math.cos(.47*elapsed)*.35;
  if(globe>.95) {
    g.save();g.beginPath();g.arc(c.x,c.y,c.r*.985,0,TAU);
    g.clip();g.beginPath();g.rect(0,0,w,view.base.y+view.base.unit*.31);g.clip();
  }
  for(let i=0;i<count;i++) {
    const f=flakes[i];
    if(front!==(f.z>.62)) continue;
    const scale=.48+.92*f.z;
    const progress=t*(.042+.056*storm)*f.speed*scale;
    const y=fract(f.y+progress)*1.08-.04;
    const wind=progress*(.12+storm*1.13)+.04*Math.sin(t*f.speed+f.phase)+gust*storm*.075;
    const x=fract(f.x+wind)*1.06-.03;
    const p={x:mix(x*w,c.x+(x-.5)*c.r*2,globe),y:mix(y*h,c.y+(y-.5)*c.r*2,globe)};
    const a=f.a*(1-.43*f.z)*(.61+.36*Math.sin(t*.79+f.phase)**2);
    if(storm>.9) {
      g.strokeStyle='#f9edf7';g.lineWidth=unit*(.43+.74*f.z);
      g.globalAlpha=a*.57;g.beginPath();g.moveTo(p.x,p.y);
      g.lineTo(p.x+scale*4.9,p.y+scale*3.8);g.stroke();
    }
    const r=(1.1+f.z*4.78)*(1+.32*storm)*unit;
    shine(g,p,r,f.hue,{a,shape:'dust'});
  }
  if(globe>.95) g.restore();
}

function ice(g,state,view) {
  const {base,opening}=view;
  if(base.z<2) return;
  const w=base.unit, p={x:base.x,y:base.y+.024*w};
  const glow=.21+state.cue.beat*.068;
  shine(g,p,w*3.57,'blush',{a:glow,h:w*.31});
  if(opening>.001) {
    const shadow=g.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#07000a');shadow.addColorStop(1,'#08000e00');
    g.save();
    g.globalCompositeOperation='source-over';
    g.globalAlpha=opening;
    g.translate(base.x,base.y);g.scale(w*1.86,w*.46);
    g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore();
  }
  for(let i=0;i<62;i++) {
    const f=flakes[i],k=f.y;
    const x=base.x+(f.x-.5)*(.51+k)*w + Math.sin(f.phase+state.elapsed*.6)*6;
    const point={x,y:base.y+w*(k*1.83+.01)};
    shine(g,point,w*f.speed*.43,'rose',{a:(1-k)*.13,h:f.a*1.7});
  }
}

export function background(g,state,view) {
  sky(g,state,view);
  ice(g,state,view);
  reflection(g,state,view);
  fireworks(g,state,view);
  heart(g,state,view);
  snow(g,state,view,false);
}
export function snowfall(g,state,view) {snow(g,state,view,true);}
