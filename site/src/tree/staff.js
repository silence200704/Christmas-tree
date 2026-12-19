import {TAU} from '../runtime/math.js';

const lineSpacing=.07;
const pitchSteps=[7,7,7,7,7,7,7,9,5,6,7,8,8,8,8];
export const noteCount=pitchSteps.length;

// The star that writes the score, the five rules and the glyphs all travel
// along this same helix. Positive Z faces the audience.
export function staffPosition(t,offset=0) {
  const angle=.5+t*TAU*4.35+.12*Math.sin(t*TAU*3);
  const radius=2.60*Math.pow(1-t*.98,.91);
  return {angle,radius,y:.03+5.43*t+offset*lineSpacing,t};
}

// Opening of Jingle Bells in C. E4 = step 0 and B4 is the middle line.
export function notePosition(index) {
  const t=.12+index/(noteCount-1)*.8;
  const here=staffPosition(t,(pitchSteps[index]-4)/2);
  return {...here,index,radius:here.radius+.026};
}
