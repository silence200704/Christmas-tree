import * as THREE from '../../vendor/three.module.min.js';
import {ramp} from '../runtime/math.js';
import {makeGlass} from './glass.js';
import {makePedestal} from './pedestal.js';
import {makeVillage} from './village.js';

export function makeGlobe(scene) {
  const group=new THREE.Group();
  const base=new THREE.Group(),glass=makeGlass();
  const wood=makePedestal(base);
  const village=makeVillage(base);
  group.add(glass,base);
  group.visible=false;
  scene.add(group);
  function draw(state) {
    const {globe,yaw,elapsed}=state;
    group.visible=globe>.002;
    if(!group.visible)return;
    const rise=ramp(.08,.92,globe);
    const reveal=ramp(.22,.985,globe);
    base.position.y=-1.06*(1-rise);
    base.scale.setScalar(Math.max(.001,rise));
    glass.material.uniforms.reveal.value=reveal;
    glass.material.uniforms.time.value=elapsed;
    glass.scale.setScalar(.96+.04*globe);
    glass.rotation.y=-yaw;
    wood.rotation.y=-yaw;
    village.rotation.y=-yaw+.13*Math.sin(elapsed*.19);
  }
  return {draw};
}
