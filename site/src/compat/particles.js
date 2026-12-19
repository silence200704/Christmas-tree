import {createParticles} from '../tree/particles.js';
import {treeTipY} from '../tree/star.js';
import {clamp,ramp,mix,TAU,randomStream} from '../runtime/math.js';
import {glint} from '../effects/light.js';

function flakePoint(i,rng) {
  const dir=i%6*TAU/6;
  let len=rng.random()*2.76,side=0;
  if(i%5>1) {
    const t=rng.random()*.55;
    len=.49+.399*(i%5)+t*.82;
    side=t*(rng.random()<.5?-1:1);
  }
  return [len*Math.cos(dir)-side*Math.sin(dir),len*Math.sin(dir)+side*Math.cos(dir)];
}

function softPoints() {
  const src=createParticles(),rng=randomStream(42),points=[];
  for(let n=0;n<src.length;n+=13) {
    const kind=src[n+10];
    const rate=kind===0?.205:kind===3?.154:kind===2.25?.92:kind===4?.4:.43;
    if(rng.random()>rate&&src[n+1]!==treeTipY)continue;
    const phase=src[n+8],seed=rng.random();
    const [xf,zf]=flakePoint(points.length,rng);
    const r=Math.sqrt(seed)*3.5;
    const c=[3,4,5].map(j=>Math.floor(255*src[n+j]));
    points.push({x:src[n],y:src[n+1],z:src[n+2],kind,t:src[n+11],note:src[n+12],
      size:src[n+6],intensity:src[n+7],phase,seed,color:'rgb('+c.join(',')+')',
      xf,zf,dx:r*Math.cos(phase),dz:r*Math.sin(phase)});
  }
  return points;
}

function moveParticle(p,s,v) {
  const {height:k,globe,elapsed:t,cue}=s;
  let {x,y,z,color,intensity:a}=p;
  const {grow,spin,score,front,tip}=v.figure;
  let turn=spin,w=v.widthScale;
  if(p.kind<.5||p.kind===4) {
    if(s.time<5.96)return;
    const crystal=ramp(.63,.971,v.flat);
    const rel=y/treeTipY;
    const spread=(1-ramp(rel*.36,.70+.3*rel,k))*(1-ramp(.78,1,rel)*k);
    const dustX=mix(p.dx,p.xf,crystal),dustZ=mix(p.dz,p.zf,crystal);
    x=mix(x,dustX,spread);z=mix(z,dustZ,spread);
    y*=k;
    turn+=(1-k)*(1.3+2.3*rel+p.phase*.23)*(1-crystal);
    a*=ramp(5.96,8.42,s.time)*(.32+.68*k+.51*crystal);
    if(Math.abs(rel-cue.wave)<.08) a*=1.8;
    if(crystal>.42)color=p.seed>.43?'#96c7ff':'#ffa4df';
  } else if(p.kind<2.1) {
    if(p.t>front||score<.05)return;
    y*=score;
    a*=ramp(.04,.91,score)*1.45;
    if(p.note===cue.note&&cue.accent>.28)color='#ffd194';
  } else if(p.kind<2.5) {
    if(!grow)return;
    turn=.196*Math.sin(t*.95);w=1;
    y=tip+(p.y-treeTipY)*(.82+.18*k);
    x+=(1-grow)*Math.sin(p.phase);
    a*=grow*1.58;
  } else if(p.kind<3.5) {
    turn=-.114*t+.28*spin;
    w*=1-.31*globe;
    a*=(.13+ramp(3.5,6.3,s.time)*.86)*(1-.67*globe);
  } else {
    if(grow<.1)return;
    turn=-t*.69-2*spin;w=1;y+=tip-treeTipY;
    a*=grow*ramp(15.1,16.4,s.time);
  }
  const cos=Math.cos(turn),sin=Math.sin(turn);
  const side=(x*cos-z*sin)*w;
  let depth=(x*sin+z*cos)*w;
  if((p.kind<.5||p.kind===4)&&v.flat>.6) {
    const up=globe*ramp(.63,.971,v.flat);
    y=mix(y,2.68+depth,up);depth*=1-up;
  }
  const point=v.point(side,y,depth);
  if(point.z<.25||point.x<0||point.x>v.width||point.y<0||point.y>v.height)return;
  if((p.kind<2.1||p.kind===4)&&v.flat<.66)a*=mix(.22,1.05,ramp(-.8,.67,depth/Math.max(.1,Math.hypot(side,depth))));
  const pull=s.pointer.pull*ramp(.44,1,p.seed);
  if(pull>.005&&p.kind<2.1){
    point.x=mix(point.x,(s.pointer.x+1)*v.width/2,pull);
    point.y=mix(point.y,(1-s.pointer.y)*v.height/2,pull);
  }
  return {point,color,a};
}

export function makeSoftTree() {
  const points=softPoints();
  function draw(g,s,v) {
    g.save();g.globalCompositeOperation='lighter';
    for(const p of points) {
      const info=moveParticle(p,s,v);
      if(!info)continue;
      const {point,color,a}=info;
      const blink=.78+.22*Math.sin(s.elapsed*(1+p.seed)+p.phase);
      const size=clamp(p.size*point.unit*.023,.78,4.8);
      if(p.kind===4){
        glint(g,point,size*7,p.seed>.24?'blush':'gold',a*blink**6);
        continue;
      }
      g.globalAlpha=clamp(a*blink);
      g.fillStyle=color;
      g.fillRect(point.x-size*.5,point.y-size*.5,size,size);
    }
    g.restore();
  }
  return {draw,count:points.length};
}
