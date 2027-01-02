// What stands round the railway, beyond where he may go: the station house and the engine shed across the line, an old steam engine on show by the
// crossing, the signal cabin, the goods shed outside the west fence and the boda stage outside the east one. The shapes are in world-models.js (the
// studio's 024-soko-station); the line itself is in world-rail.js, what stands inside the yard in world-station.js. Load before world-ours.js.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, PI = Math.PI, E = PI / 2;
  // Out there nothing casts a shadow on the market and nobody bumps into it. Inside the yard (near) both are so.
  const far = (x, z, yaw, ...things) => ({ at: [x, z], yaw, edge: true, things: things.map(t => typeof t === "string" ? [t, 0, 0, 0, 0] : t) });
  const GREEN = { "236,80,41": "#5a9e46", "255,125,58": "#7fb653", "194,56,31": "#3f7c3a" }; // the same tree out of flower
  const near = (x, z, yaw, r, ...thing) => ({ at: [x, z], yaw, things: [[thing[0], 0, 0, 0, 0, thing[1]]], solid: [[0, 0, r, r]] });
  const LINE = -62.55, places = [
    // Across the line, from the west: the engine shed, the tanks that filled the engines, the station house, the garden, the old engine and the riders.
    far(-23.2, -69, 0.22, "engine-shed"), far(-14.4, -71, 0, "rusty-tanks"), far(-3.6, -67, 0, "station-house", ["chopbar-bench", -7.2, -0.75, 0, 0], ["chopbar-bench", 6.3, -0.75, 0, 0], ["parcel-cart", 7.8, -1.5, 0, 20], ["planter", -4.7, -2.9, 0, 0], ["planter", 4.7, -2.9, 0, 0]),
    far(8.3, -65, 0, "stone-garden"), far(17.5, -65.1, 0, "steam-engine"), far(21.0, -69.8, E, "boda-stage", ["boda", -1.3, -2.5, 0, 20], ["boda", 0.1, -2.6, 0, 16, { "207,47,42": "#2f74c8", "232,86,74": "#5c9ae0" }]),
    far(34.3, -65.2, 0, "signal-cabin"),
    // Outside the west fence the goods go by lorry.
    far(56.5, -68.4, 0, "goods-shed", ["flat-sacks", -1.2, -1.4, 1.05, 10], ["drinks-crates", 0.6, -1.5, 1.05, 0], ["cement-sacks", 4.6, -1.3, 1.05, 80]),
    // The signals and the wires go along the line.
    far(11.4, -62.4, 0, "semaphore"), far(41.5, -62.4, PI, "semaphore"),
    ...[-43, -27, -11, 5, 21, 37].map(x => far(x, LINE, 0, "telegraph-pole")), far(53, LINE, 0, "telegraph-end"),
    // Shade: a big flame tree with a bench round it in the yard, others about, some of them only green.
    near(32.8, -53.3, 0, 1.05, "flame-tree"), near(41.25, -50.3, 1, 0.3, "flame-tree-young", GREEN),
    far(-27.4, -46.6, 2, ["flame-tree-young", 0, 0, 0, 0, GREEN]), far(7.6, -69.5, 2, "flame-tree"), far(40.2, -67.2, 1, ["flame-tree-young", 0, 0, 0, 0, GREEN]), far(-12.6, -65.6, 4, ["flame-tree-young", 0, 0, 0, 0, GREEN]), far(56.8, -51.4, 3, "flame-tree")
  ];
  SK.sidings = { places };
})();
