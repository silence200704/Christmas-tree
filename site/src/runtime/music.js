import {makeTrack} from './track.js';
import {noteEvents} from './phrases.js';
import {clamp} from './math.js';

const refrains = [
  [23.82, 24.08, 24.34, 24.86, 25.12, 25.37, 25.90, 26.16, 26.44, 26.85, 26.98, 28.04, 28.30, 28.56, 28.82],
  [32.20, 32.49, 32.75, 33.27, 33.54, 33.80, 34.31, 34.59, 34.85, 35.12, 35.38, 36.47, 36.74, 37, 37.26],
  [65.02, 65.28, 65.53, 66.04, 66.29, 66.53, 67.03, 67.28, 67.53, 67.79, 68.05, 69.08, 69.33, 69.58, 69.94],
  [73.41, 73.66, 73.90, 74.42, 74.67, 74.91, 75.42, 75.66, 75.91, 76.16, 76.41, 77.45, 77.70, 77.95, 78.20],
];

function indexBefore(time) {
  let low = 0, high = noteEvents.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (noteEvents[middle][0] <= time * 1000) low = middle + 1;
    else high = middle;
  }
  return Math.max(0, low - 1);
}

export function cueAt(time) {
  const i = indexBefore(time);
  const [ms, strength] = noteEvents[i];
  const age = Math.max(0, time - ms / 1000);
  let note = i % 15;
  let accent = Math.exp(-age * 6);
  for (const melody of refrains) {
    if (time < melody[0] || time > melody[14] + .32) continue;
    note = 0;
    while (note < 14 && time >= melody[note + 1]) note++;
    accent = Math.exp(-(time - melody[note]) * 4.6);
    break;
  }
  const beat = clamp(strength * .009) * Math.exp(-age * 7.5);
  const phrase = refrains.find(notes => time >= notes[0] && time < notes[0] + 2);
  const wave = phrase ? (time - phrase[0]) / 1.8 : -1;
  return {note, beat, accent, wave};
}

export function soundtrack(audio) {
  const unlock=document.getElementById('unlock');
  const toggle=document.getElementById('music-toggle');
  const track=makeTrack(audio);
  let desired=true, frozen=false, blocked=false, pending=false, unavailable=false;
  let elapsed=0;
  function sync() {
    const on=desired&&!blocked&&!unavailable;
    toggle.setAttribute('aria-pressed',String(on));
    toggle.title=unavailable?'请用支持音频的浏览器打开':on?'暂停音乐':'播放音乐';
    toggle.setAttribute('aria-label',toggle.title);
    unlock.hidden=!blocked||!desired||frozen;
    unlock.textContent=unavailable?'请用浏览器播放音乐':'轻触开启音乐';
  }
  async function play() {
    if(!desired||frozen||pending)return;
    pending=true;
    if(blocked)track.seek(elapsed);
    try {
      await track.play();
      blocked=unavailable=false;
    } catch(error) {
      blocked=true;
      unavailable=error.name!=='NotAllowedError';
    } finally {
      pending=false;
      sync();
    }
  }
  function wake() {
    if(desired&&!track.playing&&!frozen) play();
  }
  function changeMusic() {
    desired=blocked||!desired;
    if(desired)play();
    else track.pause();
    sync();
  }
  function setPaused(value) {
    frozen=value;
    if(frozen) track.pause();
    else wake();
    sync();
  }
  function sample(seconds) {
    elapsed=seconds;
    const time=desired&&!blocked&&track.playing?track.position:elapsed%91.077;
    return cueAt(time);
  }
  function seek(seconds) {elapsed=seconds;track.seek(seconds);}
  function status(){
    return {playing:track.playing,time:track.position,kind:track.kind,desired,blocked,unavailable};
  }
  unlock.addEventListener('click',wake);
  toggle.addEventListener('click',changeMusic);
  sync();
  return {play,wake,changeMusic,setPaused,seek,sample,status};
}
