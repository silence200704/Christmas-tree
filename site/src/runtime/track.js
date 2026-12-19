// Keep the native media element on the fast path. If a local-file viewer
// cannot stream the data URL, decode the same embedded MP3 on demand.
function bufferTrack(url) {
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine)return null;
  const context=new Engine();
  let source=null, buffer=null, start=0, cursor=0, wanted=false;
  const bytes=Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),ch=>ch.charCodeAt(0));
  const loading=context.decodeAudioData(bytes.buffer);
  const position=()=>source?(context.currentTime-start)%buffer.duration:cursor;
  function pause() {
    wanted=false;
    if(!source)return;
    cursor=position();
    source.stop();source.disconnect();source=null;
    context.suspend().catch(()=>{});
  }
  function startFrom(t) {
    source=context.createBufferSource();
    source.loop=true;
    source.buffer=buffer;
    source.connect(context.destination);
    const offset=t%buffer.duration;
    start=context.currentTime-offset;
    source.start(0,offset);
  }
  async function play() {
    wanted=true;
    const resume=context.resume();
    buffer=await loading;
    await Promise.race([resume,new Promise(resolve=>setTimeout(resolve,460))]);
    if(!wanted)return;
    if(context.state!=='running')throw new DOMException('Tap to listen','NotAllowedError');
    if(!source)startFrom(cursor);
  }
  function seek(value) {
    cursor=value;
    if(source){
      source.stop();source.disconnect();
      startFrom(value);
    }
  }
  return {play,pause,position,seek,get playing(){return !!source&&context.state==='running';}};
}

export function makeTrack(audio) {
  let spare=null, cursor=0, generation=0;
  let preferred=audio.src;
  function seek(seconds) {
    cursor=seconds;
    if(spare)spare.seek(seconds);
    else if(audio.readyState>=1) audio.currentTime=seconds%(audio.duration||91.077);
  }
  audio.addEventListener('loadedmetadata',()=>{if(cursor>0)seek(cursor);});
  async function play() {
    const token=++generation;
    if(spare)return spare.play();
    let timer;
    try {
      const deadline=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Media unavailable')),3100);
      });
      await Promise.race([audio.play(),deadline]);
    }catch(error){
      if(token!==generation||error.name==='AbortError')return;
      if(error.name==='NotAllowedError')throw error;
      audio.pause();
      spare=bufferTrack(preferred);
      if(!spare)throw error;
      preferred='';
      spare.seek(cursor);
      await spare.play();
    }finally{clearTimeout(timer);}
  }
  function pause() {
    generation++;
    if(spare)spare.pause();
    else audio.pause();
  }
  return {play,pause,seek,
    get position(){return spare?spare.position():audio.currentTime;},
    get playing(){return spare?spare.playing:!audio.paused&&audio.readyState>=2;},
    get kind(){return spare?'decoded':'native';},
  };
}
