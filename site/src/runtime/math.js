export const TAU = Math.PI * 2;
export const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const mix = (a, b, t) => a + (b - a) * t;

export function ramp(start, end, t) {
  const k = clamp((t - start) / (end - start));
  return k * k * (3 - 2 * k);
}

export function envelope(a, b, c, d, t) {
  return ramp(a, b, t) * (1 - ramp(c, d, t));
}

export function randomStream(initial = 20261119) {
  let seed = initial;
  function random() {
    seed = seed + 0x6D2B79F5 | 0;
    let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  }
  const range = (low, high) => mix(low, high, random());
  const normal = () => Math.sqrt(-2 * Math.log(Math.max(random(), 1e-8))) * Math.cos(TAU * random());
  return {random, range, normal};
}
