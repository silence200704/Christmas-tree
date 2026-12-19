import * as THREE from '../../vendor/three.module.min.js';
import {staffPosition,notePosition} from './staff.js';
import {createParticles} from './particles.js';
import {vertexSource, fragmentSource} from './shader.js';
import {ramp, mix, clamp} from '../runtime/math.js';
import {shootingAt, starAt} from '../runtime/timeline.js';
import {treeTipY, crownGeometry} from './star.js';

const channels = {position:[3,0], ink:[3,3], shimmer:[4,6], part:[3,10]};

function pointCloud() {
  const geometry = new THREE.BufferGeometry();
  const interleaved = new THREE.InterleavedBuffer(createParticles(),13);
  for (const [name, [size, offset]] of Object.entries(channels)) {
    geometry.setAttribute(name,new THREE.InterleavedBufferAttribute(interleaved,size,offset));
  }
  return geometry;
}

function scorePoint(here,spin,width) {
  const theta=here.angle+spin;
  const radius=width*here.radius;
  return new THREE.Vector3(radius*Math.cos(theta),here.y,radius*Math.sin(theta));
}

export function scoreHead(t,spin,width) {
  return scorePoint(staffPosition(t),spin,width);
}

export function treeMotion(state,view) {
  const {time,elapsed,height,automatic,yaw} = state;
  const launch = ramp(shootingAt,5.3,time);
  const front = 1.016*ramp(5.19,11.24,time) - .008;
  const spin = elapsed*.222 + yaw + .16;
  const grow = automatic && time<18 ? ramp(starAt-.54,starAt+.64,time) : ramp(.45,.96,height);
  const score = automatic && time<18 ? 1 : height;
  const tip = treeTipY * height;
  const star = new THREE.Vector3(0,tip + crownGeometry.innerRadius*(.82+.18*height),0);
  const start = new THREE.Vector3(0,1.32,0);
  const head = start.lerp(scoreHead(clamp(front),spin,view.widthScale),launch);
  if (launch < 1) head.y += Math.sin(launch*Math.PI)*1.55;
  const slot=notePosition(state.cue.note);
  const note=scorePoint(slot,spin,view.widthScale);
  note.y*=score;
  const noteLight=ramp(0,.68,note.z/slot.radius)*ramp(.32,.91,score)*Number(front>slot.t);
  return {grow,spin,front,score,star,head,tip,launch,note,noteLight};
}

export function makeTree(scene) {
  const uniforms = {crystal:{value:0}};
  for(const name of ['motion','stages','sound','drag','lens']) {
    uniforms[name] = {value:new THREE.Vector4()};
  }
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader:vertexSource, fragmentShader:fragmentSource,
    depthWrite:false, transparent:true, blending:THREE.AdditiveBlending,
    premultipliedAlpha:true,
  });
  const points = new THREE.Points(pointCloud(), material);
  points.frustumCulled=false;
  points.renderOrder=4;
  scene.add(points);

  function draw(state,view,figure) {
    const {time,elapsed,height,globe,pointer,cue} = state;
    const {grow,spin,front,score} = figure;
    const galaxy = .17 + ramp(3.6,6.53,time)*.83;
    const leaves = ramp(5.95,8.4,time);
    const orbit = ramp(15.03,16.41,time)*grow;
    uniforms.crystal.value=ramp(.63,.971,view.flat);
    uniforms.motion.value.set(elapsed,spin,height,front);
    uniforms.stages.value.set(leaves,galaxy,grow,orbit);
    uniforms.sound.value.set(cue.note,cue.accent,cue.beat,cue.wave);
    uniforms.drag.value.set(pointer.x,pointer.y,pointer.pull,view.widthScale);
    const optical = .073 * mix(1.04,1.2,globe) * view.focal * view.dpr;
    uniforms.lens.value.set(optical,globe,score,-elapsed*.69);
  }
  return {draw, count:points.geometry.attributes.position.count};
}
