import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTimeline, starAt} from '../site/src/runtime/timeline.js';
import {randomStream} from '../site/src/runtime/math.js';
import {addStar, crownGeometry, treeTipY} from '../site/src/tree/star.js';
import {noteCount, notePosition, staffPosition} from '../site/src/tree/staff.js';
import {treeMotion} from '../site/src/tree/tree.js';

test('the tree grows, folds into a snowflake and rises again', () => {
  const clock = makeTimeline();
  assert.equal(clock.snapshot().height, 0);
  assert.equal(clock.update(starAt).height, 1);
  clock.seek(49);
  assert.equal(clock.snapshot().height, 0);
  assert.equal(clock.update(11).height, 1);
});

test('a second tap reverses motion, and replay restores automatic timing', () => {
  const clock = makeTimeline();
  clock.seek(31);
  clock.toggleShape();
  const falling = clock.update(.16);
  assert.ok(falling.height > 0 && falling.height < 1);
  clock.toggleShape();
  assert.ok(clock.update(.16).height > falling.height);
  const held = clock.update(18);
  assert.equal(held.automatic, false);
  assert.equal(held.target, 1);
  assert.ok(Math.abs(held.height - 1) < 1e-9);
  clock.reset();
  assert.equal(clock.snapshot().automatic, true);
  assert.equal(clock.snapshot().time, 0);
});

test('pause stops both the timeline and globe transition', () => {
  const clock = makeTimeline();
  clock.toggleGlobe();
  clock.update(.25);
  clock.pause();
  const frozen = clock.snapshot();
  assert.equal(clock.update(10).elapsed, frozen.elapsed);
  assert.equal(clock.snapshot().globe, frozen.globe);
  clock.pause();
  assert.ok(clock.update(.25).globe > frozen.globe);
});

test('the first crown particle and the inner corner stay anchored at the tip', () => {
  let first;
  addStar(point => {first ??= point;}, randomStream());
  assert.ok(Math.hypot(first.x, first.z) < 1e-9);
  assert.equal(first.y, treeTipY);
  const clock = makeTimeline();
  clock.seek(31);
  clock.toggleShape();
  for (const dt of [0, .1, .24, .52]) {
    const state = clock.update(dt);
    const pose = treeMotion({...state, cue:{note:0}}, {widthScale:.82});
    const notch = pose.star.y - crownGeometry.innerRadius * (.82 + .18 * state.height);
    assert.ok(Math.abs(notch - pose.tip) < 1e-9);
  }
});

test('each note is on the same helix as the staff', () => {
  assert.equal(noteCount, 15);
  let previous = 0;
  for (let i = 0; i < noteCount; i++) {
    const note = notePosition(i);
    const line = staffPosition(note.t);
    assert.equal(note.angle, line.angle);
    assert.ok(note.radius > line.radius);
    assert.ok(previous < note.t && note.t < 1);
    previous = note.t;
  }
});
