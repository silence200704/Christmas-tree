import {ramp,clamp,envelope,randomStream,TAU} from '../runtime/math.js';
import {scoreHead} from '../tree/tree.js';
import {glint,shine} from './light.js';

const rng=randomStream(23122);
const bits=Array.from({length:312},(_,i)=>({
  angle:rng.random()*TAU,r:rng.range(.14,1),speed:rng.range(.42,1.03),
  size:rng.range(.48,1.52),phase:rng.range(0,TAU),hue:i%5?'blush':'gold',
}));

function unbox(g,state,view) {
  const {time:t}=state;
  if(t<2.32||t>6.82) return;
  const pos=view.point(0,1.29,0);
  const alpha=envelope(2.32,3.51,3.85,4.61,t);
  const r=pos.unit;
  shine(g,pos,r*2.3,'rose',{a:alpha*.75});
  shine(g,pos,r*1.85,'gold',{a:alpha*.65,h:r*.27});
  shine(g,pos,r*1.05,'silk',{a:alpha*.93,h:r*.39});
  for (let i=0;i<bits.length;i++) {
    const b=bits[i],age=t-3.17-.66*b.r;
    if(age<0) continue;
    const z=1-Math.exp(-1.79*age);
    const d=r*z*(.27+b.r*2.79);
    const x=Math.cos(b.angle)*d;
    const y=Math.sin(b.angle)*d*.56-r*age*b.speed*2.36+r*age*age*.798;
    const p={x:pos.x+x,y:pos.y+y};
    const spark=(1-ramp(.18,2.48,age))*(.78+.22*Math.cos(age*12+b.phase));
    if(i%12===0) glint(g,p,b.size*r*.072,b.hue,spark);
    else shine(g,p,b.size*r*.029,b.hue,{a:spark,shape:'dust'});
  }
}

function writer(g,state,view) {
  const t=state.time;
  if(t<3.36 || t>11.68) return;
  const {front,spin}=view.figure, width=view.widthScale;
  const a=envelope(3.36,3.77,11.05,11.68,t);
  const pos=view.head;
  if(pos.z<.48) return;
  const unit=clamp(pos.unit,34,330);
  for(let i=0;i<165;i++) {
    const b=bits[i], age=b.r*b.r;
    const q=front-.057*age;
    const start=scoreHead(Math.max(0,q),spin-.079*age,width);
    const p=front>0?view.project(start):{...pos};
    if(p.z<.6) continue;
    p.x+=age*unit*.31*Math.cos(b.phase+t);
    p.y+=age*unit*(.18+.29*Math.sin(b.phase+t));
    shine(g,p,unit*.042*b.size,b.hue,{a:a*(1-age),shape:'dust'});
  }
  shine(g,pos,unit*.79,'rose',{a:a*.91});
  shine(g,pos,unit*1.34,'gold',{a:a*.39,h:unit*.04});
  glint(g,pos,unit*.34,'gold',a);
}

function peak(g,state,view) {
  const p=view.star, a=view.starScale;
  if(a<=0||p.z<=.4) return;
  const s=p.unit;
  const blaze=envelope(14.53,15.38,15.55,16.75,state.time);
  const wave=ramp(.81,1.03,state.cue.wave);
  const flare=blaze+wave*.48+Math.max(0,1-(state.elapsed-state.burst)*1.9);
  shine(g,p,s*.82,'rose',{a:a*(.14+.060*state.cue.beat+.26*flare)});
  shine(g,p,s*1.21,'gold',{a:a*flare*.42,h:s*.015});
  if(flare>.003) glint(g,p,s*.21,'blush',a*flare*.29);
  const angle=-state.elapsed*.69-2*view.figure.spin;
  const twinkle=view.point(Math.cos(angle)*.69,view.figure.tip+.14+.14*Math.sin(2.7),Math.sin(angle)*.69);
  glint(g,twinkle,s*.114,'gold',a*ramp(15.4,16.07,state.time));
}

function vortex(g,state,view) {
  const power=state.pointer.pull;
  if(power<.004) return;
  const p={x:(state.pointer.x+1)*view.width/2,y:(1-state.pointer.y)*view.height/2};
  const r=Math.min(view.width,view.height)*.146;
  for(let i=0;i<108;i++){
    const b=bits[i],k=(state.elapsed*b.speed+b.phase)%1;
    const a=TAU*k+Math.round(b.phase/2)*TAU/3;
    const d=r*(1-k)**1.38;
    const pos={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};
    shine(g,pos,b.size*6,b.hue,{a:k*power,shape:'dust'});
  }
  glint(g,p,r*.28,'blush',power*.78);
}

export function magic(g,state,view) {
  unbox(g,state,view);
  writer(g,state,view);
  peak(g,state,view);
  const energy=view.figure.noteLight*state.cue.accent;
  if(energy>.03) {
    const note=view.project(view.figure.note);
    if(note.z>1.5){
      shine(g,note,note.unit*.27,'gold',{a:.56*energy});
      glint(g,note,note.unit*.135,'blush',.75*energy);
    }
  }
  vortex(g,state,view);
}
