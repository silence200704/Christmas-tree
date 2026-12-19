import * as THREE from '../../vendor/three.module.min.js';
import {box,ribbon} from './ribbon.js';
import {TAU,ramp,envelope,randomStream} from '../runtime/math.js';
import {releaseAt} from '../runtime/timeline.js';

function snowflake(g) {
  g.lineWidth=1.85;
  for(let ray=0;ray<6;ray++){
    g.rotate(TAU/6);
    g.beginPath();g.moveTo(0,0);g.lineTo(0,-18);
    g.moveTo(-5,-14);g.lineTo(0,-9);g.lineTo(5,-14);
    g.stroke();
  }
}

function paper() {
  const rng=randomStream(16);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const g=canvas.getContext('2d');
  g.fillStyle='#fff2e2';
  g.fillRect(0,0,512,512);
  for(let i=0;i<20000;i++){
    g.fillStyle=i%2?'#ffffff22':'#b3746420';
    g.fillRect(rng.random()*512,rng.random()*512,1.3,1.3);
  }
  for(let i=0;i<8;i++){
    for(let j=0;j<8;j++) {
      g.save();
      g.translate(16+i*64+32*(j%2),32+j*64);
      g.rotate(.24*Math.sin(i*13+j));
      g.strokeStyle='#cb935b';
      if((i+j)%2) snowflake(g);
      else{
        g.fillStyle='#de7082';
        g.beginPath();g.moveTo(0,12);
        g.bezierCurveTo(-25,-6,-8,-20,0,-9);
        g.bezierCurveTo(8,-20,25,-6,0,12);g.fill();
      }
      g.restore();
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return new THREE.MeshPhongMaterial({map,specular:0x714d4d,shininess:27});
}

function hollowBox(base,dimensions,foil) {
  const wrapping=paper();
  const velvet=new THREE.MeshPhongMaterial({color:0x902548,shininess:19,specular:0x6c3546});
  const inside=new THREE.MeshPhongMaterial({color:0xffac81,shininess:42,specular:0xffb078});
  const [w,h]=dimensions;
  const edge=w*.5-.038;
  for(let side=0;side<4;side++) {
    const wall=new THREE.Group();
    wall.rotation.y=side*Math.PI/2;
    base.add(wall);
    const face=[velvet,velvet,inside,inside,wrapping,velvet];
    const length=side%2===0?w:w-.142;
    box(wall,face,[length,h,.071],[0,0,edge],.012);
    box(wall,foil,[length,.021,.083],[0,-.55,edge],.007);
    box(wall,foil,[length,.021,.076],[0,h*.5-.008,edge],.007);
  }
  box(base,velvet,[w-.068,.06,w-.068],[0,-h*.5+.03,0]);
  box(base,inside,[w-.15,.02,w-.15],[0,.078,0]);
}

function makeBox(scene) {
  const group=new THREE.Group(),base=new THREE.Group(),lid=new THREE.Group();
  group.add(base,lid);scene.add(group);
  const dims={body:[1.86,1.27,1.86],lid:[1.96,.27,1.96]};
  const foil=new THREE.MeshPhongMaterial({color:0xffbc76,specular:0xffefd3,shininess:61});
  const cream=new THREE.MeshPhongMaterial({color:0xffe5d8,specular:0xffbead,shininess:12});
  base.position.y=.64;
  hollowBox(base,dims.body,foil);
  box(lid,cream,dims.lid,[0,0,0],.05);
  for(const y of [-.087,.087]) box(lid,foil,[1.963,.016,1.963],[0,y,0],.004);
  const bow=ribbon(base,lid,dims);
  const shine=new THREE.PointLight(0xffd193,0,4.24,1.7);
  shine.position.set(0,1.51,.46);
  group.add(shine);
  return {group,lid,bow,shine};
}

function bounce(time) {
  const drop=1-ramp(-.55,1.17,time);
  const t=Math.max(0,time-1.17);
  return 1.56*drop+Math.abs(Math.sin(t*9.3))*Math.exp(-t*4.3)*.23;
}

export function giftPose({time,elapsed,yaw}) {
  return {y:bounce(time),size:1-ramp(4.16,5.33,time),yaw:-.525+.14*Math.sin(elapsed*.79-.6)+yaw};
}

export function makeGift(scene) {
  const {group,lid,bow,shine}=makeBox(scene);
  function draw(state) {
    const {time:t}=state;
    group.visible=t<5.33;
    if(!group.visible) return;
    const impulse=envelope(2.3,3.13,3.23,3.54,t);
    const open=ramp(releaseAt,4.59,t);
    const {size,y,yaw}=giftPose(state);
    const wobble=.017*impulse*Math.sin(t*33);
    group.position.y=y;
    group.rotation.y=yaw;
    group.rotation.z=.034*Math.sin(2.47*t)*Math.min(1,y*13)+wobble;
    group.scale.set(size,size*(1-.062*impulse),size);
    lid.position.set(open*.88,1.32+open*1.94+Math.sin(open*Math.PI)*.57+wobble,-1.06*open);
    lid.rotation.set(-.75*open,.58*open,-.63*open+wobble*1.7);
    lid.scale.setScalar(1-ramp(3.83,4.63,t));
    bow.rotation.x=.028*Math.sin(t*3.1)+wobble;
    shine.intensity=impulse*.73+envelope(3.14,3.54,4.12,4.64,t)*11;
  }
  return {draw};
}
