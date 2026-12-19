import {releaseAt} from './timeline.js';

const element=id=>document.getElementById(id);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function bindPointer({timeline,music,frame,signature,playback}) {
  const surface=element('scene'), active=new Map();
  let start, previous, hold, span=0, lastName=-1000, held=false, dragged=false, multi=false;
  const gap=()=>distance(...active.values());
  function local(e) {
    const {left,top}=surface.getBoundingClientRect();
    return {x:e.clientX-left,y:e.clientY-top};
  }
  function aim(p) {
    const {width,height}=frame();
    timeline.point(2*p.x/width-1,1-2*p.y/height);
  }
  function tap(p) {
    const now=performance.now(),s=timeline.snapshot(),v=frame();
    if(s.paused) {playback();return;}
    if(s.time<releaseAt+.84) {timeline.openGift();return;}
    if(signature.visible&&Math.abs(p.x-signature.x)<signature.r && Math.abs(p.y-signature.y)<signature.r*.59){
      if(now-lastName<440) {timeline.wish();lastName=-1000;}
      else lastName=now;
      return;
    }
    if(v.starScale>.54&&distance(p,v.star)<Math.max(26,v.star.unit*.46)){
      timeline.fireworks();return;
    }
    timeline.toggleShape();
  }
  function down(e) {
    if(e.button!==0) return;
    music.wake();
    const p=local(e);
    surface.setPointerCapture(e.pointerId);
    active.set(e.pointerId,p);
    clearTimeout(hold);
    if(active.size===1){
      start=previous=p;aim(p);
      dragged=held=multi=false;
      hold=setTimeout(()=>{held=true;timeline.pull(true);},430);
    }else{
      multi=true;
      timeline.pull(false);
      if(active.size===2)span=gap();
    }
  }
  function move(e) {
    if(!active.has(e.pointerId)) return;
    const p=local(e);
    active.set(e.pointerId,p);
    if(active.size===2){
      const next=gap();
      if(span>12) timeline.magnify(next/span);
      span=next;
      return;
    }
    if(multi) return;
    aim(p);
    if(distance(start,p)>7) {
      clearTimeout(hold);
      dragged=true;
    }
    if(dragged&&!held) timeline.rotate(-(p.x-previous.x)*6.2/Math.min(frame().width,1024));
    previous=p;
  }
  function up(e) {
    if(!active.delete(e.pointerId))return;
    clearTimeout(hold);
    timeline.pull(false);
    if(e.type==='pointerup' && !multi && !dragged && !held) tap(local(e));
  }
  surface.addEventListener('pointerdown',down);
  surface.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,up);
  surface.addEventListener('contextmenu',e=>e.preventDefault());
  surface.addEventListener('wheel',e=>{
    e.preventDefault();
    timeline.magnify(Math.exp(-Math.max(-320,Math.min(320,e.deltaY))*.00112));
  },{passive:false});
}

export function bindControls(options) {
  const {timeline,music}=options;
  const panel=element('controls'),guide=element('guide'),button=element('pause'),ball=element('ball');
  let restTimer,noteTimer,resumeGuide=false;
  function wake(){
    panel.classList.remove('rest');
    clearTimeout(restTimer);
    restTimer=setTimeout(()=>panel.classList.add('rest'),3800);
  }
  function notice(label) {
    const node=element('notice');
    node.textContent=label;node.classList.add('show');
    clearTimeout(noteTimer);
    noteTimer=setTimeout(()=>node.classList.remove('show'),1320);
  }
  function sync(){
    const s=timeline.snapshot();
    button.title=s.paused?'继续动画':'暂停动画';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(s.paused));
    ball.setAttribute('aria-pressed',String(s.sphere));
  }
  function playback(){
    const paused=timeline.pause();
    music.setPaused(paused);sync();
  }
  function reset() {
    timeline.reset();music.seek(0);music.setPaused(false);sync();
  }
  function globe() {
    timeline.toggleGlobe();sync();
    notice(timeline.snapshot().sphere?'水晶球':'雪夜星河');
  }
  function snow() {
    timeline.weather();
    notice(['轻雪','大雪','暴风雪'][timeline.snapshot().snow]);
  }
  function help() {
    const show=guide.hidden;
    if(show) resumeGuide=!timeline.snapshot().paused;
    if(resumeGuide) playback();
    guide.hidden=!show;
    element('help').setAttribute('aria-expanded',String(show));
    element(show?'close':'help').focus({preventScroll:true});
  }
  function key(e) {
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(!guide.hidden){if(e.key==='Escape')help();return;}
    if(e.target instanceof HTMLButtonElement && (e.key===' '||e.key==='Enter')) return;
    const action=({' ':playback,r:reset,m:music.changeMusic,g:globe,s:snow,
      arrowup:()=>{if(timeline.snapshot().height<.5)timeline.toggleShape();},
      arrowdown:()=>{if(timeline.snapshot().height>=.5)timeline.toggleShape();},
      f:timeline.fireworks,'?':help})[e.key.toLowerCase()];
    if(action){e.preventDefault();action();wake();}
  }
  guide.addEventListener('click',e=>{if(e.target===guide)help();});
  for(const [id,fn] of Object.entries({help,close:help,replay:reset,pause:playback,ball:globe,snow})){
    element(id).addEventListener('click',fn);
  }
  bindPointer({...options,playback});
  document.addEventListener('keydown',key);
  for(const type of ['pointermove','pointerdown','focusin']) document.addEventListener(type,wake,{passive:true});
  panel.hidden=false;
  wake();sync();
  return {reset,playback,globe,snow};
}
