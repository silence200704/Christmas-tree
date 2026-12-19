import {ramp,clamp,randomStream,mix,envelope} from '../runtime/math.js';
import {shine,glint} from './light.js';

const face='"Christmas Script",cursive';
const words=['Merry Christmas','ZYX','For ZYX'];
const serif='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';

function ink(text,px) {
  const c=document.createElement('canvas');
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.font=px+'px '+face;
  const m=ctx.measureText(text);
  const left=Math.ceil(m.actualBoundingBoxLeft+px*.38);
  const top=Math.ceil(m.actualBoundingBoxAscent+px*.37);
  c.width=Math.ceil(left+m.actualBoundingBoxRight+px*.38);
  c.height=Math.ceil(top+m.actualBoundingBoxDescent+px*.37);
  ctx.font=px+'px '+face;
  ctx.fillStyle='#ffe6ed';
  ctx.fillText(text,left,top);
  const data=ctx.getImageData(0,0,c.width,c.height).data;
  const dust=[],rng=randomStream(434);
  for(let y=0;y<c.height;y+=3){
    for(let x=0;x<c.width;x+=3) {
      if(data[(y*c.width+x)*4+3]<126||rng.random()>.35) continue;
      dust.push({x:x-c.width*.5,y:y-c.height*.5,phase:rng.range(0,6.28),
        offset:rng.range(-.28,.28),size:rng.range(.52,1.6)});
    }
  }
  ctx.shadowColor='#ff719f8c';ctx.shadowBlur=.084*px;
  ctx.fillText(text,left,top);
  return {canvas:c,dust,px,w:c.width,h:c.height};
}

function flourish(g,p,len,alpha) {
  g.save();
  g.translate(p.x,p.y);
  for(const side of [-1,1]) {
    const beam=g.createLinearGradient(.97*len,0,1.98*len,0);
    beam.addColorStop(0,'#ffcad4aa');
    beam.addColorStop(1,'#ffbbd400');
    g.save();g.scale(side,1);
    g.globalAlpha=alpha;
    g.fillStyle=beam;g.fillRect(1.02*len,0,.94*len,.7);
    const diamond={x:.93*len,y:0};
    glint(g,diamond,len*.094,'blush',alpha);
    g.restore();
  }
  g.restore();
}

function lettering(g,entry,pos,px,progress) {
  if(progress<=0) return;
  const scale=px/entry.px;
  const {x,y}=pos;
  const w=entry.w*scale, h=entry.h*scale;
  const k=clamp(progress);
  g.globalAlpha=ramp(.44,.98,k);
  g.drawImage(entry.canvas,x-w*.5,y-h*.5,w,h);
  if(k>=1) return;
  const intensity=envelope(.0,.36,.74,1,k);
  for(const dot of entry.dust) {
    const dist=(1-ramp(.0,.83,k+dot.offset*.72))*px*1.6;
    const a=dot.phase+dist*.014;
    const p={x:x+dot.x*scale+dist*Math.cos(a),y:y+dot.y*scale+dist*Math.sin(a)};
    shine(g,p,clamp(px/28,1.7,4.1)*dot.size,'blush',{a:intensity,shape:'dust'});
  }
}

function message(g,text,pos,size,alpha) {
  if(alpha<.006) return;
  g.save();g.font='400 '+size+'px '+serif;
  g.globalAlpha=alpha;g.fillStyle='#ffdae2';
  g.textAlign='center';g.textBaseline='middle';
  g.shadowBlur=8;g.shadowColor='#fc5485';
  const step=size*1.23;
  Array.from(text).forEach((c,i)=>g.fillText(c,pos.x+(i-(text.length-1)*.5)*step,pos.y));
  g.restore();
}

function shade(g,pos,px,opacity) {
  const depth=g.createRadialGradient(0,0,0,0,0,1);
  depth.addColorStop(0,'#03010f');depth.addColorStop(.48,'#070212a9');depth.addColorStop(1,'#09021600');
  g.save();g.translate(pos.x,pos.y);g.scale(px*3.6,px*1.56);
  g.globalCompositeOperation='source-over';
  g.globalAlpha=opacity;g.fillStyle=depth;g.fillRect(-1,-1,2,2);g.restore();
}

export function makeLetters() {
  const [title,name,forYou]=words.map(w=>ink(w,186));
  const signature={x:0,y:0,r:0};
  function draw(g,state,view) {
    const {time:t,globe,elapsed,secret}=state;
    const {width:w,height:h}=view;
    const slim=ramp(.78,.45,w/h);
    const x=w*.5;
    const close=ramp(1,1.19,state.zoom)*(1-.53*globe);
    const y=mix(.084*h,(.116+.045*globe)*h,slim)-h*.025*close;
    const open=envelope(.16,1.32,2.96,3.82,t);
    const greet=ramp(22.77,25.53,t);
    const sign=ramp(23.6,26.75,t);
    const blessing=ramp(25.79,28.25,t);
    const hidden=envelope(0,1.15,6.87,8.25,elapsed-secret);
    const size=Math.min(h*.092,w*.128)*(1-.283*close);
    const bottom=mix(h-Math.max(40,.096*h),h-(.134+.052*globe)*h,slim)+.019*h*close;
    const font=Math.min(h*.071,w*.144)*(1-.13*close);
    const avoidButtons=x<size*2.99+174&&(h>720||w/h<2/3);
    const headline=avoidButtons?Math.max(y,52+size*.56):y;
    const upper={x,y:headline+(1-greet)*-3};
    const lower={x,y:bottom};
    Object.assign(signature,{x,y:bottom,r:font*1.19,visible:sign>.65});
    lettering(g,forYou,{x,y:h*(.155+.097*slim)},size*1.13,open);
    lettering(g,title,upper,size,greet);
    if(sign>.15)shade(g,lower,font,(.39+.49*close)*sign);
    lettering(g,name,lower,font,sign);
    flourish(g,lower,font*1.27,ramp(.6,1,sign));
    const msgPos={x,y:bottom+font*.84};
    const txtSize=Math.min(clamp(h*.0185,11,20),w/21);
    message(g,'愿所有美好，都如约而至',msgPos,txtSize,blessing*(1-hidden)*.9);
    message(g,'今夜，每一颗星都为你亮起',msgPos,txtSize,hidden);
    if(hidden>.01) glint(g,{x:x+(elapsed-secret-4)*font*.36,y:bottom-font*.32},font*.22,'gold',hidden);
  }
  return {draw,signature};
}
