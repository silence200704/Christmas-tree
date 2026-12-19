import * as THREE from '../../vendor/three.module.min.js';
import {randomStream} from '../runtime/math.js';

const snow=0xe2eaff, wood=0x78312a, pine=0x0a453d, roof=0x9b2631, glow=0xffcb69;
function modelBuilder() {
  const positions=[],colors=[],normals=[];
  const color=new THREE.Color(),p=new THREE.Vector3();
  function add(geometry,xyz,hex,tilt=0) {
    geometry.rotateZ(tilt);geometry.translate(...xyz);
    color.setHex(hex);
    const {position,normal}=geometry.attributes;
    const index=geometry.index;
    for(let n=0;n<(index?index.count:position.count);n++){
      const i=index?index.getX(n):n;
      p.fromBufferAttribute(position,i);positions.push(p.x,p.y,p.z);
      p.fromBufferAttribute(normal,i);normals.push(p.x,p.y,p.z);
      colors.push(color.r,color.g,color.b);
    }
    geometry.dispose();
  }
  function cube(dims,xyz,hex,tilt=0){add(new THREE.BoxGeometry(...dims),xyz,hex,tilt);}
  function finish() {
    const geometry=new THREE.BufferGeometry();
    for(const [key,array] of Object.entries({position:positions,color:colors,normal:normals})){
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,3));
    }
    const material=new THREE.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x604639});
    return new THREE.Mesh(geometry,material);
  }
  return {add,cube,finish};
}

function cottage() {
  const model=modelBuilder(),{add,cube}=model;
  cube([.97,.63,.83],[0,.315,0],wood);
  for(let i=0;i<7;i++)cube([.99,.021,.846],[0,.012+i*.094,0],0x5c1922);
  const shape=new THREE.Shape();
  shape.moveTo(-.49,0);shape.lineTo(0,.416);shape.lineTo(.49,0);shape.closePath();
  add(new THREE.ExtrudeGeometry(shape,{depth:.831,bevelEnabled:false}),[0,.62,-.416],wood);
  for(const s of [-1,1]){
    cube([.81,.08,1.056],[.296*s,.815,0],roof,-s*.702);
    cube([.823,.09,1.07],[.299*s,.902,0],snow,-s*.702);
    for(const x of [-.05,.05]) for(const y of [.281,.394]){
      cube([.084,.097,.02],[s*.288+x,y,.426],glow);
      cube([.021,.097,.113],[s*.496,y,x*1.32],glow);
    }
    cube([.24,.025,.067],[s*.288,.207,.446],snow);
    cube([.045,.65,.051],[s*.452,.33,.416],0x3e1420);
  }
  cube([.187,.406,.045],[0,.203,.425],0x381720);
  cube([.097,.108,.02],[0,.314,.451],glow);
  cube([.311,.07,.144],[0,.031,.5],snow);
  cube([.102,.102,.023],[0,.779,.423],glow,Math.PI/4);
  cube([.14,.55,.147],[.296,.989,-.16],0x843530);
  cube([.18,.067,.181],[.296,1.259,-.16],snow);
  return model.finish();
}

function grove() {
  const model=modelBuilder(),rng=randomStream(971);
  const trees=[[1.64,1.44,1.58],[1.006,1.94,.77],[2.17,.92,.98],
    [-2.09,.87,1.32],[-.78,1.87,.56],[1.7,-1.58,1.25],[-1.78,-1.38,1.16]];
  for(const [x,z,h] of trees) {
    for(let n=0;n<4;n++){
      const radius=h*(.254-.045*n);
      const y=.331+n*.172;
      model.add(new THREE.ConeGeometry(radius,h*.38,12),[x,h*y,z],pine);
      model.add(new THREE.ConeGeometry(radius*.934,h*.365,12),[x,h*(y+.067),z],snow);
      for(let i=0;i<5;i++){
        const a=rng.range(0,6.28);
        const p=[x+radius*.946*Math.sin(a),h*(y-.117),z+radius*.946*Math.cos(a)];
        model.add(new THREE.OctahedronGeometry(.023),p,i%2?0xfc5b47:glow);
      }
    }
  }
  for(let i=0;i<24;i++) {
    const a=rng.range(0,6.28),r=rng.range(1.94,2.61);
    const geo=new THREE.SphereGeometry(rng.range(.09,.28),10,6);
    geo.scale(1,.46,1);
    model.add(geo,[r*Math.cos(a),0,r*Math.sin(a)],snow);
  }
  return model.finish();
}

export function makeVillage(group) {
  const village=new THREE.Group(), cabin=cottage();
  cabin.position.set(-1.34,0,1.648);
  cabin.rotation.y=.464;
  const lamp=new THREE.PointLight(0xffaa43,1.21,1.61,2);
  lamp.position.set(-1.015,.514,2.316);
  village.position.y=-.166;
  village.add(cabin,grove(),lamp);
  group.add(village);
  return village;
}
