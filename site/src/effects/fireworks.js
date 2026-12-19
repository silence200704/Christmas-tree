import {TAU,randomStream,ramp,clamp} from '../runtime/math.js';
import {shine,glint} from './light.js';

const colors={
  rose:['#ff518a','#ff91b0','#ffe8d2'], gold:['#ffa642','#ffd383','#fffae9'],
  ice:['#887dff','#bbc8ff','#fff6ed'], blush:['#ff7693','#ffbda0','#fffbda'],
};
const show=[
  [17.32,-.412,.348,.168,'rose'], [18.08,.37,.28,.204,'gold'],
  [18.87,-.278,.22,.14,'ice'], [19.33,.459,.428,.106,'rose'],
  [20.27,-.434,.375,.219,'gold'], [20.92,.32,.194,.138,'blush'],
  [21.59,-.34,.282,.129,'rose'], [21.92,.418,.305,.191,'ice'],
  [22.79,-.22,.27,.183,'blush'], [23.13,.24,.283,.175,'gold'],
];
const encore=[
  [0,-.32,.296,.172,'blush'], [.46,.32,.32,.188,'gold'],
  [1.23,-.415,.24,.145,'ice'], [1.76,.39,.19,.179,'rose'],
];
function sparks(seed) {
  const rng=randomStream(38423+seed);
  return Array.from({length:116},(_,i)=>{
    const a=TAU*i/116+rng.range(-.025,.025);
    const length=(i%3===0?rng.range(.2,.81):rng.range(.74,1))*rng.range(.8,1.1);
    return {vx:Math.cos(a)*length,vy:Math.sin(a)*length,life:rng.range(.82,1.92),
      phase:rng.range(0,TAU),width:rng.range(.4,1.72),tint:rng.random()};
  });
}
const shells=show.map((_,i)=>sparks(i));
function lift(g,origin,r,t,color) {
  const p=clamp(1+t/.69), k=(1-p)**1.52;
  const pos={x:origin.x+.11*r*k,y:origin.y+r*2.6*k};
  for(let i=0;i<14;i++){
    const y=pos.y+i*r*.021;
    shine(g,{x:pos.x+.11*(y-pos.y),y},r*.027,color,{a:(14-i)*.047});
  }
  glint(g,pos,r*.077,'gold',p);
}
function position(ray,t,origin,r) {
  const travel=r*(1-Math.exp(-2.72*t));
  return {x:origin.x+travel*ray.vx,y:origin.y+travel*ray.vy+.237*r*t*t};
}

function shell(g,frame,params,index) {
  const [start,x,y,radius,color]=params;
  const t=frame.time-start;
  if(t<-.69||t>1.94) return;
  const portrait=frame.width/frame.height<.83;
  const r=radius*Math.min(frame.height*1.17,frame.width*1.26);
  const origin={x:frame.width*.5+x*Math.min(frame.width*.944,frame.height*1.46),
    y:frame.height*(y+(portrait?.045:0))};
  if(t<0){lift(g,origin,r,t,color);return;}
  const flash=Math.exp(-7.6*t);
  shine(g,origin,r*2.1,color,{a:flash*.46});
  glint(g,origin,r*.41,color,.73*flash);
  for(const ray of shells[index]) {
    const fade=(1-ramp(.22,ray.life,t))*(.79+.21*Math.cos(ray.phase+24*t));
    if (fade<.022) continue;
    const end=position(ray,t,origin,r);
    const tails=ray.tint>.55?7:5;
    g.lineWidth=Math.max(.56,ray.width*r/129);
    for(let j=0;j<tails;j++){
      const s=.042+j*.044;
      const a=position(ray,Math.max(0,t-s+.042),origin,r);
      const b=position(ray,Math.max(0,t-s-.006),origin,r);
      g.strokeStyle=colors[color][j?0:1];
      g.globalAlpha=fade*(1-j/tails)**1.32*.89;
      g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
    }
    shine(g,end,Math.max(2.2,r*.042)*ray.width,color,{a:fade*.74,shape:'dust'});
    g.globalAlpha=fade;
    g.fillStyle=colors[color][2];
    g.fillRect(end.x,end.y,Math.max(.86,r*.011),Math.max(.86,r*.011));
  }
}

function display(g,view,sequence,time) {
  if(time<-.7 || time>sequence[sequence.length-1][0]+2) return;
  const frame={width:view.width,height:view.height,time};
  sequence.forEach((params,i)=>shell(g,frame,params,i));
}
export function fireworks(g,state,view) {
  display(g,view,show,state.time);
  display(g,view,encore,state.elapsed-state.burst-.41);
}
