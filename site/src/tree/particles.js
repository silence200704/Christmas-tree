// Layered point-cloud construction adapted from Singula-zero/stardust-christmas.
import { staffPosition } from './staff.js';
import { addScore } from './score.js';
import { addStar, crownGeometry, treeTipY } from './star.js';

import { randomStream, TAU } from '../runtime/math.js';
const palette = [[1,.60,.74], [1,.72,.82], [1,.82,.88], [.97,.48,.64]];


function createWriter(points, rng) {
  return ({ x, y, z, kind = 0, size, brightness, color, progress = 0, note = -1 }) => {
    const selected = color || palette[Math.floor(rng.random() * palette.length)];
    points.push(x, y, z, ...selected, size, brightness, rng.random() * TAU,
      rng.range(.45, 1.45), kind, progress, note);
  };
}

function addFoliage(add, rng) {
  for (let tier = 0; tier < 6; tier++) {
    const base = .04 + tier * .86;
    const tierShape = [1.02, .90, 1.10, .94, 1.08, .96][tier];
    const radius = 2.56 * Math.pow(1 - base / 5.65, .9) * tierShape;
    const amount = 10100 - tier * 1110;
    for (let index = 0; index < amount; index++) {
      const height = Math.pow(rng.random(), 1.6);
      const angle = rng.range(0, TAU);
      const edge = radius * Math.pow(1 - .81 * height, .93);
      const shell = rng.random() < .26 ? Math.sqrt(rng.random()) : rng.range(.7, 1.06);
      const r = edge * shell * (1 + .05 * Math.sin(angle * 17 + tier));
      add({ x: r * Math.cos(angle), z: r * Math.sin(angle),
        y: base + height * 1.22 - .12 * (r / radius) ** 2 + rng.normal() * .042,
        size: rng.range(.45, 1.02), brightness: rng.range(.43, .85) });
    }
  }
  for (let index = 0; index < 1980; index++) {
    const progress = index === 1979 ? 1 : (index + rng.random()) / 1980;
    const y = crownGeometry.tipBase + progress * (treeTipY - crownGeometry.tipBase);
    const angle = rng.range(0, TAU);
    const r = .355 * (1 - progress) ** 1.08 * Math.sqrt(rng.random());
    add({ x: r * Math.cos(angle), y, z: r * Math.sin(angle),
      size: rng.range(.43, .78), brightness: rng.range(.45, .77) });
  }
}

function addRibbon(add, rng) {
  for (let line = 0; line < 5; line++) {
    for (let index = 0; index < 1900; index++) {
      const t = (index + rng.random()) / 1900;
      const position = staffPosition(t, line - 2);
      const radius = position.radius + rng.normal() * .008;
      const {angle,y}=position;
      add({ x: radius * Math.cos(angle), y: y + rng.normal() * .006,
        z: radius * Math.sin(angle), kind: 1, progress:t, size: rng.range(.54, .84),
        brightness: rng.range(.86, 1.08), color: [1,.86,.93] });
    }
  }
}

function addGround(add, rng) {
  const gems = [[1,.47,.69],[.96,.65,.86],[.62,.66,1],[1,.81,.52]];
  for (let i = 0; i < 23000; i++) {
    const branch = i % 5;
    const r = .13 + rng.random() ** .76 * 4.15;
    const scatter = i % 3 === 0 ? rng.range(0,TAU) : rng.normal() * (.066 + .027*r);
    const angle = branch / 5 * TAU + Math.pow(r, .64) * 3.8 + scatter;
    const fade = Math.min(1, (4.28 - r) * .96);
    add({x: r * Math.cos(angle), y: -.084 + rng.normal() * (.016 + r * .012),
      z: r * Math.sin(angle), kind: 3, size: rng.range(.36, .86),
      brightness: rng.range(.25, .74) * fade, color:gems[i % 4], progress:r});
  }
  for (let i = 0; i < 4800; i++) {
    const arc = i % 3;
    const t = i / 4800, a = t * TAU + arc * 2.1;
    const r = 2.74 + arc * .24 + .09 * Math.sin(2*a) + rng.normal()*.005;
    add({x:r*Math.cos(a), z:r*Math.sin(a), y:-.02 + .047*Math.sin(a*2+arc),
      kind:3, size:rng.range(.46,.68), brightness:.63 * Math.sin(t*Math.PI)**4,
      color:gems[arc===1?3:0], progress:r});
  }
}

function addNeedles(add, rng) {
  // Each branch is a drooping frond. Side shoots grow in opposite pairs.
  for (let tier = 0; tier < 6; tier++) {
    const base = .04 + tier * .86;
    const scale = 2.56 * (1 - base / 5.65) ** .9 * [1.02,.90,1.10,.94,1.08,.96][tier];
    const count = 29 - tier*3;
    for (let b = 0; b < count; b++) {
      const theta = (b + rng.range(-.22,.22)) / count * TAU;
      const length = scale * rng.range(.97,1.1);
      const tilt = rng.range(-.13,.13);
      const gold = rng.random() < .14;
      for (let i = 0; i < 160; i++) {
        const t = (i + rng.random()) / 160;
        const s = (rng.random() ** 2) * (i % 2 ? 1 : -1) * (1-t)**.65;
        const r = length * (.415 + .585*t + .082*Math.abs(s));
        const a = theta + .10*s + tilt*t*t;
        const y = base + .72*(1-t)**1.62 + .07*Math.sin(7*t) + .105*Math.abs(s);
        add({x:r*Math.cos(a), z:r*Math.sin(a), y:y+rng.normal()*.011,
          size:rng.range(.44,.96), brightness:rng.range(.62,1.08),
          color:gold?[1,.72,.48]:[1,.72,.82]});
      }
    }
  }
}

function addLights(add, rng) {
  for (let i=0;i<510;i++) {
    const y = 5.42 * (1 - Math.sqrt(rng.random()));
    const a = rng.range(0,TAU);
    const r = 2.57 * (1 - y/5.65) ** .94 * rng.range(.79,1.08);
    add({x:r*Math.cos(a),z:r*Math.sin(a), y, kind:4, size:rng.range(.4,1.65),
      brightness: rng.range(.55,1.1), color:i%3?[1,.65,.77]:[1,.83,.46]});
  }
  for (let i=0;i<2400;i++) {
    const t = rng.random(), a = t*TAU, ring = i%2;
    const r = (.49+.2*ring) + rng.normal() * .006;
    add({x:r*Math.cos(a),y:5.89 + .14*Math.sin(a+ring*2.7)+rng.normal()*.005,
      z:r*Math.sin(a),kind:5,size:rng.range(.38,.72),brightness:.74*(1-t)**1.7,
      progress:t, color:ring?[1,.83,.56]:[1,.63,.81]});
  }
}

let cached;
export function createParticles() {
  if (cached) return cached;
  const points = [], rng = randomStream();
  const add = createWriter(points, rng);
  addFoliage(add, rng);
  addNeedles(add, rng);
  addRibbon(add, rng);
  addLights(add, rng);
  addScore({add,rng});
  addStar(add, rng);
  addGround(add, rng);
  cached=new Float32Array(points);
  return cached;
}
