import * as THREE from '../../vendor/three.module.min.js';
import {ramp,TAU,randomStream,mix} from '../runtime/math.js';

function bloom() {
  const xyz=[],triangles=[],shades=[];
  for(let petal=0;petal<15;petal++){
    const size=petal/14, angle=petal*2.40, offset=xyz.length/3;
    const leaf=petal>11;
    for(let row=0;row<=4;row++){
      const t=row/4;
      for(let column=0;column<=7;column++){
        const u=column/3.5-1;
        const a=angle+u*(.58+t*.61-size*.37)+t*.34;
        const fold=.18*Math.sin(t*Math.PI)-.127*Math.cos(t*TAU);
        const edge=.066*Math.sin(5*u+petal)*t*t;
        const r=leaf?.21+.92*t*(1-u**2*.58):.14+size*.56+t*(size*.21-.02)+fold*.31+edge;
        const y=leaf?.16+.16*t-.14*u**2:.10+t*(1.18-.57*size)-u**2*t*.18+edge*.56;
        xyz.push(Math.cos(a)*r,y,Math.sin(a)*r);
        const f=Math.pow(t,2.3);
        if(leaf) shades.push(.021,.126+.175*f,.115+.045*f);
        else shades.push(.13+f*.85,.036+f*.193,.069+f*.491);
        if(!row||!column)continue;
        const n=offset+row*8+column;
        triangles.push(n,n-8,n-9,n,n-9,n-1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  geo.setIndex(triangles);geo.computeVertexNormals();
  return geo;
}

function plantings() {
  const rng=randomStream(91769),buds=[];
  for(let i=0;i<232;i++) {
    const close=rng.random()**1.4;
    const h=.813+.245*close;
    const inward=rng.random()**1.64;
    const x=.514-(.104+.247*close)*inward;
    const scale=mix(.008,.051,close)*rng.range(.4,1.13);
    const color=new THREE.Color(rng.random()<.18?0xb64964:0x6f1a3b);
    color.multiplyScalar(rng.range(.38,.98));
    buds.push({x:x*(i%2?1:-1),y:h, scale,color, tilt:rng.range(.6,1.32),
      yaw:rng.range(-.68,.68),angle:rng.range(-.67,.67)});
  }
  return buds;
}

export function makeGarden(scene) {
  const buds=plantings();
  const mat=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,
    specular:0x30131e,shininess:11,transparent:true});
  const patch=new THREE.InstancedMesh(bloom(),mat,buds.length);
  patch.frustumCulled=false;
  const dot=new THREE.Object3D(),v=new THREE.Vector3();
  buds.forEach((b,i)=>patch.setColorAt(i,b.color));
  patch.renderOrder=1;
  scene.add(patch);
  let lastKey='';
  function arrange(view) {
    const {camera,width,height,opening}=view;
    const key=[width,height,view.span,view.flat,opening].join('/');
    if(key===lastKey)return;
    lastKey=key;
    const slender=ramp(.84,.43,width/height);
    for(let i=0;i<buds.length;i++) {
      const b=buds[i],side=Math.sign(b.x);
      const x=side*mix(Math.abs(b.x),.53-(.53-Math.abs(b.x))*.59,slender);
      const y=b.y+slender*.055;
      v.set(2*x,1-2*y,.5).unproject(camera);
      v.sub(camera.position).normalize();
      v.multiplyScalar(-camera.position.y/v.y).add(camera.position);
      const size=camera.position.distanceTo(v)*b.scale*.59*(1-.42*slender);
      dot.position.copy(v);
      dot.position.y-=size*.37;
      dot.rotation.set(b.tilt,b.yaw,b.angle,'XYZ');
      dot.scale.setScalar(size);
      dot.updateMatrix();
      patch.setMatrixAt(i,dot.matrix);
    }
    patch.instanceMatrix.needsUpdate=true;
  }
  function draw(state,view) {
    const strength=(1-ramp(.0,.28,state.globe))*(1-ramp(.0,.22,view.flat))
      *(1-ramp(.0,.28,view.flight));
    patch.visible=strength>.003;
    if(!patch.visible)return;
    mat.opacity=strength*.93;
    arrange(view);
  }
  return {draw};
}
