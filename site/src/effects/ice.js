import {ramp,clamp,mix,randomStream} from '../runtime/math.js';
import {giftPose} from '../world/gift.js';

function reflectBox(g,s,v) {
  const {y,yaw,size}=giftPose(s);
  if(size<.023)return;
  const at=(a,b,h)=>v.point((a*Math.cos(yaw)+b*Math.sin(yaw))*size,
    -y-h*size,(b*Math.cos(yaw)-a*Math.sin(yaw))*size);
  const corners=[[-.93,.93],[.93,.93],[.93,-.93],[-.93,-.93]];
  g.save();
  g.globalCompositeOperation='source-over';
  for(let i=0;i<4;i++) {
    const a=corners[i],b=corners[(i+1)%4];
    if(at(...a,0).x>=at(...b,0).x)continue;
    const front=mix(at(...a,0).y,at(...b,0).y,.5);
    const gradient=g.createLinearGradient(0,front,0,front+v.base.unit*1.17);
    gradient.addColorStop(0,'#ffd4ca');gradient.addColorStop(.5,'#f0849847');
    gradient.addColorStop(1,'#7b1e3600');
    const bands=[0,.425,.575,1];
    for(let j=0;j<3;j++){
      const edge=(t,h)=>at(mix(a[0],b[0],t),mix(a[1],b[1],t),h);
      const t=bands[j],u=bands[j+1];
      const p=edge(t,.02),q=edge(u,.02),r=edge(u,1.15),w=edge(t,1.15);
      g.globalAlpha=(j===1?.05:.179)*size*clamp(1-y);
      g.fillStyle=gradient;g.beginPath();g.moveTo(p.x,p.y);
      for(const step of [q,r,w])g.lineTo(step.x,step.y);
      g.closePath();g.fill();
    }
  }
  g.restore();
}

function ripples(g,s,v) {
  const rng=randomStream(761);
  const unit=v.base.unit;
  g.save();
  for(let i=0;i<67;i++) {
    const y=rng.range(.17,1.28);
    const shift=Math.sin(.81*s.elapsed+i)*.047;
    const x=v.base.x+unit*(rng.range(-1.45,1.45)+shift);
    g.globalCompositeOperation=i%4?'source-over':'lighter';
    g.globalAlpha=rng.range(.16,.56)*(1-y*.72)*v.opening;
    g.fillStyle=i%4?'#190d21':'#ffa3ab';
    g.fillRect(x,v.base.y+unit*y,rng.range(.036,.37)*unit,rng.range(.43,1.4));
  }
  g.restore();
}

export function reflection(g,s,v) {
  if(v.opening<.002)return;
  reflectBox(g,s,v);
  ripples(g,s,v);
}
