// Bravura supplies the engraved SMuFL glyph; the scene renders its ink as stardust.
import {noteCount,notePosition} from './staff.js';
const FONT = '192px "Christmas Notation"';
const QUARTER_UP = '\uE1D5';
const NOTEHEAD = '\uE0A4';

function simpleNote() {
  const samples=[];
  for(let x=-16;x<=17;x++) {
    for(let y=-13;y<=105;y++){
      if ((x/16)**2+((y-.27*x)/11)**2<=1 || (x>=14&&y>2)) {
        samples.push({x:x/235,y:y/235,alpha:1});
      }
    }
  }
  return samples;
}

function rasterizeQuarterNote() {
  if (!document.fonts?.check(FONT, QUARTER_UP)) return simpleNote();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.font = FONT;
  const quarter = context.measureText(QUARTER_UP);
  const head = context.measureText(NOTEHEAD);
  if(!quarter.actualBoundingBoxAscent || !head.actualBoundingBoxRight) return simpleNote();
  const padding = 12;
  canvas.width = Math.ceil(quarter.actualBoundingBoxLeft + quarter.actualBoundingBoxRight) + padding * 2;
  canvas.height = Math.ceil(quarter.actualBoundingBoxAscent + quarter.actualBoundingBoxDescent) + padding * 2;
  const baseline = padding + quarter.actualBoundingBoxAscent;
  const originX = padding + quarter.actualBoundingBoxLeft;
  context.font = FONT;
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#fff';
  context.fillText(QUARTER_UP, originX, baseline);
  const centerX = originX + (head.actualBoundingBoxRight - head.actualBoundingBoxLeft) / 2;
  const centerY = baseline + (head.actualBoundingBoxDescent - head.actualBoundingBoxAscent) / 2;
  const scale = .13 / (head.actualBoundingBoxLeft + head.actualBoundingBoxRight);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const samples = [];
  for (let y = 1; y < canvas.height; y += 2) {
    for (let x = 1; x < canvas.width; x += 2) {
      const alpha = pixels[(y * canvas.width + x) * 4 + 3] / 255;
      if (alpha < .28) continue;
      samples.push({ x: (x + .5 - centerX) * scale,
        y: (centerY - y - .5) * scale, alpha });
    }
  }
  return samples.length?samples:simpleNote();
}

function writeQuarterNote({ add, rng, samples, placement }) {
  for (const sample of samples) {
    // The small angular span wraps genuine font ink around the cone surface.
    // Its direction keeps front-facing notes readable instead of mirrored.
    const angle = placement.angle - (sample.x + rng.normal() * .0004) / placement.radius;
    const radius = placement.radius + rng.normal() * .0006;
    add({
      x: radius * Math.cos(angle),
      y: placement.y + sample.y + rng.normal() * .0004,
      z: radius * Math.sin(angle),
      kind: 2, progress: placement.t, note: placement.index,
      size: rng.range(.50, .68),
      brightness: rng.range(.98, 1.24) * sample.alpha,
      color: [1, .91, .95],
    });
  }
}

export function addScore({add,rng}) {
  const samples=rasterizeQuarterNote();
  for(let index=0;index<noteCount;index++){
    writeQuarterNote({add,rng,samples,placement:notePosition(index)});
  }
}
