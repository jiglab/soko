// Our own stalls, shop fronts and props, made in Blender, and where they stand in the market. The shapes are in world-models.js.
// world.js asks `gives` before it puts a drawn thing down, and calls `build` once before the market is baked together.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { node, add, vec, random } = SK.math, G = SK.marketProps, F = SK.kit.FLOATS, PACK = SK.marketModels, PI = Math.PI, E = PI / 2;

  // One place: at [x, z], facing yaw like everything in world.js. Within it, x runs to its left hand and y to its back.
  //   stall: a dressed stall from the pack, or things: [name, x, y, height, turn in degrees, colours to swap].
  //   solid: [x, y, half width, half depth], what nobody walks through. lift: for a ground sheet, clear of the painted paths.
  //   seller: [x, y, what is on the head]. folk: [x, y, turn, act, kid], others standing about: 0 faces the front. lamp: [x, y, height, reach].
  //   hot: [x, y, height, how much], a fire with something on it: smoke, and its light. paint: { thing: colours to swap, or a list, one for each of them }.
  //   edge: part of the town round the market, which casts no shadow on it.
  const stall = (name, x, z, yaw, seller, ...solid) => ({ stall: name, at: [x, z], yaw, seller, solid, lamp: [0, -0.8, 2.1, 4.6] });
  const shop = (name, x, z, yaw, w, front, back, more = {}) => ({ at: [x, z], yaw, solid: [[0, (back - front) / 2, w / 2, (back + front) / 2]], lamp: [0, -front - 0.9, 2.5, 5.5], ...more, things: [[name, 0, 0, 0, 0], ...(more.things || [])] });
  // The same bus or motorbike in another paint: each colour's own numbers, and what it becomes.
  const GREEN = { "244,189,43": "#2f9e6b", "245,185,46": "#3aa978" }, SUN = { "241,237,226": "#f2c04a", "201,195,184": "#c9962f", "244,189,43": "#f4ead2", "245,185,46": "#f4ead2" }, BLUE = { "207,47,42": "#2f62b8", "232,86,74": "#4d86d8" };
  const LORRIES = ["", "#2f6fc4", "#2f9e6b", "#e8842c"].map(c => c ? { "217,67,47": c } : null);
  // Things on something that is itself turned: their places are its own.
  const on = (x, y, h, deg, list) => { const a = deg * PI / 180, c = Math.cos(a), e = Math.sin(a); return list.map(([name, u, v, up = 0, d = 0, swap]) => [name, x + u * c - v * e, y + u * e + v * c, h + up, d + deg, swap]); };
  // The traders' own shops and things, round where each of them stands (SPOTS in world.js). The painted boards are in world-stalls.js.
  const AT = { ziada: [-13, 33, 1.15], njeri: [-20, 17, 0.92], vusi: [20, 17, -0.85], adjoa: [-29, -2, 1.15], sunday: [29, -2, -0.95], graca: [-20, -22, 0.75], mulenga: [20, -22, -0.75], speciose: [-37, -20, E, 2.4] };
  const trader = (id, things, ...solid) => ({ at: AT[id].slice(0, 2), yaw: AT[id][2], lift: AT[id][3] || 0, things, solid });
  const lay = (name, h) => PACK.layouts[name].map(([n, x, y, up, d, s]) => [n, x, y, up + h, d, s]);
  // What a working place leaves about. Drawn things standing there give way.
  const bits = (x, z, yaw, things, ...solid) => ({ at: [x, z], yaw, things: things.map(([name, a = 0, b = 0, h = 0, deg = 0, swap]) => [name, a, b, h, deg, swap]), solid });
  // On the far side of the boom: so far along the road, so far to its left, turned so much from facing the market.
  const beyond = (u, v, turn, ...rest) => ({ ...bits(...SK.road.at(u, v), SK.road.YAW + turn, ...rest), edge: true });
  // The painted seats and the plastic chairs in other colours.
  const paint = (from, to) => Object.fromEntries(from.map((c, i) => [c, to[i]])), SEAT = Object.fromEntries(Object.entries({ teal: ["#17918a", "#0f6c67", "#45aea7"], yellow: ["#f2b632", "#c48d1c", "#f8cf6d"], violet: ["#7a4fb0", "#5b3888", "#9a75c8"] }).map(([k, v]) => [k, paint(["216,64,47", "171,48,31", "238,109,78"], v)]));
  const CHAIR = Object.fromEntries(Object.entries({ white: ["#f1ece0", "#cfc7b7", "#ffffff"], pink: ["#ee6fa0", "#c94c7d", "#ff9cc0"], green: ["#2f9e6b", "#237850", "#5cc092"] }).map(([k, v]) => [k, paint(["37,155,230", "24,120,189", "98,189,244"], v)]));
  const BARROW = { blue: paint(["63,138,95", "47,106,73", "95,168,124"], ["#2f6fc0", "#23548f", "#5f97d8"]), red: paint(["63,138,95", "47,106,73", "95,168,124"], ["#d8553a", "#a83c28", "#ec8468"]) };
  const line = (x, z, yaw) => bits(x, z, yaw, [["washing-line"]], [-1.62, 0, 0.1, 0.1], [1.62, 0, 0.1, 0.1]);
  const bush = (x, z, yaw, more = 0) => bits(x, z, yaw, more ? [["bush", -0.45, 0, 0, 10], ["bush", 0.5, 0.05, 0, 160]] : [["bush"]], [0, 0, more ? 0.95 : 0.5, 0.36]);
  // The information centre, a round room with a door at the front and one at the back (degrees: 0 is its right, 90 its back). Every piece of its wall is an outline
  // of its own, so that PoWBoT can go in.
  const INFO = (() => {
    const on = (deg, r, hw, hd) => { const a = deg * PI / 180; return [r * Math.cos(a), r * Math.sin(a), hw, hd, a + PI / 2]; }, each = (r, hw, hd, ...at) => at.map(a => on(a, r, hw, hd));
    return {
      at: [34, -23.6], yaw: -1.0, glow: 0.36, tiles: "africa", things: [["infocentre", 0, 0, 0, 0]], seller: [2.45, 3.35, "wrap"], folk: [[-3.55, 1.0, 1.35, "browse"], [-2.5, -2.4, 0.9, "browse"]],
      lamps: [[0, 0, 2.8, 5.5], [-2.75, -1.75, 2.5, 4], [2.75, -1.75, 2.5, 4], [-2.75, 1.75, 2.5, 4], [2.75, 1.75, 2.5, 4]],
      solid: [
        ...Array.from({ length: 24 }, (_, i) => -172.5 + 15 * i).filter(a => Math.abs(Math.abs(a) - 90) > 10).map(a => on(a, 4.89, 0.65, 0.13)),
        ...each(4.58, 0.56, 0.2, -37.5, -22.5, -7.5, 7.5), ...each(3.25, 0.42, 0.3, 37, 51, 65), ...each(4.48, 0.56, 0.22, 127.5, 142.5, -52.5, 22.5), // cases, desk, seats
        ...each(6.2, 0.82, 0.27, 165, 180, 195, -15, 0, 15), ...[[2.95, 5.55], [4.95, 3.3], [5.75, 0]].flatMap(([x, y]) => [[x, y], [-x, y], [x, -y], [-x, -y]].slice(0, y ? 4 : 2)).map(([x, y]) => [x, y, 0.18, 0.08]) // beds of green, posts
      ]
    };
  })();
  const PLACES = [
    // Njeri: her shop, the crates on its steps full, and the scale on its hook; one more counter beside it.
    trader("njeri", [["tv-kenya", 4.7, -0.5, 0, -43], ...on(0, 2.85, 0, 0, [["greengrocer", 0, 0], ["tomatoes", -2.3, -0.42, 0.823], ["mangoes", -1.75, -0.42, 0.823], ["onions", -1.2, -0.42, 0.823], ["sukuma", -2.3, -0.9, 0.583], ["avocados", -1.7, -0.9, 0.583], ["sukuma", -1.1, -0.9, 0.583, 180],
      ["tomatoes", -2.3, -1.35, 0.343, 180], ["mangoes", -1.7, -1.35, 0.343, 180], ["avocados", -1.05, -1.35, 0.343, 180], ["scale", -1.25, -1.66, 1.265]]),
      ...on(-4.75, 0.9, 0, 28, [["box-counter", 0, 0], ["tomato-heap", -0.3, -0.04, 0.7135], ["maize", 0.52, -0.02, 0.7135, 8], ["pumpkins", 1.3, -0.15, 0, 12], ["watermelons", 1.4, 0.5], ["basket-tall", -1.3, 0]])],
      [0, 3.3, 3.06, 2.3], [-4.75, 0.9, 1.05, 0.6]),
    // Vusi: his shop with the grill beside it, the sound system he once rented out, cold drinks and a table in the shade.
    trader("vusi", [["tv-mzansi", 4.75, -0.55, 0, -45.8], ...on(0, 3.0, 0, 0, [["spazashop", 0, 0], ["braai", 1.62, 1.12, 0.1]]), ["speakers", -3.55, 1.75, 0, 15], ["speakers", -4.55, 1.3, 0, 32], ["coolbox", -0.75, 1.75, 0, -4], ["coolbox", -4.9, 0.1, 0, 70],
      ["table", -3.6, -1.0, 0, 12], ["umbrella-blue", -3.65, -0.35, 0, 0, { "247,240,220": "#d8402f" }], ["chair-orange", -4.7, -1.05, 0, 95], ["chair-blue", -2.5, -0.8, 0, -80], ["stool-red", -3.4, -1.7, 0, 0]],
      [0, 4.02, 3.5, 1.9], [-3.55, 1.75, 0.5, 0.42], [-4.55, 1.3, 0.45, 0.45], [-0.75, 1.75, 0.38, 0.32], [-4.9, 0.1, 0.32, 0.38], [-3.6, -0.8, 0.8, 0.55], [-4.7, -1.05, 0.3, 0.32], [-2.5, -0.8, 0.3, 0.32]),
    // Adjoa: the chop bar with its tables laid, and one more outside.
    trader("adjoa", [["tv-ghana", -5.4, -0.9, 0, 40.1], ["chopbar", 0, 1.6, 0, 0], ...on(0, 1.6, 0.12, 0, [["chopbar-table", -1.75, 1.0], ["chopbar-bench", -1.75, 0.48], ["chair-blue", -2.2, 1.7], ["chair-orange", -1.35, 1.72], ["chopbar-table", 1.9, 1.05], ["chopbar-bench", 1.9, 0.52], ["chair-blue", 1.5, 1.74], ["chair-orange", 2.35, 1.72]]),
      ...on(4.95, 0.75, 0, -28.6, [["chopbar-table", 0, 0], ["chopbar-bench", 0, -0.82], ["chopbar-bench", 0, 0.78]]), ["basket-tall", 1.75, 0.25, 0, 0], ["tin", 2.6, 0.45, 0, 0]],
      [0, 3.5, 3.45, 1.9], [4.95, 0.75, 0.75, 0.95]),
    // Sunday: the barbershop, open, with everything he works with.
    trader("sunday", [["tv-nigeria", 5.9, -0.7, 0, -43], ["bench-short", 3.9, 0.9, 0, -34.4, SEAT.violet], ...on(0, 2.1, 0, 0, [["barber", 0, 0], ["barber-counter", 0.25, 1.9, 0.18], ["barber-mirror", 0.25, 2.155, 1.0222], ["barber-chair", 0.25, 0.98, 0.18, 205], ["fan", -1.45, 1.8, 0.18, 25], ["steriliser", -0.35, 1.93, 1.022], ["comb-jar", 0.92, 1.92, 1.022], ["clippers", 0.45, 1.82, 1.022], ["chair-orange", -1.75, -0.75, 0, -12]])],
      [0, 3.4, 2.45, 1.3], [-1.75, 1.35, 0.33, 0.33]),
    // Graça: her own stall of printed cloth, with the machine, a dress on its stand and her flags; more cloth on a table beside it.
    trader("graca", [["tv-mozambique", -4.9, -0.2, 0, 37.2], ...on(0, 0.9, 0, 0, PACK.layouts.graca),
      ...on(4.75, 1.3, 0, -28, [["cloth-table", 0, 0], ["capulana-pile", -0.42, 0, 0.66], ["capulana-pile-low", 0, 0, 0.66, 180], ["capulana-pile", 0.42, 0, 0.66, 180], ["satchel", 0, -0.62, 0, 10], ["capulana-rail", 0.1, 0.85]])],
      [-2.1, 1.5, 0.65, 0.55], [2.35, 1.35, 0.28, 0.28]),
    // Mulenga: his shop, sets to the ceiling, the bench inside, and on its plinth the wheel that is not for sale.
    trader("mulenga", [["tv-zambia", 5.6, -0.5, 0, -40.1], ...on(0, 3.05, 0, 0, [["radioshop", 0, 0], ["turbine", -2.36, -1.52, 0.523], ["soldering", -0.7, 0.6, 0.92], ["radio-open", -0.15, 0.6, 0.92], ["phone-open", 0.3, 0.5, 0.92]]), ["speakers", 4.0, 1.7, 0, -22], ["radio-saucepan", 4.75, 1.35, 0, -30], ["stool-red", -3.75, 1.5, 0, 0]],
      [0, 3.5, 3.06, 2.55], [4.0, 1.7, 0.45, 0.4]),
    // Ziada: her workshop, the bench PoWBoT wakes on, and what is nearly working.
    trader("ziada", [["tv-ziada", 5.2, -0.3, 0, -43], ...on(-0.6, 3.1, 0, 0, [["mender", 0, 0], ["fan", 1.05, -1.35, 0.14, -20]]), ["bicycle", -5.0, 2.7, 0, 55], ["jerrycan", 3.15, 1.0, 0, 20], ["speakers", 3.6, 2.2, 0, -25], ["radio-saucepan", -4.35, 1.2, 0, 24], ["wooden-chair", 1.15, 0.04, 0, 11]],
      [-0.6, 3.3, 3.2, 2.3], [-5.0, 2.7, 0.75, 0.6], [3.6, 2.2, 0.5, 0.42], [1.15, 0.04, 0.22, 0.22]),
    // Spéciose: the co-operative, with the box with three locks behind its railing, the cups, the drum over its fire, sacks, and beds of cherries at the rail.
    trader("speciose", [["tv-burundi", 5.35, -0.1, 0, -37.2], ...on(0, 2.85, 0, 0, [["coffeecoop", 0, 0], ["cups", -2.15, 0, 0.99], ["strongbox", 2.06, 1.3, 1.195]]), ["roaster", -3.7, 1.1, 0, 15], ["coffee-sacks", 2.75, 1.45, 0, 20], ["coffee-sack-open", 3.75, 1.2, 0, 0]],
      [0, 4.05, 3.46, 2.2], [-3.7, 1.1, 0.55, 0.45], [2.75, 1.45, 0.62, 0.5]),

    // The avenue, gate to tree. On each side three stalls face the path, about two metres apart, and two stand behind them opposite the gaps, so every one shows.
    stall("baskets", -5.8, 26.6, E, [-0.95, 0.68, "wrap"], [0, 0.05, 1.45, 0.8]), stall("books", -5.8, 21.4, E, [0.3, 0.72, "cap"], [0, -0.1, 1.35, 0.95]),
    stall("oranges", -5.8, 16.2, E, [0.2, 0.68, "scarf"], [0, 0.1, 1.45, 0.75], [1.55, -0.1, 0.4, 0.25]),
    stall("yams", -9.9, 23.5, -E, [0.12, 0.62, "cap"], [0, 0.05, 1.55, 0.8]), stall("kapenta", -9.9, 18.6, -E, [-0.15, 0.64, "wrap"], [0, 0.05, 1.55, 0.85], [1.9, -0.3, 0.27, 0.27]),
    stall("claypots", 5.8, 27.0, -E, [-0.15, 0.74, "scarf"], [0, 0.05, 1.55, 0.8]), stall("rolex", 5.8, 21.5, -E, [-0.45, 0.5, "cap"], [0, 0.12, 1.3, 0.8], [-1.78, -0.3, 0.3, 0.32]),
    stall("plastics", 5.8, 15.9, -E, [-0.5, 0.7, "wrap"], [0, 0.05, 1.45, 0.8], [1.79, 0, 0.18, 0.42]),
    stall("bread", 10.1, 24.5, E, [0.1, 0.68, ""], [0.1, 0.2, 1.6, 0.7]), stall("beans", 10.0, 19.4, E, [0.15, 0.74, "scarf"], [0, 0.05, 1.4, 0.8], [-1.78, 0, 0.3, 0.85]),
    stall("bananas", -8.3, 13.2, 1.2, [0.7, 0.3, "cap"], [0, 0.1, 0.35, 1.0]), stall("melons", -11.8, 16.4, 0.6, [-0.2, 0.85, "cap"], [0.1, 0, 1.4, 0.55]), stall("cane", 12.0, 16.3, -0.6, [-0.2, 0.85, "cap"], [0.1, 0, 1.4, 0.55]),

    // Shops behind it: three in a row on the right, the chemist on the left beside Ziada, two cabinets by the plaza.
    shop("butchery", 16.8, 24.2, -2.128, 3.66, 0.5, 2.27, { folk: [[-0.4, -1.3, 0, "browse"]] }),
    shop("salon", 14.4, 28.1, -2.128, 4.7, 0.9, 2.32, { folk: [[0.5, -1.9, 0.4, "browse"]], things: [["stool-red", -1.6, -0.75, 0, 0]] }),
    shop("duka", 11.9, 32.1, -2.128, 3.95, 0.8, 2.08, { folk: [[-0.4, -1.6, 0, "browse"], [0.5, -1.9, 0.3, "stand", true]], things: [["coolbox", 1.35, -0.75, 0.1, 0]] }),
    shop("chemist", -16.95, 23.5, 2.128, 5.04, 1.2, 2.54, { folk: [[1.2, -2.0, 0.3, "browse"]] }),
    shop("kiosk", -11.6, 12.8, 2.4, 2.2, 0.6, 1.53, { folk: [[0.2, -1.5, 0, "browse"]] }), shop("bakery", 8.5, 14.0, 2.45, 1.9, 0.5, 0.86, { folk: [[0.2, -1.5, 0, "browse"]] }),
    shop("moneybooth", 13.6, 39.8, PI, 2.4, 0.5, 1.6, { folk: [[0, -1.5, 0, "browse"], [0.9, -2.0, 0.2, "stand"]] }),

    // The south side of town, either side of the gate.
    shop("gatewall", 11.6, 46.4, PI, 5.93, 0.2, 0.6, { edge: true }), shop("hardware", 18.1, 46.4, PI, 6.96, 1.87, 2.9, { edge: true }),
    shop("tavern", 25.15, 46.4, PI, 6.46, 1.2, 3.26, { edge: true, folk: [[-1.2, -2.2, 1.6, "stand"], [-2.1, -2.2, -1.5, "stand"]] }), shop("videohall", 31.42, 46.4, PI, 6.21, 0.9, 4.1, { edge: true, folk: [[-0.9, -1.8, 0.2, "browse", true]], things: [["speakers", 2.2, -1.2, 0, 10]] }),
    shop("mosque", -12.3, 46.4, PI, 7.03, 2.46, 3.66, { edge: true, folk: [[1.6, -3.4, 1.5, "stand"], [0.7, -3.4, -1.6, "stand"]] }), shop("school", -20.26, 46.4, PI, 8.56, 1.0, 4.89, { edge: true, folk: [[-1.6, -2.4, 1.2, "stand", true], [-2.4, -2.1, -1.4, "stand", true], [-1.9, -3.1, 2.8, "stand", true], [2.6, -1.8, 0, "browse", true]] }),

    // The other three sides of town.
    shop("coasthouse", -46.2, 14.21, E, 7.53, 0.57, 4.1, { edge: true, folk: [[-1.4, -1.6, 1.3, "stand"], [-0.5, -1.7, -1.5, "stand"]] }), shop("coffee", -46.2, 21.23, E, 6.4, 0.78, 3.3, { edge: true, folk: [[0.6, -1.7, 0.2, "browse"]], things: [["coffee-sack-open", 2.6, -1.1, 0, 20]] }), shop("grocery", -46.2, 25.81, E, 2.63, 0.66, 2.1, { edge: true, folk: [[0, -1.6, 0, "browse", true]] }),
    // Juma's Hub: empty bottles are brought here (js/bottles.js). Beside the tyre mender, behind the scrap-iron drums.
    { at: [46.2, 1.21], yaw: -E, edge: true, things: [["recycling", 0, 0, 0, 0]], solid: [[-1.58, 1.72, 2.61, 2.38], [2.6, 1.9, 1.59, 2.2], [2.88, -0.24, 0.24, 0.24]], lamp: [0.4, -1.5, 2.5, 5.5] },
    bits(40.7, 4.0, -E, [["bicycle", 0, 0, 0, 78]], [0, 0, 0.85, 0.28]),
    shop("tyres", 46.2, 8.14, -E, 5.43, 1.04, 2.2, { edge: true, folk: [[0.6, -1.9, 0.2, "browse"]] }), 
    shop("tailor", -24.35, -43.4, 0, 6.45, 1.0, 2.6, { edge: true, folk: [[-1.2, -2.0, 0.2, "browse"]] }),

    // Two storeys each: the cinema at the end of its lane, the hotel with its back to the stage and its door to the station stairs, cloth near Graça, music near Mulenga, books beside the school.
    shop("cinema", -17.14, -43.4, 0, 7.76, 1.45, 3.2, { edge: true, folk: [[-1.4, -2.6, 0.2, "browse"], [1.7, -2.7, 1.5, "stand"], [2.5, -2.7, -1.5, "stand"]] }), shop("clothhouse", -31.38, -43.4, 0, 7.58, 0.92, 3.5, { edge: true, folk: [[0.3, -2.0, 0.2, "browse"]], things: [["stool-blue", 2.9, -0.7, 0, 0]] }),
    shop("hotel", -0.435, -46.25, PI, 10.76, 2.3, 3.4, { edge: true, home: 4, solid: [[0, 1.01, 5.38, 2.39], [0, -1.53, 2.27, 0.17], [0, -1.98, 1.67, 0.31]], folk: [[-2.9, -2.3, 1.2, "stand"]], things: [["bicycle", 3.9, -1.9, 0, 86]] }), shop("bookshop", -28.18, 46.4, PI, 7.16, 1.29, 3.4, { edge: true, folk: [[0.2, -2.2, 0.2, "browse", true]], things: [["planter", -3.1, -1.55, 0, 0]] }),
    shop("musicshop", 46.2, -13.93, -E, 7.9, 0.95, 3.6, { edge: true, folk: [[-1.6, -1.9, 0.1, "browse"]], things: [["speakers", -3.3, -1.2, 0, 12]] }), shop("photostudio", 46.2, 21.75, -E, 6.44, 1.37, 3.4, { edge: true, folk: [[1.0, -2.2, 0.3, "stand"]], things: [["planter", 2.7, -1.62, 0, 0]] }),

    // The laundry on the corner where the road to the town leaves, bicycles near Mulenga, fish near Adjoa, hats by the bookshop; electrics, low, where the
    // sun comes up, and the carpenter by the minibuses.
    shop("laundry", 16.4, -43.4, 0, 7.6, 1.48, 3.4, { edge: true, folk: [[0.4, -2.3, 0.2, "browse"]] }), shop("bikeshop", 46.2, -21.04, -E, 6.2, 1.79, 3.5, { edge: true, folk: [[1.3, -2.7, 0.3, "browse", true]], things: [["shop-bicycle", -1.9, -2.3, 0, 8]] }),
    shop("fishshop", -46.2, -2.1, E, 8.09, 0.98, 3.8, { edge: true, folk: [[-1.9, -1.9, 0.1, "browse"], [0.5, -2.3, 1.4, "stand"]], things: [["fish-crate", -3.3, -1.25, 0, 12]] }), shop("hatshop", -34.79, 46.4, PI, 5.94, 1.15, 3.5, { edge: true, folk: [[0.6, -2.1, 0.2, "browse"]], things: [["hat-stands", -1.7, -1.5, 0, 4]] }),
    shop("electrics", 46.2, 28.67, -E, 7.28, 1.21, 3.2, { edge: true, folk: [[-1.9, -2.0, 0.2, "browse"]], things: [["washing-machine", 2.75, -0.42, 0, 0]] }), shop("carpenter", 45.16, 36.4, -1.8239, 8.32, 1.76, 4.0, { edge: true, folk: [[0.4, -2.7, 1.5, "stand"], [1.3, -2.7, -1.5, "stand"]], things: [["plank-stack", -3.2, -2.35, 0, 6], ["wooden-chair", -1.9, -2.3, 0, -24]] }),

    // Ice cream beside the cinema, the shoe mender beside the fish; in the south-west, where the sun sets, the low milk bar and noodles; by the bicycles
    // the pottery, and on the corner the watchmaker, its tower outwards.
    shop("icecream", -9.54, -43.4, 0, 7.32, 2.02, 3.6, { edge: true, folk: [[0.9, -2.7, 0.2, "browse", true], [1.7, -2.8, -0.2, "stand"]] }), shop("noodleshop", -45.27, 38.71, 1.8151, 7.66, 1.65, 3.7, { edge: true, folk: [[0.6, -2.4, 0.3, "browse"]], things: [["stool-red", -2.6, -0.9, 0, 0], ["stool-red", -1.7, -0.9, 0, 30]] }),
    shop("milkbar", -46.2, 31.06, E, 7.74, 1.5, 4.1, { edge: true, folk: [[-0.6, -2.3, 0.2, "stand"], [0.5, -2.3, 1.5, "stand"]], things: [["milk-churns", 3.0, -1.9, 0, 15]] }), shop("shoemender", -46.2, -9.69, E, 6.96, 0.9, 3.7, { edge: true, folk: [[0.3, -1.9, 0.2, "browse"]], things: [["shoe-rack", 2.4, -1.35, 0, 0]] }),
    shop("pottery", 46.2, -27.75, -E, 7.0, 0.98, 3.6, { edge: true, folk: [[-0.7, -2.0, 0.2, "browse"]], things: [["big-jars", 2.6, -1.6, 0, 20], ["bowl-bench", -2.2, -1.5, 0, 0]] }), shop("watchmaker", 46.2, -34.72, -E, 7.3, 0.96, 4.0, { edge: true, folk: [[1.0, -2.0, 0.2, "browse"]], things: [["planter", 2.6, -1.35, 0, 0]] }),

    // Spices in the north-west with chocolate across the corner, lamps beside the painted hands, juice by the tyre mender. Two corners are cut: the silver-
    // smith and the carpenter follow the curve by the taxi rank, noodles and drums the one across from it. Places from the studio's 012-soko-market/edge.
    shop("spiceshop", -46.2, -37.97, E, 8.06, 1.15, 4.6, { edge: true, folk: [[0.4, -2.1, 0.2, "browse"], [2.4, -2.3, 1.5, "stand"]] }), shop("chocolate", -41.94, -43.4, 0, 7.92, 1.25, 4.4, { edge: true, folk: [[0.7, -2.1, 0.2, "browse", true]] }),
    shop("lampshop", 46.2, -6.47, -E, 6.9, 1.18, 4.0, { edge: true, folk: [[-1.2, -2.0, 0.2, "browse"]] }), shop("juicebar", 46.2, 14.69, -E, 7.56, 0.92, 4.1, { edge: true, folk: [[-1.4, -1.8, 0.1, "browse"], [-0.3, -2.0, -0.3, "stand"]] }),
    shop("silversmith", 47.0, -49.9, -E, 6.6, 1.82, 4.6, { edge: true, folk: [[1.0, -2.6, 0.2, "browse"]] }), shop("drummaker", -41.13, 44.44, 2.6093, 7.4, 1.48, 4.5, { edge: true, folk: [[-0.9, -2.5, 0.3, "browse", true], [1.6, -2.3, -0.2, "stand"]] }),

    // The travel agent closes the west end of the station yard: the first thing whoever gets off the train looks at. Its three cases on the front hold a market poster each
    // (the places are in the studio's 009-soko-shopfronts).
    shop("travelagent", -25.2, -51.9, E, 7.3, 0.72, 4.5, { edge: true, home: 4, solid: [[0, 1.89, 3.65, 2.61], [3.5, -1.02, 0.48, 0.4]], folk: [[-2.55, -1.2, 0.1, "browse"]] }),

    // Cashews behind the night cinema, toys on the corner where the road leaves for the town, with plates and pots across from them; perfume across the third cut corner; the post office and the blankets stand up on the coffee terrace, behind the
    // co-operative; the sign painter has his back to its bare wall, with the water kiosk beside him. Newspapers are sold at the information centre, against its bare brick: by the minibuses they hid the carpenter's and the electrics shop.
    shop("cashewshop", 8.77, -43.4, 0, 7.52, 1.92, 4.5, { edge: true, folk: [[-1.9, -2.5, 0.2, "browse"]] }), shop("toyshop", 36.4, -43.0, 0, 7.66, 1.94, 4.39, { edge: true, folk: [[-0.6, -2.7, 0.1, "browse", true], [0.6, -2.8, -0.3, "stand", true]] }),
    shop("perfumery", 43.86, -41.8, -0.677, 7.52, 1.25, 3.89, { edge: true, folk: [[-1.2, -2.1, 0.2, "browse"]] }),
    { ...shop("postoffice", -46.8, -24.57, E, 7.8, 1.36, 4.69, { edge: true }), lift: 2.4 }, { ...shop("blanketshop", -46.8, -16.88, E, 7.38, 1.73, 4.6, { edge: true }), lift: 2.4 },
    stall("kitchen", 40.9, -36.3, -0.75, [0.2, 0.78, "scarf"], [0, 0.05, 1.8, 0.9], [2.3, -0.1, 0.55, 0.4]),
    shop("signpainter", -37.2, -32.65, PI, 6.62, 1.76, 4.08, { folk: [[1.4, -2.6, 0.2, "browse"], [-0.6, -2.9, 0.5, "stand", true]] }),
    shop("waterkiosk", -44.1, -31.3, E, 2.82, 1.07, 2.25, { folk: [[-0.5, -1.7, 0.1, "browse"], [0.6, -1.9, -0.2, "stand", true]] }),
    shop("newsstand", 38.7, -16.1, 0.56, 3.33, 1.0, 1.81, { folk: [[0.2, -1.7, 0, "browse"]] }),

    // West of the plaza, two rings of four stalls with their backs together, and sellers on the ground beside them.
    { ...stall("suya", -17.2, 7.7, 1.0, [-1.4, 0.62, "cap"], [-1.0, -0.1, 0.78, 0.36], [0.95, 0.3, 0.98, 0.66]), hot: [-0.55, -0.1, 1.05, 0.38] }, stall("hats", -19.4, 3.8, 2.9, [-0.3, 0.74, "cap"], [0, 0.05, 1.45, 0.9], [-1.95, 0, 0.34, 0.98], [1.9, -0.05, 0.2, 0.48]),
    stall("bowls", -24.2, 6.4, -1.7, [-0.5, 0.72, "wrap"], [0, 0.3, 1.18, 0.7], [-1.75, 0.05, 0.55, 0.47], [1.45, -0.05, 0.24, 0.22]), stall("clocks", -21.3, 8.8, -0.3, [-0.35, 0.74, "cap"], [0, 0.05, 1.45, 0.9], [-1.84, 0, 0.26, 0.2]),
    stall("greens", -20.45, -6.7, 0, [0.1, 0.72, "wrap"], [0, 0.05, 1.6, 0.85], [-1.9, -0.62, 0.25, 0.25], [1.9, -0.35, 0.28, 0.28]), stall("spices", -19.4, -12.3, 2.8, [0.3, 0.84, "wrap"], [0, 0.1, 1.6, 0.85]),
    stall("beads", -23.6, -10.1, -1.2, [0.1, 0.74, "scarf"], [0, 0, 1.4, 0.85], [-1.98, -0.12, 0.5, 0.25], [1.98, -0.12, 0.5, 0.25]), stall("radios", -16.5, -9.3, 0.95, [0.3, 0.74, "cap"], [0, 0.05, 1.4, 0.8], [1.95, 0, 0.48, 0.4]),
    { ...stall("pots", -12.8, 2.6, 1.6, [0, 0.9, "scarf"], [0.1, 0.1, 2.4, 0.7]), lift: 0.016 }, { ...stall("mahindi", -13.8, -6.6, 1.4, [-0.42, 0.72, "scarf"], [-0.05, 0.3, 1.2, 0.8], [1.42, 0.05, 0.2, 0.16]), lift: 0.016, hot: [-0.8, 0, 0.7, 0.3], paint: { "umbrella-blue": { "47,111,196": "#2f9e6b" } } },
    stall("strawwork", -40.4, 3.2, 1.57, [-0.4, 0.85, "wrap"], [0, 0.1, 2.2, 0.6]), stall("coconuts", -31.2, 20.8, 1.9, [0.3, 0.95, "cap"], [0.1, 0, 1.4, 0.55], [-1.6, 0, 0.35, 0.5]), stall("hens", -40.6, 25.8, 1.5, [-0.3, 0.9, "scarf"], [0, 0.3, 1.45, 0.5]),
    stall("tea", -30.0, 8.2, 1.3, [0.35, 0.8, "wrap"], [0.05, 0.05, 1.3, 0.5], [-1.35, 0, 0.42, 0.38], [0.1, -0.95, 0.62, 0.16]), { ...stall("mandazi", -30.4, 24.6, 0.9, [-0.55, 0.64, "wrap"], [-1.42, -0.12, 0.5, 0.46], [0.15, 0.3, 0.85, 0.7], [1.55, -0.05, 0.6, 0.38]), hot: [-1.42, -0.12, 0.55, 0.4], paint: { "umbrella-yellow": { "251,197,49": "#d8402f", "230,169,28": "#b52f2a" } } },
    // East of it, the same again, and none of them the same.
    { ...stall("juice", 21.2, 8.5, 0.2, [0.03, 0.68, "cap"], [0, 0.3, 1.0, 0.75], [1.37, 0.05, 0.34, 0.45], [-1.37, -0.12, 0.34, 0.24]), paint: { "umbrella-blue": { "47,111,196": "#e8842c" } } }, { ...stall("toys", 17.2, 7.7, -1.0, [-0.6, 0.72, "scarf"], [0, 0.1, 1.45, 0.8], [-2.35, -0.05, 0.68, 0.58], [2.06, -0.08, 0.2, 0.58]), paint: { "toy-lorry": LORRIES } },
    stall("blankets", 24.2, 6.4, 1.7, [0.1, 0.18, "wrap"], [0.1, 0.25, 1.75, 0.8]), stall("shoemender", 19.4, 3.9, -2.9, [0.78, 0.68, "cap"], [-0.05, 0.3, 1.2, 0.7], [1.0, 0, 0.75, 0.38], [-1.75, -0.16, 0.5, 0.22], [2.16, -0.05, 0.38, 0.38]),
    stall("fruit", 20.45, -6.7, 0, [0.62, 0.74, "scarf"], [0, 0.1, 1.62, 0.95], [2.05, -0.45, 0.25, 0.25], [-1.98, -0.55, 0.25, 0.25]), stall("fish", 23.4, -10.1, 1.2, [-0.25, 0.42, "scarf"], [0, 0.1, 1.55, 0.85], [2.02, -0.1, 0.35, 0.3]),
    stall("eggs", 19.4, -12.3, -2.8, [0.22, 0.66, "wrap"], [0, 0.03, 1.45, 0.9]), stall("pineapples", 16.7, -9.2, -0.9, [0, 0.85, "cap"], [0.3, 0, 1.2, 0.5], [-1.2, 0.1, 0.25, 0.25]),
    { ...stall("jikos", 13.6, -7.3, -1.2, [0.75, 0.95, "scarf"], [-0.4, 0.2, 1.6, 0.8]), lift: 0.016 }, { ...stall("scents", 13.0, 2.8, -1.6, [0.72, 0.8, "wrap"], [0.05, 0.35, 0.7, 0.68], [-1.45, -0.05, 0.7, 0.45], [1.25, 0, 0.54, 0.5]), paint: { "umbrella-yellow": { "251,197,49": "#8a4fa3", "230,169,28": "#6d3a86" } } },
    stall("cocobarrow", 26.6, 11.6, 0.9, [0, 1.15, ""], [0, 0, 0.45, 0.8]), stall("foodtable", 40.2, 7.2, -1.57, [0.2, 0.6, "wrap"], [0, 0.05, 0.75, 0.45], [-1.5, 0.35, 0.42, 0.36], [-1.75, -0.65, 0.8, 0.4], [1.2, 0, 0.35, 0.35]),
    stall("orangecart", 30.2, 19.4, -2.2, [0.2, 0.85, "scarf"], [0.3, 0, 1.2, 0.5], [-1.2, -0.1, 0.25, 0.25]), stall("drinks", 36.6, 22.2, -1.9, [0.6, 0.85, "cap"], [0.1, 0.05, 1.1, 0.5], [1.5, 0.1, 0.35, 0.35]), stall("seats", 38.4, 26.8, -1.7, [-0.2, 0.7, "cap"], [-0.1, -0.2, 1.7, 0.75]),
    { ...stall("cashews", 31.8, -35.2, -0.2, [-0.95, 0.72, "cap"], [-1.4, -0.05, 0.64, 0.44], [0.15, 0.3, 0.85, 0.7], [1.5, 0.05, 0.55, 0.28], [2.65, -0.05, 0.54, 0.5]), hot: [-1.7, -0.05, 0.75, 0.3], paint: { "umbrella-yellow": { "251,197,49": "#ef8a2e", "230,169,28": "#cf6d1e" } } }, stall("roadtailor", 41, -3.2, -1.57, [-0.6, 0.72, "scarf"], [0.7, 0.1, 1.75, 0.5]),
    // The pen, a cow in the shade, and what a working place leaves about.
    { at: [-39.2, 19], yaw: 0, things: [["goat", -1.55, 1.15, 0, 95], ["goat-black", -0.75, -1.3, 0, -80], ["goat", 1.85, 0.42, 0, -8], ["hay-heap", -0.42, 1.1, 0, 0], ["hay-sheaves", -2.0, -1.15, 0, 70], ["goat-trough", 1.72, -0.5, 0, 4], ["goat-water", 0.35, -1.5, 0, 0]] }, { at: [-34.6, 30.4], yaw: 0.6, things: [["cow", 0, 0, 0, 0]], solid: [[0, 0.1, 0.4, 1.0]] },
    { at: [-25.8, 9.6], yaw: 1.1 + E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] }, { at: [33.2, -9.2], yaw: 1.5 + E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] }, { at: [23.8, -14.0], yaw: 0.4 + E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] },
    { at: [25.8, 3.6], yaw: 2.2, things: [["boda", 0, 0, 0, 0, { "207,47,42": "#e0a52f", "232,86,74": "#f2c65a" }]], solid: [[0, 0, 0.42, 1.0]] }, { at: [-14.6, -30.6], yaw: 2.6, things: [["handcart", 0, 0, 0, 0, { "58,127,181": "#c9486a", "42,97,144": "#983250" }], ["coffee-sacks", -1.5, 0.2, 0, 20]], solid: [[0.3, 0, 1.2, 0.5], [-1.5, 0.2, 0.5, 0.5]] },
    { at: [-31.7, -8.4], yaw: 0.2, things: [["wheelbarrow", 0, 0, 0, 0], ["coffee-sacks", 1.3, 0, 0, 0]], solid: [[0, 0, 0.35, 0.95], [1.3, 0, 0.5, 0.5]] }, { at: [-36, 33.6], yaw: 0.5, things: [["handcart", 0, 0, 0, 0], ["jerrycan", -0.4, 0, 0.64, 0], ["jerrycan", 0, 0.05, 0.64, 20], ["jerrycan", 0.4, 0, 0.64, 5]], solid: [[0.3, 0, 1.2, 0.5]] },
    { at: [-39.4, -13.55], yaw: 0, lift: 2.4, things: [["drying-bed", 0, 0, 0, 0], ["drying-bed-washed", -2.6, 0, 0, 0]], solid: [[-1.3, 0, 2.6, 0.62]] },
    // The stage end.
    { ...stall("grain", -6.8, -14.6, 1.2, [-0.65, 0.9, "wrap"], [0, 0.2, 1, 0.95]), lift: 0.016 }, { ...stall("bookmat", 6.8, -14.7, -1.2, [0.3, 0.92, "cap"], [0, 0.15, 1.05, 0.95], [-1.75, -0.1, 0.7, 0.25]), lift: 0.016 },
    stall("waterpots", -11.2, -15.8, 0.9, [-0.1, 0.8, "scarf"], [-0.3, 0.1, 2.0, 0.45]), stall("drums", 10.8, -15.6, -0.9, [0.36, 0.86, "cap"], [0, 0.1, 1.6, 0.85]),
    stall("cloth", -7.4, -21.4, 1.5, [0.55, 0.3, "wrap"], [-0.1, 0.1, 1.9, 0.75]), stall("lamps", 7.4, -21.6, -1.5, [1.85, 0.05, "cap"], [0, 0.1, 1.45, 0.8], [-2.45, -0.1, 0.77, 0.58]),
    stall("coffee", -28.6, -10.4, 1.9, [0.1, 0.65, "scarf"], [-0.05, 0.05, 1.4, 0.45]), stall("fundi", 28.8, -14.4, 0.2, [0.1, 0.75, "cap"], [0.1, 0, 1.15, 0.4]),

    // Sellers on the open sand by the school and the rank.
    stall("shoes", -22.8, 38.4, 2.95, [-0.3, 0.72, "cap"], [0, 0, 1.35, 0.85]), { ...stall("clothes", -28.0, 36.9, 2.6, [1.4, 0.1, ""], [-0.2, 0, 1.4, 0.9]), lift: 0.016 },
    stall("sunglasses", 17.4, 40.0, 2.95, [0.8, 0.68, "cap"], [0.15, 0.25, 1.75, 0.7]), stall("popcorn", 32.6, 42.0, 3.35, [-0.25, 0.72, "cap"], [0.1, 0.1, 0.95, 0.6]),

    // The minibus rank, and motorbikes waiting for a fare by the gate.
    { at: [22.6, 36.9], yaw: 0.05 + E, things: [["minibus", 0, 0, 0, 0]], solid: [[0, 0, 1.0, 2.45]] }, { at: [28.9, 40.3], yaw: 1.66 + E, things: [["minibus", 0, 0, 0, 0, SUN]], solid: [[0, 0, 1.0, 2.45]] }, { at: [30.6, 27.6], yaw: 0.35 + E, things: [["minibus", 0, 0, 0, 0, GREEN]], solid: [[0, 0, 1.0, 2.45]] },
    { at: [9.6, 40.8], yaw: 2.7, things: [["boda", 0, 0, 0, 0], ["boda", 1.15, 0.2, 0, 8, BLUE]], solid: [[0.55, 0.1, 1.0, 0.95], [-1.24, 0, 0.36, 0.95]] },
    { at: [-10.2, 36.8], yaw: 2.6 - E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] },
    { at: [15.4, 42.8], yaw: 2.6, things: [["wheelbarrow", 0, 0, 0, 0]], solid: [[0, 0, 0.4, 0.8]] },
    { at: [9.0, 34.6], yaw: 0, things: [["hen", 0, 0, 0, 30], ["hen", 0.75, -0.45, 0, -70], ["chick", 0.25, -0.35, 0, 10], ["chick", 0.02, -0.48, 0, 80], ["chick", 0.42, -0.72, 0, -40]] },
    { at: [18.6, 21.9], yaw: 0.6, things: [["goat", 0, 0, 0, 0], ["goat-black", 0.95, 0.75, 0, -100]], solid: [[0, 0, 0.2, 0.45], [0.95, 0.75, 0.45, 0.2]] },

    // The signpost by the gate, and on it the notice about the goat. It stands where whoever arrives sees it, and the last evening writes on that notice
    // (`found` in evening.js). The same notice hangs on four light poles: on the way in, before the stage, on the way to Adjoa and at the taxis.
    bits(2.3, 35.3, -0.2, [["signpost-market"]], [0, 0, 0.35, 0.35]),
    ...[[-5.99, 11.76, 0.35], [5.16, -12.15, -0.25], [-12.4, 4.51, E - 0.3], [26, 26, -2.5]].map(([x, z, yaw], i) => bits(x, z, yaw, [["goat-notice", 0, 0, [1.16, 1.22, 1.12, 1.2][i]]])),
    // Loose things. Tyres and barrels by the rank and the workshops:
    bits(36.8, 30.5, -E, [["tyre-stack", -0.55, 0.2], ["tyre-pile", 0.3, 0.25, 0, 40], ["car-wheel", 0.95, 0.1, 0, 20]], [0.1, 0.2, 1.1, 0.45]), bits(25.4, 41, PI, [["tyre-pile"], ["car-wheel", 0.75, 0.1, 0, -15]], [0.3, 0, 0.75, 0.4]), bits(-34.6, -4.2, 1.2, [["tyre-pile"]], [0, 0, 0.36, 0.36]),
    bits(-11.6, 28.0, 0.5, [["oil-drum", -0.35, 0], ["oil-drum", 0.3, 0.12, 0, 70]], [0, 0, 0.65, 0.35]), bits(15.9, 33.4, 0, [["oil-drum"]], [0, 0, 0.27, 0.27]), bits(35.6, -5.4, 0.7, [["oil-drum"]], [0, 0, 0.27, 0.27]), bits(40.5, 1.9, -E, [["oil-drum", -0.35, 0, 0, 30], ["oil-drum", 0.3, 0.1]], [0, 0, 0.65, 0.35]),
    // benches: for the films, two painted planks each, every other one mended; halved trunks round the great tree; at the bao board; and all round a mango,
    ...[[-32.6], [-30.9, SEAT.teal], [-29.2, SEAT.yellow]].flatMap(([z, c], i) => [10.3, 13.7].map((x, k) => bits(x, z, 0, [[(i + k) % 2 ? "bench-mended" : "bench-cinema", 0, 0, 0, i === 1 ? 180 : 0, c]]))),
    ...[66, 158, 246, 340].map((d, i) => bits(Math.cos(d * PI / 180) * 6.9, Math.sin(d * PI / 180) * 6.9, E - d * PI / 180, [["bench-log", 0, 0, 0, i % 2 * 180]])),
    bits(2.786, 4.254, 0.54, [["bench-short", 0, 0, 0, 0, SEAT.teal]]), bits(-36, 27.5, 0, [["tree-seat"]]),
    // chairs: three at each table of the terrace (the same sums as in world.js), and some for whoever wants to talk,
    ...[[-33.6, -26.4], [-33.5, -13.9], [-37.6, -27]].flatMap(([x, z], i) => [0.6, 2.6, 4.4].map((a, k) => bits(x + Math.cos(a) * 0.85, z + Math.sin(a) * 0.85, -a - E, [[(i + k) % 3 ? "chair-blue" : "chair-orange", 0, 0, 2.4, 0, [null, CHAIR.white, CHAIR.green][(i * 2 + k) % 3]]]))),
    bits(13.55, 11.25, 2.4, [["chair-blue", 0, 0, 0, 0, CHAIR.white]], [0, 0, 0.28, 0.28]), bits(14.3, 10.2, 1.2, [["chair-orange"]], [0, 0, 0.28, 0.28]), bits(-25.6, 4.4, 0.7, [["chair-blue"]], [0, 0, 0.28, 0.28]), bits(-26.6, 4.9, 1.6, [["wooden-chair"]], [0, 0, 0.24, 0.24]), bits(15.6, -28, 2.8, [["chair-blue", 0, 0, 0, 0, CHAIR.pink]]),
    // the way out for the minibuses: the boom (shut), its guard, and what the guard has painted for somebody on two wheels,
    { ...bits(...SK.road.GATE, SK.road.YAW, [["boom", -3.42], ["boom-hut", -4.85, 0.95], ["boom-sign", 3.95, -0.75, 0, 8], ["speed-hump", 0, 2.35, 0.018]], [-0.2, 0, 5.9, 0.12], [-3.45, 0, 0.51, 0.46], [-4.85, 0.95, 0.78, 0.8], [3.0, 0, 0.23, 0.23], [3.95, -0.75, 0.27, 0.27]), lamp: [-4.2, 0.1, 2.1, 5] },
    // beyond the boom, seen over it: a nursery straight across the junction, with its board to the market; what the unfinished block is being built
    // with; a signpost; a stand for boda bodas before the arches; a lorry that has stopped on the way out, branches on the tar behind it to say so,
    beyond(17.4, -0.8, 0, [["nursery-shade"], ["seedlings-trees", -1.35, -1.35, 0, 2], ["seedlings-flowers", 1.25, -1.45, 0, -3], ["seedlings-trees", -3.1, 0.35, 0, 6], ["seedlings-golden", 3.15, 0.5, 0, -5], ["painted-pots", -4.5, -1.5, 0, 12]], [0, 1, 2, 1.3], [0, -1.4, 2.6, 0.6], [-3.1, 0.35, 1.2, 0.6], [3.15, 0.5, 1.2, 0.6], [-4.5, -1.5, 1.9, 0.5]),
    beyond(12.9, -2.7, 0, [["signpost"]], [0, 0, 0.35, 0.35]),
    beyond(17.2, 7.1, 0.12, [["brick-stack", 0, 0, 0, 0]], [0.2, 0, 1.6, 0.5]), beyond(18.5, 10.1, 0.5, [["concrete-mixer", 0, 0, 0, 200], ["pallet", 0.2, -1.5, 0, 8], ["cement-sacks", 0.2, -1.5, 0.1, 8]], [0, 0, 1.2, 0.6], [0.2, -1.5, 0.7, 0.4]), beyond(18.3, 13.6, 0.35, [["sand-heaps"], ["wheelbarrow", 0.5, -1.7, 0, 60, BARROW.blue]], [0.3, 0.2, 2.4, 1.1], [0.5, -1.7, 0.9, 0.5]),
    { at: [43.0, 59.3], yaw: -2.75, edge: true, things: [["boda-stage", 0, 0, 0, 0], ["boda", -2.9, -0.6, 0, 25], ["boda", 2.9, -0.9, 0, -30, { "207,47,42": "#e0a52f", "232,86,74": "#f2c65a" }]], solid: [[0, 0.2, 1.7, 0.9], [-2.9, -0.6, 0.5, 0.9], [2.9, -0.9, 0.5, 0.9]], lamp: [0, -0.9, 2.1, 5] },
    { at: [56.2, 44.6], yaw: 2.68, edge: true, things: [["lorry", 0, 0, 0, 0]], solid: [[0, 0, 1.1, 3]] }, { at: [52.3, 48.6], yaw: 0.9, edge: true, things: [["road-branches", 0, 0, 0.03, 0]], solid: [] },
    ...[[50.8, 51.0, 0.65], [57.1, 34.8, 1.48], [57.4, 30.3, 1.5], [39.0, 58.1, -2.93], [34.8, 58.7, -2.87], [32.4, 62.2, -1.59]].map(([x, z, yaw]) => ({ at: [x, z], yaw, edge: true, things: [["verge-stones", 0, 0, 0, 0]], solid: [[0, 0, 2.05, 0.2]] })),
    ...[[49.9, 63.0, 0.3, "flame-tree-young"], [65.5, 46.0, 1, "flame-tree"], [33.6, 60.8, 0, "bush"], [34.9, 60.9, 1, "bush"], [45.3, 61.2, 0.5, "bush"]].map(([x, z, yaw, name]) => ({ at: [x, z], yaw, edge: true, things: [[name, 0, 0, 0, 0]], solid: [[0, 0, 0.3, 0.3]] })),
    // where the minibuses stop, and the pump over the railway,
    bits(17.6, 34.2, 0.9, [["bus-shelter"]], [0, 1.2, 1.9, 0.42], [-2.04, 0.65, 0.2, 1], [2.04, 0.65, 0.2, 1], [-1.62, -0.3, 0.24, 0.24], [1.62, -0.3, 0.24, 0.24]), bits(43.5, -66.2, 0.2, [["borehole"]]),
    // crates on their way to a stall, barrows, and what the music comes out of,
    bits(-6, -32.6, 0.3, [["crate-slats"], ["crate-tomatoes", 0.02, 0.01, 0.345, 5]], [0, 0, 0.32, 0.24]), bits(6.2, -32.8, -0.4, [["crate-slats"], ["crate-slats", 0.03, 0, 0.345, -7, SEAT.yellow], ["orange-crate", 0.72, 0.08, 0, 12]], [0.34, 0.04, 0.66, 0.26]),
    bits(8, 17.6, 0, [["crate-tomatoes"], ["crate-slats", -0.62, 0.05, 0, 8]], [-0.3, 0, 0.62, 0.26]), bits(15.2, -6.5, 0.4, [["crate-slats", -0.3, 0, 0, 3, SEAT.teal], ["crate-slats", -0.29, 0.01, 0.345, -5, SEAT.teal], ["crate-tomatoes", 0.33, -0.04, 0, -8]], [0, 0, 0.63, 0.27]),
    bits(-31.6, 17, 0.8, [["wheelbarrow"]], [0, 0.1, 0.38, 0.95]), bits(31.2, 10.4, 2, [["wheelbarrow", 0, 0, 0, 0, BARROW.blue]], [0, 0.1, 0.38, 0.95]), bits(-10.8, -30.9, 1.2, [["wheelbarrow", 0, 0, 0, 0, BARROW.red]], [0, 0.1, 0.38, 0.95]),
    bits(9.9, 16.8, -0.6, [["speakers"]], [0, 0, 0.46, 0.38]), bits(4.1, -34.6, -0.2, [["speakers", 0, 0, 1.1]]), bits(-4.1, -34.6, 0.2, [["speakers", 0, 0, 1.1]]),
    // the night cinema's projector, its lens on the screen,
    bits(12.2, -26.6, PI, [["projector"]], [0.1, 0, 0.72, 0.36]),
    // washing in the sun,
    line(-23.4, 27.2, 0.5), line(28.4, -27.4, -0.6), line(-30.0, -34.1, 0.2), line(35.6, 1.4, 1.5), line(-27.9, 15.4, 1.2),
    // deliveries,
    bits(21.2, 43.9, PI, [["pallet"], ["cement-sacks", 0, 0, 0.1]], [0, 0, 0.8, 0.4]), bits(24.6, 43.5, PI, [["crate-bench"], ["drinks-crates", 1.25, 0.05]], [0.5, 0, 1.25, 0.24]), bits(-23.1, -31.3, 0.2, [["flour-sacks"]], [0.05, 0, 1.02, 0.3]),
    bits(14.9, -4.3, 0.4, [["drinks-crates"]], [0, 0, 0.5, 0.24]), bits(-21.4, 26.7, 1.0, [["drinks-crates"]], [0, 0, 0.5, 0.24]), bits(38.3, 23.9, -1.9, [["drinks-crates"]], [0, 0, 0.5, 0.24]), bits(-34.4, -41.7, 0, [["clothes-rail"]], [0, 0, 1.05, 0.25]),
    // somewhere to sit, to wash and to throw things away,
    bits(42.2, 14.2, -E, [["plank-bench"]], [0, 0, 0.7, 0.16]), bits(34.4, -12.6, -2.3, [["plank-bench"]], [0, 0, 0.7, 0.16]), bits(-17.4, 43.7, PI, [["wash-stand"]], [0, 0, 0.22, 0.22]), bits(-33.6, 3.4, 1.3, [["water-jar", -0.2, 0], ["water-jar", 0.24, 0.08, 0, 50]], [0, 0, 0.42, 0.22]),
    bits(-14.0, 11.2, 0.6, [["bin"]], [0, 0, 0.28, 0.34]), bits(16.9, -28.4, -0.6, [["bin"]], [0, 0, 0.28, 0.34]), bits(-6.9, -32.4, 0.4, [["bin"]], [0, 0, 0.28, 0.34]), bits(32.7, 31.2, -1, [["bin"]], [0, 0, 0.28, 0.34]),
    // green along the walls, a plant at the hotel's door, and a wheel for the wind by the borehole.
    bush(-43.8, 10.6, E, 1),
    bits(33.1, -40.9, 0, [["potted-plant"]], [0, 0, 0.22, 0.22]), bits(48.3, -65.2, -0.3, [["wind-wheel"]], [0, 0, 0.6, 0.5]),
    INFO,
    // The tables for the games (js/games-world.js).
    ...SK.games.places,
  ];

  // Something in every opening between two buildings of the edge, so that nobody can walk out there. Place, turn, width, kind, height of the floor.
  // Where something shows behind: iron bars, diamond wire (`wire`), planks (`plank` rough, `boards` straight) or poles. In a slit with nothing to see: a wall.
  const FENCES = [
    [14.67, 46.85, PI, 0.37, "wall"], [21.83, 46.85, PI, 0.97, "iron"], [28.37, 46.85, PI, 0.75, "boards"], [34.42, 46.82, -3.068, 0.87, "wire"], [35.88, 46.29, SK.road.YAW, 2.6, "iron"], [46.61, 32.5, -1.741, 0.58, "wall"], 
    [46.65, 24.96, -E, 0.33, "wall"], [46.65, 18.47, -E, 0.47, "wall"], [46.65, 10.91, -E, 0.48, "wall"], [46.65, -10.15, -E, 0.68, "iron"], [46.65, -17.78, -E, 0.82, "wire"], [46.65, -24.15, -E, 0.52, "wall"], 
    [46.65, -31.34, -E, 0.49, "wall"], [-13.24, -43.85, 0, 0.32, "wall"], [-21.19, -43.85, 0, 0.63, "wall"], [-27.66, -43.85, 0, 0.95, "wire"], [-36.55, -43.85, 0, 3.87, "iron"], 
    [-46.06, -42.71, 1.091, 2.69, "plank"], [-46.65, -6.09, E, 0.89, "plank"], [-46.65, 18.07, E, 0.84, "pole"], [-46.65, 24.31, E, 0.67, "wall"], [-46.65, 27.28, E, 0.69, "iron"], [-46.6, 34.99, 1.677, 0.98, "boards"], 
    [-44.62, 42.64, 2.103, 1.08, "iron"], [-37.86, 46.73, 2.892, 1.09, "boards"], [-31.89, 46.85, PI, 0.73, "iron"], [-24.52, 46.85, PI, 0.64, "wall"], [-15.92, 46.85, PI, 0.81, "pole"], 
    [-46.65, 1.81, E, 0.49, "wall"], [-46.65, 10.55, E, 0.43, "wall"], [48.15, 6.87, -E, 2.65, "wire"],
    [12.48, -43.85, -0.000, 0.55, "wall"], [5.07, -43.85, -0.000, 0.52, "wall"], [-46.65, -31.41, 1.571, 6.04, "boards"], [46.79, -39.00, 1.375, 1.56, "plank"], [40.69, -44.10, -2.666, 1.21, "wire"],
    [-46.65, -20.56, 1.571, 0.53, "wall", 2.4], [-46.65, -13.04, 1.571, 1.20, "iron", 2.4] // up on the terrace
  ].concat(SK.station.fences).map(([x, z, yaw, w, kind, lift = 0]) => ({ at: [x, z], yaw, edge: true, things: [], fence: [w, kind], lift, solid: [[0, 0, w / 2, 0.15]] }));
  PLACES.push(...FENCES, ...SK.station.places(stall), ...SK.sidings.places);
  const fence = (w, kind) => {
    const k = SK.kit.mesh(), n = Math.max(2, Math.round(w / { iron: 0.17, plank: 0.2, boards: 0.17, pole: 0.13 }[kind] || 1)), step = w / n, wood = ["#a8764a", "#8f6240", "#b98a5a", "#7f6a58"], posts = Math.max(1, Math.ceil(w / 2.2));
    const lie = (h, z, thick, color) => k.box({ size: [w, thick, 0.05], at: [0, h, z], color }), jag = i => Math.sin(i * 12.9 + w * 7) * 0.5 + 0.5;
    if (kind === "iron") {
      for (const h of [0.22, 1.42]) lie(h, 0, 0.06, "#2f5d57");
      for (let i = 0; i < n; i++) k.box({ size: [0.035, 1.66, 0.035], at: [-w / 2 + step * (i + 0.5), 0.83, 0], color: "#2f5d57" });
      if (w > 1.5) for (let i = 0; i <= posts; i++) k.box({ size: [0.3, 1.8, 0.3], at: [-w / 2 + 0.15 + (w - 0.3) * i / posts, 0.9, 0], color: "#d98a5a" }).box({ size: [0.4, 0.12, 0.4], at: [-w / 2 + 0.2 + (w - 0.4) * i / posts, 1.86, 0], color: "#f3e3c3" });
    } else if (kind === "plank") {
      for (const h of [0.42, 1.2]) lie(h, -0.07, 0.1, "#6d4c35");
      for (let i = 0; i < n; i++) k.box({ size: [step * 0.74, 1.5 + jag(i) * 0.22, 0.04], at: [-w / 2 + step * (i + 0.5), 0.75 + jag(i) * 0.11, 0], color: wood[(i * 3 + Math.round(w * 10)) % 4] });
    } else if (kind === "boards") {
      for (const h of [0.35, 1.3]) lie(h, -0.07, 0.1, "#6d4c35");
      for (let i = 0; i < n; i++) { const x = -w / 2 + step * (i + 0.5), b = step * 0.41, tall = 1.62; k.plate({ outline: [[-b, 0.05], [b, 0.05], [b, tall - 0.09], [0, tall], [-b, tall - 0.09]], depth: 0.035, at: [x, 0, 0], color: wood[(i % 2) * 2] }); }
    } else if (kind === "wire") {
      // Diamonds of wire between posts of cement, each wire cut off where it meets the frame.
      const lo = 0.08, hi = 1.72, gap = 0.2, grey = "#c3c9c4", L = -w / 2, R = w / 2;
      for (const m of [1, -1]) for (let c = L - (hi - lo); c < R; c += gap) { const u0 = Math.max(0, L - c), u1 = Math.min(hi - lo, R - c); if (u1 - u0 < 0.05) continue; const at = u => [m * (c + u), lo + u, m * 0.008]; k.tube({ path: [at(u0), at(u1)], r: 0.011, sides: 3, color: grey }); }
      for (const h of [lo, 0.9, hi]) k.tube({ path: [[L, h, 0], [R, h, 0]], r: 0.014, sides: 4, color: "#9aa39f" });
      const many = w < 1.5 ? 1 : Math.ceil(w / 1.9); for (let i = 0; i <= many; i++) k.box({ size: [0.11, 1.95, 0.11], at: [L + 0.055 + (w - 0.11) * i / many, 0.975, -0.075], color: "#cdbfae" });
    } else if (kind === "wall") {
      // Plaster on brick, darker at the foot, a slab on top; heights and colours vary with the width.
      const q = jag(3), hue = Math.floor(jag(8) * 4.99), high = 2.1 + q * 0.45, [plaster, foot] = [["#e3b98a", "#a86a48"], ["#d9905f", "#8f4f3a"], ["#c9a7b0", "#7f5a72"], ["#ead6b0", "#b98a5a"], ["#9fbcae", "#4f7a72"]][hue];
      k.box({ size: [w, high - 0.45, 0.2], at: [0, 0.45 + (high - 0.45) / 2, 0], color: plaster }).box({ size: [w, 0.45, 0.24], at: [0, 0.225, 0], color: foot }).box({ size: [w, 0.1, 0.32], at: [0, high + 0.05, 0], color: "#f3e3c3" });
      if (w > 0.45 && jag(26) > 0.7) for (const [x, y] of [[-0.09, 0], [0.07, 0.012], [-0.02, 0.085], [0.1, 0.095], [0.03, -0.08]]) k.box({ size: [0.14, 0.062, 0.02], at: [x * Math.min(1, w) + (jag(6) - 0.5) * 0.12, 0.75 + jag(5) * 0.95 + y, 0.104], color: "#b5613f" });
    } else {
      for (const h of [0.5, 1.28]) lie(h, -0.09, 0.07, "#7a5a3c");
      for (let i = 0; i < n; i++) { const x = -w / 2 + step * (i + 0.5), h = 1.5 + jag(i) * 0.3; k.tube({ path: [[x, 0, 0], [x + (jag(i + 5) - 0.5) * 0.05, h, 0]], r: 0.038, sides: 5, color: i % 3 ? "#c79a5c" : "#a87b45" }); }
    }
    return k.done();
  };

  // Blocks of flats behind the edge, so that a gap between two shops shows more town. One row close behind the shops, so that each is seen, the
  // tallest set back a few metres; every kind has one good place. Kept low or open: the sunrise (south-east) and the sunset (south-west). Kept open:
  // the gate, the mountain, and north of -50 the road to the town and the railway (world-rail.js). Measured by the studio's 011-soko-corner/see_flats.mjs.
  const FLATS = [
    ["brick", 61.5, -40.6, -E], ["curves", 54.4, -26.6, -E], ["long", 55.5, -7.6, -E], ["arches", 54.6, 13.0, -E], ["eaves", 57, 33.5, -E * 1.11],
    ["condo", -53.4, -37.3, E], ["screens", -56, -18.8, E], ["drum", -61.5, -3.8, E], ["rising", -54.3, 9.4, E], ["round", -55.2, 23, E], ["eaves", -59, 40, E],
    ["curves", -44.5, 56, PI], ["condo", -29.5, 53.4, PI], ["narrow", -15.8, 56.8, PI], ["gallery", 19.5, 59, PI], ["arches", 39.5, 62.5, -PI * 0.955], ["arches", -40.6, -67, 0], ["eaves", 15.2, -72.5, 0],
    ["crown", 83, -24, -E], ["pyramid", 80, -3, -E], ["glass", 1.5, 82, PI], ["washing", 37, 84, PI], // the skyline: tall ones in a second row
    ["arches", -57, 55, E * 1.5], ["rising", 59, 60, -E * 1.5], // the two southern corners
  ].map(([name, x, z, yaw]) => ({ at: [x, z], yaw, edge: true, home: ["crown", "pyramid", "glass", "round"].includes(name) ? 5 : 4, things: [["flats-" + name, 0, 0, 0, 0]] })); // home: people live there (4) or work there (5), which says when its windows are lit
  PLACES.push(...FLATS);
  // How far each reaches from its place: left, right, behind, in front.
  const REACH = { eaves: [7, 8.3, 9.4, 1], gallery: [7.6, 7.6, 7.6, 0.3], long: [11.1, 11.1, 8.7, 2.8], curves: [5.1, 5.1, 8.8, 1.7], arches: [7.9, 7.9, 9, 1.9], condo: [9.1, 9.1, 9.2, 0.7], round: [6.5, 6.5, 10.1, 1.1], narrow: [4, 4, 10.1, 1.3], brick: [7.6, 6.9, 9.1, 0.4], screens: [8.1, 8.1, 8.1, 0.1], drum: [5.5, 5.5, 10.9, 0.1], rising: [6.2, 5.7, 8, 1.6], pyramid: [9.6, 9.3, 12.3, 0], crown: [9.5, 9.5, 13, 0], glass: [9.9, 9.9, 11.6, 0.6], washing: [6.4, 6.4, 10.4, 0.4] };

  // Life outside the walls, seen through the fences: loops people walk between the shops' backs and the blocks of flats, how many walk each, how far to
  // the side of it (from, more), and `road` for the one that climbs to the town. Nobody here meets the market's own outlines, so a loop must itself keep
  // clear of what stands there: the studio's 011-soko-corner/check_outside.mjs looks. Then pairs who talk, and some who just stand (x, z, turn, kid).
  const FREE = { resolve(x, z, r, out) { out.x = x; out.z = z; return out; }, groundAt: () => 0 };
  const ROAD = { resolve(x, z, r, out) { for (const [a, b] of SK.train.POSTS) { const dx = x - a, dz = z - b, d = Math.hypot(dx, dz), m = r + 0.1; if (d < m && d > 1e-4) { x = a + dx / d * m; z = b + dz / d * m; } } out.x = x; out.z = z; return out; }, groundAt(x, z) { const r = Math.hypot(x, z); return r < 77 ? 0.03 + SK.rail.ramp(x, z) : SK.land.height(x, z) + 0.35 * Math.min(1, (r - 76) / 3); } };
  const OUTSIDE = {
    walks: [
      { many: 10, side: [0.2, 0.6], pts: [[50.4, 26.5], [50.5, 34], [50.1, 40.5], [48, 43.2], [45.9, 43.6], [39.0, 49.0], [36.6, 51.6], [28, 52.2], [10, 53.2], [10, 54.4], [28, 53.0], [36.6, 52.7], [39.4, 50.5], [46.4, 44.9], [48.8, 43.6], [50.6, 40.8], [51.0, 34], [50.9, 26.5]] },
      { many: 5, side: [0.02, 0.08], pts: [[-41.5, -56.9], [-30.2, -56.9], [-29.7, -56.6], [-30.2, -56.3], [-41.5, -56.3]] },
      { many: 11, side: [0.45, 0.1], road: true, pts: [[28, -49], [28.3, -54], [28.5, -65.5], [28.5, -68], [30.6, -70.8], [33.2, -73.8], [47.5, -85.3], [50.6, -100], [49.4, -100.3], [46.3, -86.6], [31.6, -75], [27, -69.6], [26.4, -68], [26.4, -65.5], [26.4, -54], [26.7, -49]] },
      { many: 5, side: [0.15, 0.4], pts: [[49, -56.6], [52.9, -55.2], [53.9, -50], [53.3, -44], [52.4, -38], [52.2, -20.6], [51.8, -22], [51.6, -38], [52.5, -44.4], [52.9, -50], [52.3, -54.4], [48.6, -56.1]] },
      { many: 4, side: [0.05, 0.25], pts: [[-51.6, -47.4], [-51.3, -31], [-52.3, -28.6], [-54, -26.4], [-53.8, -10], [-66, -10.1], [-66.4, -12], [-66, -28], [-64, -28.2], [-64, -47.4]] },
      { many: 5, side: [0.05, 0.2], pts: [[-52.3, 2.2], [-52.1, 9], [-52.1, 17], [-52.3, 30.5], [-55, 36], [-55.2, 47], [-50, 52.5], [-44, 53.3], [-46, 51.5], [-52, 47], [-53.5, 37], [-54, 31.2], [-66, 30.4], [-66, 2.2]] },
      { many: 5, side: [0.05, 0.3], pts: [[52.1, 4.4], [51.9, -8], [52.2, -20.2], [64.8, -20.2], [64.8, 4.4], [52.4, 4.4], [51.6, 12], [51.4, 19.2], [51.9, 19.2], [52.1, 12], [52.5, 4.6]] }
    ],
    pairs: [[42.1, 57.3, 42.9, 57.1], [47.0, 42.2, 47.7, 42.6], [-28.0, -56.7, -27.2, -56.6], [8.35, -48.5, 9.1, -48.3], [-50.2, -33.4, -49.9, -32.5]],
    stand: [[51.4, 7.6, -1.9], [36.9, 50.6, -2.4], [22.4, -47.9, 0.3], [35.9, 50.3, 2.2, true], [-26.2, -57.0, 1.2, true], [-8.6, -65.0, 0.3], [2.3, -65.3, -0.2], [22.3, -67.9, 1.3], [48.0, 58.5, -2.4], [49.3, 54.5, 0.7], [58.7, 49.8, -1.2]],
    guard: [...SK.road.at(-0.9, 2.2), SK.road.YAW + 0.3], // by the boom; he stands inside
    platform: [[5.2, -55.2, 0.6]] // the passengers are in world-train.js
  };

  // Where a place's own (x, y) lands in the market.
  // A seller stands beside the tyre that holds the sunshade, not in it, and not in the stool either: the nearest place along the stall with room for two feet.
  const beside = (p, x, y) => { const near = (p.things || PACK.layouts[p.stall]).filter(([n]) => /^(umbrella|stool|chair|milk-tank)/.test(n)).map(([n, a = 0, b = 0]) => [a, b, n[0] === "u" ? 0.50 : n[0] === "m" ? 1.08 : 0.36]), free = a => near.every(([u, v, r]) => Math.hypot(a - u, y - v) >= r); for (let d = 0; d <= 0.9; d += 0.02) for (const a of [x + d, x - d]) if (free(a)) return [a, y]; return [x, y]; };
  const spot = p => { const [x, z] = p.at, c = Math.cos(p.yaw), e = Math.sin(p.yaw); return (a, b) => [x + a * c - b * e, z - a * e - b * c]; };
  const outlines = PLACES.flatMap(p => { const to = spot(p); return (p.solid || []).map(([x, y, hw, hd, turn = 0]) => [...to(x, y), hw, hd, p.yaw + turn]); });

  // One node's corners as the ink renderer wants them: place, facing, colour, glow, ink, sway, no picture.
  let busy = false, film = 0, last = 0;
  const shapes = new Map(), moving = [], number = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const unpack = (pack, e, reach, swap) => {
    pack.bytes ||= Uint8Array.from(atob(pack.data), c => c.charCodeAt(0));
    const bytes = pack.bytes, b = bytes.buffer, places = new Int16Array(b, e.at, e.n * 3), from = new Uint16Array(b, e.at + e.n * 6, e.i), at = e.at + e.n * 6 + e.i * 2;
    const facing = new Int8Array(b, at, e.n * 3), look = new Uint8Array(b, at + e.n * 3, e.n * 3), data = new Float32Array(e.n * F), k = reach / 32000;
    const colours = swap ? pack.palette.map(c => { const to = swap[c.slice(0, 3).join()]; return to ? [...number(to), c[3]] : c; }) : pack.palette;
    for (let i = 0; i < e.n; i++) {
      const o = i * F, q = i * 3, c = colours[look[q] + look[q + 1] * 256];
      for (let a = 0; a < 3; a++) { data[o + a] = places[q + a] * k; data[o + 3 + a] = facing[q + a] / 127; data[o + 6 + a] = c[a] / 255; }
      data[o + 9] = c[3]; data[o + 10] = look[q + 2]; data[o + 12] = data[o + 13] = -1;
    }
    return G.bounds(data, Uint32Array.from(from));
  };
  const shape = (name, swap) => {
    const key = swap ? name + JSON.stringify(swap) : name; let s = shapes.get(key);
    if (!s) { const pack = [PACK, SK.townModels, SK.cityModels, SK.travelModels].find(p => p.models[name]) || SK.eveningModels, m = pack.models[name]; if (!m) throw new Error(`no model called ${name}`); shapes.set(key, s = m.nodes.map(e => ({ name: e.name, home: e.home, g: unpack(pack, e, m.reach, swap) }))); SK.beasts?.legTops(name, s); }
    return s;
  };

  // Every window gets a glow of its own, 4 at home or 5 at an office (`kind`) and a number behind the point: ink.js lights it by the hour. Panes side by side are one window. Every
  // building has its own pattern, also when the same shape stands there twice.
  const GLASS = ["#4e7890", "#86aebf"].map(h => number(h).join()), LAMP = number("#f2d08a").join(), PANE = number("#4e7890").map(v => v / 255), windows = new Map();
  const panes = (g, painted) => { // painted: the panes the model shows as always lit go by the hour too
    const d = g.data, n = d.length / F, up = Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    const glass = i => { const c = [6, 7, 8].map(a => Math.round(d[i * F + a] * 255)).join(); return GLASS.includes(c) || painted && c === LAMP; }, is = up.map(glass), found = new Map();
    for (let t = 0; t < g.index.length; t += 3) { const [a, b, c] = g.index.subarray(t, t + 3); if (is[a]) { up[top(a)] = top(b); up[top(b)] = top(c); } }
    for (let i = 0; i < n; i++) if (is[i]) {
      const k = top(i); let b = found.get(k); if (!b) found.set(k, b = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], all: [] });
      b.all.push(i); for (let a = 0; a < 3; a++) { b.lo[a] = Math.min(b.lo[a], d[i * F + a]); b.hi[a] = Math.max(b.hi[a], d[i * F + a]); }
    }
    const out = []; // a shine lies on its pane, and the next sash is a window bar away
    for (let b of found.values()) {
      for (let k = out.length - 1; k >= 0; k--) { const o = out[k]; if ([0, 1, 2].every(a => b.lo[a] < o.hi[a] + 0.14 && o.lo[a] < b.hi[a] + 0.14)) { b = { lo: b.lo.map((v, a) => Math.min(v, o.lo[a])), hi: b.hi.map((v, a) => Math.max(v, o.hi[a])), all: b.all.concat(o.all) }; out.splice(k, 1); } }
      out.push(b);
    }
    return out;
  };
  // Windows that run along a whole floor, pane against pane: each pane gets corners of its own, and is a window. Its two triangles meet along their longest side.
  const apart = g => {
    const d = g.data, extra = [], index = g.index.slice(), found = new Map(); let n = d.length / F;
    const at = i => [0, 1, 2].map(a => d[i * F + a]), key = i => at(i).map(v => Math.round(v * 200)).join(), far = (i, j) => { const p = at(i), q = at(j); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
    for (let t = 0; t < index.length; t += 3) {
      const v = [...index.subarray(t, t + 3)]; if (!v.every(i => { const c = [6, 7, 8].map(a => Math.round(d[i * F + a] * 255)).join(); return GLASS.includes(c) || c === LAMP; })) continue;
      const [i, j] = [[v[0], v[1]], [v[1], v[2]], [v[2], v[0]]].sort((a, b) => far(...b) - far(...a))[0], k = [key(i), key(j)].sort().join("|"); let b = found.get(k); if (!b) found.set(k, b = { all: [] });
      v.forEach((i, c) => { extra.push(...d.subarray(i * F, i * F + F)); index[t + c] = n; b.all.push(n++); });
    }
    const data = new d.constructor(d.length + extra.length); data.set(d); data.set(extra, d.length); return [{ data, index }, [...found.values()]];
  };
  const LATE = 3; // so many windows of an office have somebody who works late: about half of them are lit at any time of the night (someone, in ink.js)
  const athome = (name, g, kind, rnd) => {
    if (!windows.has(name)) windows.set(name, name === "flats-round" ? apart(g) : [g, panes(g, !/church|mosque/.test(name))]); // those two keep their lamps, so that the town is known by them at night
    const [{ data: from, index }, all] = windows.get(name), data = from.slice(), turn = all.map((_, i) => i); // the numbers are dealt out evenly, or one side gets all the early ones
    for (let i = turn.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [turn[i], turn[j]] = [turn[j], turn[i]]; }
    for (const [i, w] of all.entries()) { const k = turn[i], own = kind + (kind < 5 ? (k + rnd()) / all.length * 0.98 : k < LATE ? (k + rnd()) / LATE * 0.045 : 0.06 + (k - LATE + rnd()) / (all.length - LATE) * 0.92); for (const i of w.all) { if (data[i * F + 9]) data.set(PANE, i * F + 6); data[i * F + 9] = own; } }
    return G.bounds(data, index);
  };

  // The painted ads, posters and graffiti (world-art.js) are one picture, painted onto the shared sheet as soon as it is in. Until then the walls are bare.
  const ART = SK.marketArt, painted = new Image(); painted.src = ART.file;
  let block = null;
  const picture = (x, y, w, h) => {
    if (!block) {
      const draw = c => c.drawImage(painted, 0, 0), here = () => painted.complete && painted.naturalWidth > 0;
      block = SK.kit.paint(...ART.size, c => { if (here()) draw(c); }); if (!here()) painted.addEventListener("load", () => block.repaint(draw), { once: true });
    }
    const [W, H] = ART.size, u = v => block.u0 + (block.u1 - block.u0) * v / W, t = v => block.v0 + (block.v1 - block.v0) * v / H;
    return { u0: u(x), u1: u(x + w), v0: t(y), v1: t(y + h), aspect: w / h };
  };
  // Paint is part of its wall: it takes the wall's own number, so that no line is drawn round it. Paper is a thing of its own, with a line round it.
  const hang = (p, stood, put) => {
    for (const [at, kind, x, y, h, w, high, deg, front, ...where] of ART.hung) {
      if (at[0] !== p.at[0] || at[1] !== p.at[1]) continue;
      const g = SK.kit.mesh().picture({ patch: picture(...where), size: [w, high], rot: [0, 0, deg * PI / 180], both: !!front }).done(), [wx, wz] = spot(p)(x, y), up = h + (p.lift || 0);
      let ink = null;
      if (kind === "paint") { const wall = behind(stood, x, y, h); for (let i = 0; i < g.data.length; i += F) g.data[i + 10] = wall.look; ink = wall.ink; }
      put(g, wx, up, wz, p.yaw + (front ? 0 : PI), 1, ink === null ? { glow: 0.2 } : { glow: 0.2, ink });
    }
  };
  // The market's own brands, painted on (world-signs.js): which, the middle of its foot on the place's own x and y, how high, how wide.
  // And a poster that already hangs somewhere else, once more, its middle so high and turned so many degrees: out of the same picture, so it costs nothing.
  const SIGNS = { "20,17": [["dgaf", 1.975, 4.972, 0.84, 2.0]], "20,-22": [["dgaf", 1.96, 5.862, 0.64, 1.27]], "16.8,24.2": [["dgafBees", -0.76, 2.012, 0.86, 1.5]] }, cut = new Map();
  const AGAIN = { "20,-22": [["poster-cafe", -1.16, 5.868, 2.13, 0.5, 1.4]], "16.8,24.2": [["poster-bus", 1.22, 2.018, 1.62, 0.6, 1.5]] };
  const poster = name => picture(...ART.named[name]);
  const signs = (p, stood, put) => {
    for (const [name, x, y, h, w] of SIGNS[p.at.join()] || []) {
      const wall = behind(stood, x, y, h + 0.3), key = name + wall.look, [wx, wz] = spot(p)(x, y);
      if (!cut.has(key)) cut.set(key, G.painting(SK.signs[name], wall.look));
      put(cut.get(key), wx, h + (p.lift || 0), wz, p.yaw + PI, w, { glow: 0.2, ink: wall.ink });
    }
    for (const [name, x, y, h, w, deg] of AGAIN[p.at.join()] || []) { const [wx, wz] = spot(p)(x, y); put(SK.kit.mesh().picture({ patch: poster(name), w, rot: [0, 0, deg * PI / 180] }).done(), wx, h + (p.lift || 0), wz, p.yaw + PI, 1, { glow: 0.2 }); }
  };
  // The same as sheets of painted tin, nailed to a wall or a fence anywhere: which, the middle of the wall behind it, which way it faces, how high, how wide.
  const TIN = [["hbWide", 8.55, -47.604, PI, 2.13, 2.95], ["dgafBees", 46.96, -55.5, -E, 0.34, 1.9], ["hb", -18.48, 34.61, -0.4208, 1.0, 1.3]];
  // And painted straight on a wall: the same numbers.
  const PAINTED = [["sawaSawa", 20.1, -45.7, E, 1.72, 2.34], ["plebs", -21.576, 12.135, 2.4908, 0.83, 1.86]];
  const tin = put => {
    for (const [name, x, z, yaw, h, w] of TIN) {
      const M = SK.signs[name], high = w * M.size[1] / M.size[0], back = SK.kit.mesh().box({ size: [w, high, 0.03], at: [0, high / 2, 0], color: "#8a4a2c" }).done(), at = d => [x + Math.sin(yaw) * d, h, z + Math.cos(yaw) * d, yaw];
      const { ink } = put(back, ...at(0.03), 1, { glow: 0.2 }); put(G.painting(M, back.data[10], w), ...at(0.03 + 0.015 + 0.008), 1, { glow: 0.2, ink });
    }
    const look = SK.kit.mesh().box({ size: [1, 1, 1], color: "#ffffff" }).done().data[10];
    for (const [name, x, z, yaw, h, w] of PAINTED) put(G.painting(SK.signs[name], look, w), x + Math.sin(yaw) * 0.012, h, z + Math.cos(yaw) * 0.012, yaw, 1, { glow: 0.2 });
  };
  // The wall just behind a spot of paint: the ink numbers it was given.
  const behind = (stood, x, y, h) => {
    for (const { g, ink, px, py, ph } of stood) {
      const d = g.data, u = x - px, v = h - ph, back = py - y;
      for (let i = 0; i < g.index.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => g.index[i + k] * F), q = (d[b] - d[a]) * (d[c + 1] - d[a + 1]) - (d[b + 1] - d[a + 1]) * (d[c] - d[a]);
        if (Math.abs(q) < 1e-9 || Math.abs(d[a + 2] - back) > 0.02 || Math.abs(d[b + 2] - back) > 0.02 || Math.abs(d[c + 2] - back) > 0.02) continue;
        const s = ((u - d[a]) * (d[c + 1] - d[a + 1]) - (v - d[a + 1]) * (d[c] - d[a])) / q, t = ((d[b] - d[a]) * (v - d[a + 1]) - (d[b + 1] - d[a + 1]) * (u - d[a])) / q;
        if (s >= 0 && t >= 0 && s + t <= 1) return { ink, look: d[a + 10] };
      }
    }
    throw new Error(`no wall behind the paint at ${x}, ${h}`);
  };

  SK.ours = {
    bench: (() => { const [x, z] = spot({ at: AT.ziada, yaw: AT.ziada[2] })(-0.6 - 1.75, 3.1 - 0.95); return { x, z, y: 0.14, yaw: AT.ziada[2] }; })(), // Ziada's, the one PoWBoT wakes on: js/visit.js puts it there, full or cleared
    athome, // for the houses on the hill (world-land.js)
    places: PLACES, shape, poster,
    // Inside one of our outlines, with 0.35 m to spare, the drawn grass, jars and stools give way.
    // Is there a block of flats here? The plain far roofs keep clear of them.
    flats: (x, z) => FLATS.some(p => { const [a, b] = spot(p)(0, 5); return Math.hypot(x - a, z - b) < 15; }),
    reach: name => REACH[name.slice(6)], // for the streets behind them (world-city.js)
    // Would a tree here, its crown so wide, stand in a block of flats?
    inFlats: (x, z, crown) => FLATS.some(p => { const [l, r, back, front] = REACH[p.things[0][0].slice(6)], dx = x - p.at[0], dz = z - p.at[1], c = Math.cos(p.yaw), e = Math.sin(p.yaw), a = dx * c - dz * e, b = dx * e + dz * c; return a > -l - crown && a < r + crown && b > -back - crown && b < front + crown; }),
    outside: { ...OUTSIDE, flat: FREE, road: ROAD, raised: { resolve: FREE.resolve, groundAt: () => SK.rail.FLOOR } },
    gives: (x, z) => !busy && (Math.hypot(x - INFO.at[0], z - INFO.at[1]) < 6.3 || outlines.some(([a, b, hw, hd, yaw]) => { const dx = x - a, dz = z - b, c = Math.cos(yaw), e = Math.sin(yaw); return Math.abs(dx * c - dz * e) < hw + 0.35 && Math.abs(dx * e + dz * c) < hd + 0.35; })),
    // The information centre can be walked into: its floor is a step of 8 cm with a slope round it, and the camera stays on one side of its open brickwork.
    floor: (x, z) => { const d = Math.hypot(x - INFO.at[0], z - INFO.at[1]); return d > 5.9 ? 0 : Math.min(0.08, (5.9 - d) * 0.16); },
    screens: () => { const out = [], to = spot(INFO); for (let i = 0; i < 24; i++) { const a = -172.5 + 15 * i; if (Math.abs(Math.abs(a) - 90) < 10) continue; for (let s = -7.5; s < 7.5; s += 2.5) for (let y = 0.3; y < 2.9; y += 0.3) { const t = (a + s) * PI / 180, [x, z] = to(4.89 * Math.cos(t), 4.89 * Math.sin(t)); out.push([x, y, z]); } } return out; },
    sellers: PLACES.filter(p => p.seller).map(p => { const [x, y, wear] = p.seller, [a, b] = spot(p)(...beside(p, x, y)); return { x: a, z: b, yaw: p.yaw, wear: wear || undefined, fem: wear !== "cap" }; }),
    small: { at: [-21.3, 43.5, PI + 1.0], beside: [-20.35, 42.9, PI + 0.25] }, // before the school: a woman with a baby on her back, and a toddler on the ground
    folk: PLACES.flatMap(p => (p.folk || []).map(([x, y, turn, act, kid]) => { const [a, b] = spot(p)(x, y); return { x: a, z: b, yaw: p.yaw + PI + turn, act, kid }; })),
    build({ put, solid, lamp, smoke, root }) {
      busy = true;
      for (const p of PLACES) {
        const to = spot(p), up = p.lift || 0, stood = [], seen = {};
        if (p.fence) put(fence(...p.fence), p.at[0], up, p.at[1], p.yaw, 1, { glow: 0.2 }, `townOurs${Math.floor(p.at[0] / 24)}`);
        for (const [name, x, y, h, deg = 0, own] of p.things || PACK.layouts[p.stall]) {
          const dye = p.paint && p.paint[name], nth = seen[name] = (seen[name] ?? -1) + 1, swap = own || (Array.isArray(dye) ? dye[nth % dye.length] : dye) || undefined;
          const [wx, wz] = to(x, y), turn = p.yaw + deg * PI / 180;
          for (const s of shape(name, swap)) {
            if (!s.name) { const { ink } = put(p.home ? athome(name, s.g, p.home, random(Math.round(wx * 31 + wz * 7) + 5000)) : s.g, wx, h + up, wz, turn, 1, { glow: p.glow || 0.2 }, p.edge ? `townOurs${Math.floor(wx / 24)}` : null); if (!deg) stood.push({ g: s.g, ink, px: x, py: y, ph: h }); continue; }
            const hold = node({ position: vec(wx, h + up, wz), rotation: vec(0, turn, 0) }), joint = node({ matrix: s.home }), part = node({ geometry: s.g });
            add(joint, part); add(hold, joint); add(root, hold); hold.moves = name === "semaphore"; moving.push({ part, kind: `${name}/${s.name}`, seed: moving.length * 2.4 });
          }
        }
        if (p.tiles) put(G.floor(SK.floors[p.tiles], G.raw(), 0, 0.084, 0, 61).done(), p.at[0], up, p.at[1], p.yaw, 1, { glow: p.glow || 0.2 }); // broken tile let into its floor
        hang(p, stood, put); signs(p, stood, put);
        for (const [x, y, h, reach] of p.lamps || (p.lamp ? [p.lamp] : [])) { const [a, b] = to(x, y); lamp(a, h, b, reach, 1.0, 0.64, 0.33); }
        if (p.hot) { const [x, y, h, size] = p.hot, [a, b] = to(x, y), [fa, fb] = to(x, y - 0.4); smoke(a, up + h, b, size); lamp(fa, up + h, fb, 3, 1.0, 0.42, 0.14, true); }
      }
      tin(put);
      for (const o of outlines) solid(...o);
      busy = false;
    },
    // t: seconds; dark: how far the lamps are on, 0 to 1. The night cinema's reels turn only then.
    update(t, dark = 0) {
      film += Math.min(0.1, Math.max(0, t - last)) * dark; last = t;
      for (let i = 0; i < moving.length; i++) {
        const { part, kind, seed } = moving[i], r = part.rotation;
        if (kind.endsWith("/Tail")) r.z = Math.sin(t * 7 + seed) * 0.35 * Math.max(0, Math.sin(t * 0.7 + seed));
        else if (kind === "fan/Blades") r.y = t * 11 + seed;
        else if (kind.endsWith("/Wind wheel")) r.y = t * 1.5 + Math.sin(t * 0.31 + seed) * 1.6; // the breeze comes and goes
        else if (kind === "projector/Full reel") r.x = -film * 1.1;
        else if (kind === "projector/Empty reel") r.x = -film * 2;
        else if (kind.endsWith("/Signal arm")) r.y = -SK.train.signal() * PI / 4; // level means stop, down means the line is free
        else if (kind.endsWith("/Sail")) r.z = Math.sin(t * 0.6 + seed) * 0.16 + Math.sin(t * 1.7 + seed * 2) * 0.05;
        else if (kind.startsWith("goat")) r.x = 0.25 + Math.sin(t * 0.5 + seed) * 0.3;
        else { const peck = Math.max(0, Math.sin(t * 0.9 + seed)); r.x = peck * (0.7 + 0.35 * Math.sin(t * 9 + seed)); }
      }
    }
  };
})();
