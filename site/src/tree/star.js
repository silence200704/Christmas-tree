export const crownGeometry = {
  centerY: 5.90, innerRadius: .15, outerRadius: .34,
  tipBase: 4.65, treeCeiling: 5.57,
};
export const treeTipY = crownGeometry.centerY - crownGeometry.innerRadius;

export function addStar(add, rng) {
  const vertices = Array.from({ length: 10 }, (_, index) => {
    const angle = Math.PI / 2 + index * Math.PI / 5;
    const radius = index % 2 === 0 ? crownGeometry.outerRadius : crownGeometry.innerRadius;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  });
  for (let index = 0; index < 1100; index++) {
    // Seed the bottom inward corner as well as the other edges.
    const sector = index < 24 ? 5 : Math.floor(rng.random() * 10);
    const first = vertices[sector], second = vertices[(sector + 1) % 10];
    const edge = index < 190;
    const radial = index === 0 ? 1 : edge ? rng.range(.97, 1) : Math.sqrt(rng.random());
    const along = index === 0 ? 0 : index < 24 ? rng.range(0, .035) : rng.random();
    const x = radial * (first.x * (1 - along) + second.x * along);
    const y = radial * (first.y * (1 - along) + second.y * along);
    const notchDistance = Math.hypot(x, y + crownGeometry.innerRadius);
    const depth = Math.min(1, notchDistance / .12);
    add({ x, y: crownGeometry.centerY + y, z: rng.range(-.12, .12) * depth, kind: 2.25,
      size: rng.range(.44, .80), brightness: edge ? .96 : rng.range(.65, 1.0),
      color: rng.random() < .35 ? [1,.91,.95] : [1,.76,.86] });
  }
}
