import {clamp} from '../runtime/math.js';

const hues = {
  rose:'255,87,149', blush:'255,198,215', silk:'255,239,236',
  gold:'255,182,75', lavender:'162,151,255', ice:'178,213,255',
};
const cache=new Map();

function stamp(color,shape) {
  const id=color+shape;
  if(cache.has(id)) return cache.get(id);
  const c=document.createElement('canvas');
  c.width=c.height=128;
  const g=c.getContext('2d');
  g.translate(64,64);
  const ink=hues[color];
  const gradient=g.createRadialGradient(0,0,0,0,0,64);
  const stops=shape==='dust' ? [[0,1],[.18,.8],[.33,.29],[.65,.071],[1,0]]
    : [[0,.95],[.09,.68],[.29,.30],[.56,.09],[1,0]];
  for(const [r,a] of stops) gradient.addColorStop(r,'rgba('+ink+','+a+')');
  g.fillStyle=gradient;
  g.fillRect(-64,-64,128,128);
  if(shape==='star') {
    g.fillStyle='rgba('+ink+',.88)';
    g.beginPath();
    for(let i=0;i<4;i++){
      g.moveTo(0,62);
      g.bezierCurveTo(1.1,6,4,1.1,62,0);g.lineTo(0,0);
      g.rotate(Math.PI*.5);
    }
    g.fill();
  }
  cache.set(id,c);
  return c;
}

export function shine(g,pos,r,color,style={}) {
  const {a=1,shape='glow',h=r}=style;
  if(a<=.003 || r<=.01) return;
  g.globalAlpha=clamp(a);
  g.drawImage(stamp(color,shape),pos.x-r,pos.y-h,r*2,h*2);
}

export function glint(g,pos,r,color,alpha) {
  shine(g,pos,r*1.32,color,{a:alpha*.45});
  shine(g,pos,r,color,{a:alpha,shape:'star'});
  shine(g,pos,r*.4,'silk',{a:alpha,shape:'star'});
}

export function contextLayer(canvas) {
  const g=canvas.getContext('2d',{alpha:true});
  function resize(width,height,dpr) {
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  function clear(view) {
    g.globalCompositeOperation='source-over';
    g.globalAlpha=1;
    g.clearRect(0,0,view.width,view.height);
    g.globalCompositeOperation='lighter';
    g.lineCap='round';
    return g;
  }
  return {resize,clear};
}
