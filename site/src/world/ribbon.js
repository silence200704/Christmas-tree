import * as THREE from '../../vendor/three.module.min.js';
import {RoundedBoxGeometry} from '../../vendor/RoundedBoxGeometry.js';

export function box(parent, material, dims, position, radius=.023) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(...dims,3,radius),material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function fabric(color,specular=0xf19b9e) {
  return new THREE.MeshPhongMaterial({
    color,specular,shininess:41,side:THREE.DoubleSide,
  });
}

function weave(curve,axis,width) {
  const rows=42,cols=12,positions=[],faces=[],edge=[[],[]];
  for(let i=0;i<=rows;i++) {
    const t=i/rows, mid=curve.getPoint(t), tangent=curve.getTangent(t);
    const across = new THREE.Vector3(...axis);
    across.addScaledVector(tangent,-across.dot(tangent)).normalize();
    across.applyAxisAngle(tangent,.55*Math.sin(4.6*t-.74));
    const normal=new THREE.Vector3().crossVectors(tangent,across);
    const taper=.63+.42*Math.sin(Math.PI*t)**.5;
    for(let j=0;j<=cols;j++) {
      const u=2*j/cols-1;
      const fold=(1-u*u)*(.019+.015*Math.cos(t*6.6)) + .004*Math.cos(u*11);
      const p=mid.clone().addScaledVector(across,width*u*taper).addScaledVector(normal,fold);
      if (j===0 || j===cols) edge[j?1:0].push(p);
      positions.push(p.x,p.y,p.z);
      if(!i || !j) continue;
      const m=i*(cols+1)+j, n=m-cols-1;
      faces.push(m,n,n-1,m,n-1,m-1);
    }
  }
  const mesh=new THREE.BufferGeometry();
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  return {mesh,edge};
}

function swathe(parent,materials,coords,axis,width) {
  const curve = new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));
  const {mesh,edge}=weave(curve,axis,width);
  parent.add(new THREE.Mesh(mesh,materials.silk));
  for(const side of edge) {
    const cord=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(side),42,.005,5,false);
    parent.add(new THREE.Mesh(cord,materials.gold));
  }
}

function tie(parent,mats,side) {
  const s=side;
  swathe(parent,mats,[
    [.02*s,.06,.02], [.23*s,.23,-.09*s], [.53*s,.39,-.04*s],
    [.74*s,.34,.045], [.76*s,.155,.1], [.54*s,.064,.14], [.21*s,.08,.09],[0,.063,.02],
  ],[0,.24,1],.142);
  swathe(parent,mats,[
    [.02*s,.06,.025],[.21*s,.105,.3*s],[.37*s,.05,.59*s],
    [.47*s,.012,.88*s],[.49*s,-.099,1.02*s],[.52*s,-.30,1.09*s],
    [.64*s,-.51,1.04*s],[.8*s,-.58,1.13*s],
  ],[1,0,0],.145);
}

function satin() {
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=4;
  const g=canvas.getContext('2d'),shine=g.createLinearGradient(0,0,128,0);
  for(const [p,c] of [[0,'#981331'],[.13,'#c92a49'],[.31,'#ea4b61'],[.56,'#c21542'],
    [.72,'#b21033'],[.91,'#d2254a'],[1,'#a01031']])shine.addColorStop(p,c);
  g.fillStyle=shine;g.fillRect(0,0,128,4);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshPhongMaterial({map,shininess:38,specular:0xe28065});
}

function wrapSides(group,mats,dimensions) {
  const [w,h]=dimensions,skin=satin();
  for(let side=0;side<4;side++){
    const strip=new THREE.Group();
    strip.rotation.y=side*Math.PI/2;
    group.add(strip);
    box(strip,skin,[.265,h+.008,.016],[0,0,w/2],.007);
    for(const x of [-.119,.119])box(strip,mats.gold,[.008,h+.012,.021],[x,0,w/2],.002);
  }
}

function bands(group,mats,dimensions) {
  const [w,h,d]=dimensions;
  for (let axis=0;axis<2;axis++) {
    const band=new THREE.Group();
    if(axis===1) band.rotation.y=Math.PI/2;
    group.add(band);
    const span=axis?w:d;
    box(band,mats.silk,[.265,h+.012,span+.012],[0,0,0],.018);
    for(const x of [-.119,.119]) {
      box(band,mats.gold,[.009,h+.018,span+.018],[x,0,0],.003);
    }
  }
}

export function ribbon(base,lid,dimensions) {
  const mats = {silk:fabric(0xb81342),gold:fabric(0xf7bd81,0xffedca)};
  wrapSides(base,mats,dimensions.body);
  bands(lid,mats,dimensions.lid);
  const bow=new THREE.Group();
  bow.position.y=dimensions.lid[1]*.5+.016;
  lid.add(bow);
  bow.rotation.y=-.14;
  tie(bow,mats,1);
  tie(bow,mats,-1);
  box(bow,mats.silk,[.26,.218,.302],[0,.105,.04],.092).rotation.z=.05;
  box(bow,mats.gold,[.028,.22,.309],[.083,.105,.04],.01).rotation.z=.05;
  return bow;
}
