import * as THREE from '../../vendor/three.module.min.js';
import {ramp, mix, envelope, clamp} from '../runtime/math.js';
import {sphereGeometry} from './glass.js';
import {treeMotion} from '../tree/tree.js';

const tangent = Math.tan(THREE.MathUtils.degToRad(34/2));
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function framing(state, aspect) {
  const {time,globe,zoom,height,automatic} = state;
  const opening = 1-ramp(3.48,5.41,time);
  const flat = automatic && time<18 ? 0 : 1-height;
  const flight = (reduced ? 0 : 1) * envelope(10.02,12.87,14.38,17.45,time);
  const climb = ramp(12.24,14.61,time);
  const slim = ramp(.75,.425,aspect);
  const widthScale = mix(1-.22*slim, .93,globe);
  const standard = Math.max(10.12+1.04*slim,5.95*widthScale/aspect);
  const ball = Math.max(13.64,9.35/aspect);
  const box = Math.max(4.47,3.29/aspect);
  let span = mix(standard,ball,globe);
  span = mix(span,box,opening)/mix(zoom,Math.min(1.086,zoom),globe);
  const pitch = mix(mix(.107+1.10*flat,.076,globe),.238,opening);
  const center = mix(mix(2.967-flat*2.55,2.28+.27*slim,globe),1.22+.195*slim,opening);
  span*=1-.016*flat*(1-globe);
  const distance = span/(2*tangent);
  const radius = mix(distance*Math.cos(pitch),mix(1.46,1.95,climb),flight);
  const y = mix(center + distance*Math.sin(pitch),mix(2.05,5.6,climb),flight);
  const aim = mix(center,mix(3.57,5.88,climb),flight);
  const pan = Math.sin(time*1.35)*flight*.32;
  return {opening,flight,flat,widthScale,span,radius,y,aim,pan};
}

export function makeView() {
  const camera = new THREE.PerspectiveCamera(34,1,.048,150);
  const v = new THREE.Vector3();
  const view = {camera, width:1,height:1,dpr:1,project,point};
  function resize(width,height,dpr) {
    Object.assign(view,{width,height,dpr,focal:height/(2*tangent)});
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
  }
  function project(input) {
    v.copy(input);
    const z = -v.applyMatrix4(camera.matrixWorldInverse).z;
    v.applyMatrix4(camera.projectionMatrix);
    return {x:(1+v.x)*view.width/2,y:(1-v.y)*view.height/2,z,unit:view.focal/Math.max(.1,z)};
  }
  function point(x,y,z) {return project(v.set(x,y,z));}

  function frame(state) {
    const f = framing(state,camera.aspect);
    Object.assign(view,f);
    camera.position.set(f.pan,f.y,f.radius);
    camera.lookAt(0,f.aim,0);
    camera.updateMatrixWorld();
    const figure = treeMotion(state,view);
    const globeCenter=point(0,sphereGeometry.center,0);
    const rad=sphereGeometry.radius;
    globeCenter.r=globeCenter.unit*rad/Math.sqrt(1-(rad/globeCenter.z)**2);
    Object.assign(view,{
      star:project(figure.star),starScale:figure.grow,base:point(0,-.05,0),
      head:project(figure.head),globeCenter,figure,
    });
    return view;
  }
  return {resize,frame};
}

export function makeStudio(canvas,gl) {
  const renderer = new THREE.WebGLRenderer({
    canvas, context:gl, alpha:true, antialias:true, powerPreference:'high-performance',
  });
  renderer.setClearColor(0x000000,0);
  const scene = new THREE.Scene();
  const ambient = new THREE.HemisphereLight(0xffebf7,0x9d3355,1.42);
  const key = new THREE.DirectionalLight(0xffe6dd,1.61);
  key.position.set(4,7,4);
  const rim = new THREE.DirectionalLight(0xffb7c2,2.17);
  rim.position.set(-3,4,-4);
  const fill = new THREE.DirectionalLight(0xbcd7ff,.73);
  fill.position.set(-4,1,2);
  const light = new THREE.PointLight(0xff8b9d,0,7,2);
  light.position.set(0,2.45,1);
  scene.add(ambient,key,rim,fill,light);
  function resize(w,h,dpr) {renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);}
  function draw(state,view) {
    light.intensity=.87+state.cue.beat*.46 + 7*envelope(3.03,3.7,4.33,5.4,state.time);
    renderer.render(scene,view.camera);
  }
  return {scene,resize,draw,renderer};
}
