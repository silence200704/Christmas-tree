import * as THREE from '../../vendor/three.module.min.js';
import {randomStream,TAU} from '../runtime/math.js';

function engraving() {
  const c=document.createElement('canvas');
  c.width=2048;c.height=128;
  const g=c.getContext('2d');
  const rng=randomStream(992);
  const gradient=g.createLinearGradient(0,0,0,128);
  gradient.addColorStop(0,'#21091b');gradient.addColorStop(.35,'#ac5e4d');
  gradient.addColorStop(.68,'#743437');gradient.addColorStop(1,'#260f1c');
  g.fillStyle=gradient;g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<420;i++){
    const y=rng.range(-6,130);
    g.strokeStyle=i%2?'#27051526':'#ffb87326';
    g.beginPath();
    g.moveTo(0,y);
    g.bezierCurveTo(620,y+rng.range(-13,13),1270,y+rng.range(-13,13),2048,y);
    g.lineWidth=rng.range(.25,1.3);g.stroke();
  }
  g.strokeStyle='#ffd994';g.lineWidth=2.3;g.fillStyle='#ffda90';
  for(const y of [7,13,115,121]) g.fillRect(0,y,2048,1.7);
  for(let i=0;i<16;i++){
    g.save();g.translate(64+i*128,64);
    g.beginPath();
    g.moveTo(-64,0);g.bezierCurveTo(-31,0,-39,-38,0,-38);
    g.bezierCurveTo(39,-38,31,0,64,0);g.stroke();
    g.scale(1,-1);g.stroke();
    g.beginPath();g.moveTo(-64,0);g.bezierCurveTo(-31,0,-39,-38,0,-38);
    g.bezierCurveTo(39,-38,31,0,64,0);g.stroke();
    for(let j=0;j<4;j++){
      g.rotate(Math.PI/2);g.beginPath();
      g.moveTo(0,32);g.lineTo(-5,0);g.lineTo(5,0);g.closePath();g.fill();
    }
    g.restore();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  map.wrapS=THREE.RepeatWrapping;map.repeat.x=3;
  return map;
}

function turned(group,material,curve) {
  const path=curve.map(([r,y])=>new THREE.Vector2(r,y));
  const geo=new THREE.LatheGeometry(path,128);
  const obj=new THREE.Mesh(geo,material);
  group.add(obj);
  return obj;
}

export function makePedestal(group) {
  const walnut=new THREE.MeshPhongMaterial({color:0x4b1825,shininess:24,specular:0xdf9469});
  const gold=new THREE.MeshPhongMaterial({color:0xefae60,shininess:37,specular:0xfff9de});
  const snow=new THREE.MeshPhongMaterial({color:0xd7deff,specular:0x4a3c68,shininess:16});
  const band=new THREE.MeshPhongMaterial({map:engraving(),specular:0xae6f52,shininess:47});
  turned(group,walnut,[
    [0,-1.21],[3.01,-1.21],[3.12,-1.15],[3.13,-1.10],[3.08,-1.05],
    [2.94,-1.0],[2.85,-.88],[2.84,-.64],[2.91,-.55],[3,-.51],
    [3.05,-.42],[3,-.36],[2.78,-.309],[0,-.31],
  ]);
  turned(group,gold,[[3.111,-1.167],[3.148,-1.134],[3.147,-1.09],[3.1,-1.067]]);
  turned(group,gold,[[2.865,-.921],[2.924,-.896],[2.924,-.872],[2.85,-.858]]);
  turned(group,gold,[[2.844,-.654],[2.92,-.637],[2.929,-.609],[2.885,-.571]]);
  turned(group,gold,[[2.999,-.506],[3.05,-.467],[3.067,-.415],[3.031,-.372],[2.955,-.347]]);
  turned(group,snow,[[2.68,-.328],[2.741,-.298],[2.66,-.214],[2.34,-.162],[0,-.13]]);
  return turned(group,band,[[2.86,-.88],[2.858,-.621]]);
}
