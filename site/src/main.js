import {makeSoftware} from './compat/ornaments.js';
import {makeTimeline} from './runtime/timeline.js';
import {soundtrack} from './runtime/music.js';
import {bindControls} from './runtime/controls.js';
import {makeView,makeStudio} from './world/studio.js';
import {makeGarden} from './world/garden.js';
import {makeGlobe} from './world/globe.js';
import {makeGift} from './world/gift.js';
import {makeTree} from './tree/tree.js';
import {contextLayer} from './effects/light.js';
import {background,snowfall} from './effects/atmosphere.js';
import {magic} from './effects/magic.js';
import {makeLetters} from './effects/lettering.js';

const element=id=>document.getElementById(id);

function makeArtwork(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
  if(!gl) return makeSoftware(canvas);
  const studio=makeStudio(canvas,gl);
  const gift=makeGift(studio.scene);
  const tree=makeTree(studio.scene);
  const globe=makeGlobe(studio.scene);
  const garden=makeGarden(studio.scene);
  function draw(state,view) {
    gift.draw(state);
    globe.draw(state);
    garden.draw(state,view);
    tree.draw(state,view,view.figure);
    studio.draw(state,view);
  }
  return {draw,resize:studio.resize,mode:'WebGL 2',count:tree.count};
}

function makeShow(timeline,music) {
  const back=contextLayer(element('sky')),fore=contextLayer(element('magic'));
  let world;
  const deviceCanvas=element('tree');
  const frame=makeView(),letters=makeLetters();
  const box=element('scene');
  let view,quality=1,lag=0;
  function resize() {
    const width=box.clientWidth,height=box.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(3350000/(width*height)));
    for(const layer of [back,fore]) layer.resize(width,height,Math.min(dpr,2));
    for(const layer of [world,frame])layer.resize(width,height,dpr*quality);
  }
  function render(dt) {
    if(dt>0 && view?.dpr>1.18) {
      lag=dt>.041?lag+dt:Math.max(0,lag-dt);
      if(lag>2.3) {quality*=.8;lag=0;resize();}
    }
    const state=timeline.update(dt);
    state.cue=music.sample(state.elapsed);
    view=frame.frame(state);
    background(back.clear(view),state,view);
    world.draw(state,view);
    const g=fore.clear(view);
    magic(g,state,view);
    snowfall(g,state,view);
    letters.draw(g,state,view);
    element('winter').style.opacity=1-.58*view.flat-.28*view.flight;
    element('winter').style.transform='translateX(-50%) scale('+(1+.137*view.flight+.025*view.opening)+') scaleY('+(1+.26*view.opening)+')';
  }
  function stats(){
    const {width,height,dpr,star,base,starScale,globeCenter}=view;
    return {...timeline.snapshot(),viewport:{width,height,dpr},star,base,starScale,globeCenter,
      audio:music.status(),particles:world.count,mode:world.mode,signature:letters.signature};
  }
  function useSoftware() {
    const next=document.createElement('canvas');
    next.id='tree';
    deviceCanvas.replaceWith(next);
    world=makeSoftware(next);
    resize();render(0);
  }
  deviceCanvas.addEventListener('webglcontextlost',useSoftware,{once:true});
  try {
    world=makeArtwork(deviceCanvas);
    resize();render(0);
  } catch(error) {
    console.warn('Switching to canvas',error.message);
    useSoftware();
  }
  const controls=bindControls({timeline,music,frame:()=>view,signature:letters.signature});
  function updateSize(){resize();render(0);}
  if(window.ResizeObserver)new ResizeObserver(updateSize).observe(box);
  else window.addEventListener('resize',updateSize);
  window.addEventListener('pageshow',updateSize);
  window.visualViewport?.addEventListener('resize',updateSize);
  return {controls,stats,render};
}

async function begin() {
  const timeline=makeTimeline(),music=soundtrack(element('song'));
  if(document.fonts)await Promise.allSettled([
    document.fonts.load('192px "Christmas Notation"','\uE1D5'),
    document.fonts.load('124px "Christmas Script"','Merry Christmas ZYX'),
  ]);
  const {controls,stats,render}=makeShow(timeline,music);
  let previous=performance.now(),stamp=previous;
  function frame(now) {
    if(now-stamp>=15.7) {
      const delta=Math.max(0,now-previous);
      stamp=now-Math.min(5,(now-stamp)%16.667);
      previous=now;
      if(!document.hidden&&!timeline.snapshot().paused)render(Math.min(.44,delta*.001));
    }
    requestAnimationFrame(frame);
  }
  function seek(t){timeline.seek(t);music.seek(t);render(0);}
  document.addEventListener('visibilitychange',()=>{
    stamp=previous=performance.now();
    music.setPaused(document.hidden||timeline.snapshot().paused);
  });
  window.christmas={stats,seek,...controls};
  element('loading').hidden=true;
  music.play();
  requestAnimationFrame(frame);
}

begin().catch(error=>{
  console.error(error);
  element('loading').textContent='请把这份礼物保存到本机，用浏览器打开';
});
