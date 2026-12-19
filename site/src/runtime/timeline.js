import {clamp, ramp, mix} from './math.js';

export const INTRO = 29.2;
export const releaseAt = 3.18;
export const shootingAt = 3.86;
export const starAt = 14.84;

function automaticHeight(t) {
  if (t < 42.6) return ramp(6.35, starAt, t);
  // A snowflake interlude between choruses, twice per full recording.
  const phase = (t - 42.6) % 45.54449;
  return 1 - ramp(0, 5.4, phase) + ramp(8.6, 15.3, phase);
}

export function makeTimeline() {
  let elapsed = 0, time = 0, paused = false, manual = null;
  let height = 0, snow = 0, globe = 0, sphere = false, zoom = 1, yaw = 0;
  let burst = -100, secret = -100, serial = 0, sparkle = -100;
  const pointer = {x:0, y:0, active:false, pull:0};

  function update(delta) {
    const dt = paused ? 0 : delta;
    elapsed += dt;
    time += dt;
    const ease = rate => 1 - Math.exp(-dt * rate);
    if (manual === null) height = automaticHeight(time);
    else height = mix(height, manual, ease(1.95));
    pointer.pull = mix(pointer.pull, Number(pointer.active), ease(pointer.active ? 4 : 3.7));
    globe = mix(globe, Number(sphere), ease(3.1));
    if (Math.abs(globe - Number(sphere)) < .0005) globe = Number(sphere);
    return snapshot();
  }

  function snapshot() {
    return {time, elapsed, paused, height, collapse:1-height, automatic:manual === null,
      target:manual, yaw, zoom, snow, globe, sphere, burst, serial, secret, sparkle, pointer};
  }

  function skipEntrance() {
    if (time < INTRO) time = INTRO;
  }
  function toggleShape() {
    manual = (manual ?? height) > .5 ? 0 : 1;
    skipEntrance();
    secret = -100;
  }
  function toggleGlobe() {
    sphere = !sphere;
    if (time < INTRO || (sphere && height < .997)) {
      skipEntrance();
      manual = 1;
    }
  }
  function fireworks() {
    burst = elapsed;
    serial++;
  }
  function wish() {
    skipEntrance();
    if (height < .99) manual = 1;
    secret = elapsed;
    fireworks();
  }
  function openGift() {
    if (time < releaseAt) time = releaseAt;
    sparkle = elapsed;
  }
  function seek(value) {
    elapsed = time = Math.max(0, value);
    height = automaticHeight(time);
    manual = null;
    secret = burst = sparkle = -100;
    pointer.active = false;
    pointer.pull = 0;
  }
  function reset() {
    seek(0);
    paused = sphere = false;
    globe = yaw = 0;
    zoom = 1;
  }
  function point(x, y) {pointer.x = x; pointer.y = y;}
  return {update, snapshot, seek, reset, toggleShape, toggleGlobe, fireworks, wish, openGift, point,
    pull(value) {pointer.active = value;},
    rotate(delta) {yaw += delta;},
    magnify(ratio) {zoom = clamp(zoom * ratio, .76, 1.19);},
    weather() {snow = (snow + 1) % 3;},
    pause() {paused = !paused; return paused;},
  };
}
