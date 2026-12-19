import {contextLayer,shine} from '../effects/light.js';
import {ramp,TAU} from '../runtime/math.js';
import {releaseAt} from '../runtime/timeline.js';
import {makeSoftTree} from './particles.js';

function path(g,points,color) {
  g.beginPath();g.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
  g.closePath();g.fillStyle=color;g.fill();
}

function giftFace(g,width,depth,sgn) {
  const slope=sgn*.262;
  g.save();g.transform(1,slope,0,1,0,0);
  g.fillStyle=sgn>0?'#f3c4ba':'#bb827e';
  g.fillRect(0,0,width,depth);
  g.fillStyle='#b54357';
  const unit=Math.min(width/7,depth/5)*.55;
  if(unit>1.2){
    g.font=unit+'px serif';g.textAlign='center';
    for(let row=0;row<5;row++)for(let col=0;col<7;col++){
      g.fillText((col+row)%2?'♥':'✧',(col+.5)*width/7,(row+.71)*depth/5);
    }
  }
  g.fillStyle='#ab1238';g.fillRect(width*.421,0,width*.156,depth);
  g.fillStyle='#f7b378';g.fillRect(0,depth*.92,width,.9);
  g.restore();
}

function bow(g,u) {
  g.save();g.scale(u,u);g.lineWidth=.15;
  const red=g.createLinearGradient(0,-.49,0,.12);
  for(const [k,c] of [[0,'#89082b'],[.44,'#ff8c96'],[.52,'#d91a42'],[1,'#72082e']])red.addColorStop(k,c);
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(.37,-.48,.793,-.47,.73,-.14);
    g.bezierCurveTo(.71,.04,.31,.07,0,0);
    g.strokeStyle=red;g.stroke();
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.32,.06,.31,.41,.67,.61);
    g.stroke();g.restore();
  }
  g.fillStyle=red;g.fillRect(-.13,-.12,.26,.21);g.restore();
}

function present(g,state,view) {
  const t=state.time;
  if(t>5.3)return;
  const pos=view.point(0,.07+1.56*(1-ramp(-.55,1.17,t)),0);
  const s=pos.unit*(1-ramp(4.13,5.3,t));
  const l=s*(1.25+.24*Math.sin(.71*t+state.yaw)),r=s*2.14-l;
  const lift=ramp(releaseAt,4.59,t);
  g.save();g.translate(pos.x+(l-r)*.5,pos.y+s*.17);
  g.translate(-l,-1.24*s-l*.262);giftFace(g,l,1.24*s,1);
  g.translate(l,l*.262);giftFace(g,r,1.24*s,-1);
  g.translate(0,-lift*2.12*s);g.rotate(-.42*lift);g.globalAlpha=1-ramp(3.82,4.55,t);
  const y=-s*.245;
  g.fillStyle='#e5adab';
  path(g,[[-l,-l*.262],[0,0],[r,-r*.262],[r,y-r*.262],[(r-l)/2,y-.57*s],[-l,y-l*.262]],'#d89086');
  path(g,[[0,y],[r,y-r*.262],[r-l,y-.561*s],[-l,y-l*.262]],'#fff0d7');
  path(g,[[-.59*l,y-.148*l],[-.41*l,y-.101*l],[r-.41*l,y-.101*l-r*.262],[r-.59*l,y-.148*l-r*.262]],'#c9234b');
  g.translate((r-l)*.5,y-.27*s);bow(g,s);g.restore();
}

function ellipse(g,y,rx,ry,c){
  g.fillStyle=c;g.beginPath();g.ellipse(0,y,rx,ry,0,0,TAU);g.fill();
}
function snowVillage(g,s,c) {
  const angle=s.yaw+Math.sin(s.elapsed*.17)*.12;
  g.save();g.translate(c.x,c.y);g.scale(c.r,c.r);
  const wood=g.createLinearGradient(-.69,0,.69,0);
  for(const [k,col] of [[0,'#411622'],[.28,'#bd7b53'],[.7,'#682231'],[1,'#301220']])wood.addColorStop(k,col);
  for(const [h,r,col] of [[.95,.76,'#ffe0a4'],[.92,.77,wood],[.87,.72,wood],[.83,.719,'#e59e55'],
    [.807,.729,wood],[.76,.716,'#ffdea5'],[.742,.701,'#e6ddfc']])ellipse(g,h,r,.116,col);
  for(const [x,height] of [[.29,.21],[.56,.33],[-.55,.32],[-.11,.19]]) {
    const px=x*Math.cos(angle)+.11*Math.sin(angle);
    for(let i=0;i<3;i++) {
      const y=.74-i*.062,w=height*.31-i*.012;
      path(g,[[px-w,y],[px,y-height*.59],[px+w,y]],'#176256');
      path(g,[[px-w*.86,y-.022],[px,y-height*.59-.021],[px+w*.86,y-.022]],'#fff2ed');
    }
  }
  g.translate(-.29*Math.cos(angle)+.32*Math.sin(angle),.75+.052*Math.sin(angle));
  g.fillStyle='#893f34';g.fillRect(-.122,-.159,.244,.157);
  path(g,[[-.16,-.15],[0,-.307],[.16,-.15]],'#fff1e6');
  for(const x of [-.082,.035]) {g.fillStyle='#ffcf66';g.fillRect(x,-.112,.054,.07);}
  shine(g,{x:0,y:-.08},.154,'gold',{a:.66});
  g.restore();
}

function glass(g,s,v) {
  if(!s.globe)return;
  const c=v.globeCenter;
  g.save();g.globalAlpha=s.globe;
  const grad=g.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r);
  grad.addColorStop(0,'#b6aaff03');grad.addColorStop(.83,'#96c6ff0c');
  grad.addColorStop(.976,'#a2c3f74d');grad.addColorStop(1,'#ffdaeda0');
  g.fillStyle=grad;
  g.beginPath();g.arc(c.x,c.y,c.r,-Math.PI*1.275,.275*Math.PI);g.fill();
  snowVillage(g,s,c);
  shine(g,{x:c.x-.53*c.r,y:c.y-.67*c.r},c.r*.11,'silk',{a:.6*s.globe});
  g.restore();
}

export function makeSoftware(canvas) {
  const layer=contextLayer(canvas),tree=makeSoftTree();
  function draw(s,v) {
    const g=layer.clear(v);
    g.globalCompositeOperation='source-over';
    tree.draw(g,s,v);
    present(g,s,v);
    glass(g,s,v);
  }
  return {draw,resize:layer.resize,count:tree.count,mode:'Canvas 2D'};
}
