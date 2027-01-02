// Empty glass bottles that people have left standing about the market. PoWBoT takes one by its neck and puts it away inside him, where his
// phone lives. At Juma's Hub he sets them in the crate one by one, and gets a few Ooga bucks for each. Which bottles stand where, and how many
// he has, are part of the story (js/story.js), so closing the page brings none back. A new one comes only where nobody is looking.
// A visitor who is not PoWBoT does the same through their own eyes: there is no arm to be seen, and things go to and from just below the picture.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth, clamp } = SK.math, PI = Math.PI;
  const PAYS = 2, MOST = 6, OUT = 10, EVERY = 75;   // Ooga bucks for one; how many he can carry; how many stand about; seconds till another comes
  const NEAR = 1.15;                                // metres from him to one he can take
  // Where people leave them: at the foot of a wall, beside a bench or a stall, clear of where others walk. [x, z]
  const SPOTS = [[33.5, -15], [-14.5, 10.5], [5.5, -33], [25.5, 36.5], [19.5, 22], [-27, 24], [8.5, -19.5], [-26, 12.5], [34.5, -33.5], [8.5, 26], [39.5, 26], [32, 11], [-36, 21], [-41, 6], [-21.5, -31.5], [-31, -28.5], [-15, 28.5], [-35.5, 32], [-9.5, 36.5], [-22, 40], [16.5, 32], [-40, -6], [22.5, -28.5], [-30, -11.5], [40.5, -24.5], [-34.5, 41], [33.5, 41], [42.5, -9.5]];
  // Juma's Hub, and the crate there: its middle, how high its bottles stand, and the places in it that the model leaves empty.
  const HUB = { x: 46.2, z: 1.21, yaw: -PI / 2 }, CRATE = { x: 1.72, y: -0.14, up: 0.2585 };
  const at = (x, y) => { const s = Math.sin(HUB.yaw), c = Math.cos(HUB.yaw); return [HUB.x + x * c - y * s, HUB.z - x * s - y * c]; };
  // Juma beside it, half turned to whoever brings bottles; and how high the notes change hands.
  const JUMA = { x: 2.88, y: -0.24, up: 0.10, yaw: Math.atan2(-0.66, -0.75) }, NOTE = 0.80, CLOSER = 0.19; // and how much nearer PoWBoT rolls for them
  const SLOTS = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if ((i * 7 + j * 5) % 3 === 0 || j === 0 && i < 4) SLOTS.push([CRATE.x + 0.095 * (i - 2.5), CRATE.y + 0.0975 * (j - 1.5)]);

  // Green, brown and clear, each with the label of a drink that nobody makes.
  const KINDS = [["#3f9a5c", "#f6ead2"], ["#9a5628", "#f2b340"], ["#a9d3da", "#e85a3c"]], TALL = 0.33, NECK = 0.238;
  let made = null; const shapes = () => made ||= KINDS.map(([glass, label]) => SK.kit.mesh()
    .lathe({ points: [[0, 0], [0.039, 0], [0.042, 0.012], [0.042, 0.185], [0.036, 0.215], [0.018, 0.255], [0.0165, 0.312], [0.021, 0.314], [0.021, 0.328], [0.012, 0.330], [0, 0.322]], sides: 10, color: glass })
    .lathe({ points: [[0.0434, 0.072], [0.0434, 0.148]], sides: 10, color: label, ink: false }).lathe({ points: [[0.0442, 0.100], [0.0442, 0.120]], sides: 10, color: glass, ink: false }).done());

  const create = ({ root, world, bot, me, story, audio, told }) => {
    const arm = SK.botReach.create(bot), A = SK.arms, SIZE = arm.SIZE, FOOT = 2.22;   // FOOT: how far the ground is below his middle, in his own units
    const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), P = { x: 0, z: 0 };
    // ---- The bottles on the ground ----
    const lies = SPOTS.map(([x, z], i) => { const n = node({ geometry: shapes()[i % 3], position: vec(x, world.groundAt(x, z), z), rotation: vec(0, i * 1.7, 0), visible: false }); add(root, n); return n; });
    const shown = () => { const L = state.bottles.out; lies.forEach((n, i) => n.visible = L.includes(i)); };
    // A story that has none yet gets its first ones; an older one, or a new one begun without leaving the page, shows its own.
    let state = null; const settle = () => { state = story(); const B = state.bottles; B.out = B.out?.filter(i => i < SPOTS.length) ?? null; if (!B.out) { const all = SPOTS.map((_, i) => i); B.out = []; while (B.out.length < OUT) B.out.push(...all.splice(Math.floor(Math.random() * all.length), 1)); } shown(); };
    // ---- The one in his hand, and those he has handed in, in the crate ----
    const held = shapes().map(g => { const s = 1 / SIZE, n = node({ geometry: g, position: vec(), rotation: vec(PI / 2, 0, 0), scale: vec(s, s, s), visible: false }); add(arm.chest, n); return n; });
    const inCrate = SLOTS.map(([x, y], i) => { const [wx, wz] = at(x, y), n = node({ geometry: shapes()[i % 3], position: vec(wx, CRATE.up, wz), rotation: vec(0, i, 0), visible: false }); add(root, n); return n; });

    const [kx, kz] = at(JUMA.x, JUMA.y), juma = SK.hubMan.create({ root, place: { x: kx, y: JUMA.up, z: kz, yaw: JUMA.yaw } }), G = { near: false, wait: 0 };
    // The notes, once they are in PoWBoT's hand.
    const cash = (() => { const k = SK.kit.mesh(), s = 1 / SIZE; for (const d of [-0.004, 0, 0.004]) k.box({ size: [0.070, 0.136, 0.0016], at: [d * 2, d, d], rot: [0, 0, d * 20], color: "#f3ead0" }).box({ size: [0.032, 0.052, 0.0022], at: [d * 2, d, d], rot: [0, 0, d * 20], color: "#e8842c", ink: false }); const n = node({ geometry: k.done(), position: vec(), rotation: vec(0.30, 0, 0), scale: vec(s, s, s), visible: false }); add(arm.chest, n); return n; })();

    // A place in Juma's own metres, in the frame of PoWBoT's chest.
    const into = (M, p) => [0, 1, 2].map(i => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]);
    const inChest = p => { const w = into(juma.who.node.world, p), M = arm.chest.world, d = [0, 1, 2].map(i => w[i] - M[12 + i]); return [0, 1, 2].map(i => { const a = 4 * i, l = M[a] ** 2 + M[a + 1] ** 2 + M[a + 2] ** 2; return (d[0] * M[a] + d[1] * M[a + 1] + d[2] * M[a + 2]) / l; }); };

    // His right hand round the neck of a bottle that stands at `p`, in the frame of his body: z up, he faces -y.
    const grip = (p, dir, along, leave, palm = [0.95, 0.20, 0.10]) => arm.aim("right", { cap: p.map((v, i) => v - dir[i] * 1.02 - palm[i] * 0.30), dir, palm, along, leave });
    const neck = (x, far, foot) => [x, -far, foot + NECK / SIZE];
    const LOW = neck(-1.75, 4.15, -FOOT), DIR = [0.22, -0.93, -0.28], ALONG = [0.12, -0.72, -0.68], OUTW = [-0.80, -0.50, -0.35];
    const beside = [LOW[0] - 0.9, LOW[1] + 0.5, LOW[2] + 0.55], CHEST = neck(-0.35, 3.75, 0.05), HIDE = [-0.1, 0.1, -0.85];
    const UP = { dir: [0.55, -0.80, 0.10], along: [0.72, -0.66, 0.10], leave: [-0.85, -0.45, -0.25] };
    const REST = arm.REST.right, K = { near: grip(beside, DIR, ALONG, OUTW), low: grip(LOW, DIR, ALONG, OUTW), up: grip(CHEST, UP.dir, UP.along, UP.leave) };
    // Over the crate, and with the bottle set down in it: a place for each of the nearest row, right before him.
    const IN = (CRATE.up) / SIZE - FOOT, FAR = 4.6; K.out = grip(neck(-2.3, 3.45, 0.95), [0.80, -0.60, 0.05], [0.85, -0.52, 0.05], [-0.80, -0.55, -0.2]); K.over = grip(neck(-0.75, FAR, IN + 2.9), [0.35, -0.93, -0.05], [0.35, -0.85, 0.38], [-0.80, -0.50, 0.1]); K.down = grip(neck(-0.75, FAR, IN), [0.30, -0.93, -0.18], [0.30, -0.90, -0.30], OUTW);
    // Juma's notes: taken out of the air before him, and put away like the rest.
    const PAID = [-1.1, -4.0, NOTE / SIZE - FOOT]; K.ask = grip([PAID[0] - 0.5, PAID[1] + 0.9, PAID[2] - 0.9], [0.30, -0.92, 0.25], [0.30, -0.90, 0.30], [-0.80, -0.50, -0.1]); K.note = grip(PAID, [0.30, -0.95, 0.05], [0.30, -0.90, 0.30], [-0.80, -0.50, 0.0]);
    const TAKE = A.align([[0, REST.slice(), 0], [0.55, K.ask, 0.3], [0.90, K.note, 0], [1.05, K.note.slice(), 0], [1.60, K.up.slice(), 0], [1.80, K.up.slice(), 0], [2.4, REST.slice(), 0]]), HAS = 0.95;
    const PICK = A.align([[0, REST.slice(), 0], [0.34, K.near, 0.5], [0.56, K.low, 0], [0.70, K.low.slice(), 0], [1.20, K.up, 0], [1.42, K.up.slice(), 0], [2.0, REST.slice(), 0]]), TAKEN = 0.63, OFF = 1.40;
    const GIVE = A.align([[0, K.out.slice(), 0], [0.14, K.out.slice(), 0], [0.42, K.over, 0.6], [0.60, K.down, 0], [0.68, K.down.slice(), 0], [0.84, K.over.slice(), 0.6], [1.06, K.out.slice(), 0]]), SET = 0.64, ROUND = 1.06;

    // Where in his fist the neck is, by the grip on the ground; it stays there wherever the hand goes.
    const back = Float64Array.from(K.low); for (let i = 13; i < 16; i++) back[i] = -back[i]; const IT = [0, 0, 0]; A.turned(IT, back, 13, LOW[0] - K.low[10], LOW[1] - K.low[11], LOW[2] - K.low[12]);
    const fist = (o, out) => { A.turned(out, o, 13, ...IT); for (let i = 0; i < 3; i++) out[i] += o[10 + i]; return out; }, V = [0, 0, 0], AWAY = [HIDE[0], HIDE[1], HIDE[2] + NECK / SIZE];
    const lay = (n, q, k = 1) => { for (let i = 0; i < 3; i++) V[i] += (AWAY[i] - V[i]) * q; n.position.x = V[0]; n.position.y = V[1]; n.position.z = V[2] - NECK / SIZE; n.visible = k > 0; }; // q: how far it has gone in

    // What a visitor holds: it stands in the market and not in PoWBoT's hand.
    const mine = shapes().map(g => { const n = node({ geometry: g, position: vec(), rotation: vec(), visible: false }); add(root, n); return n; }), bill = node({ geometry: cash.geometry, position: vec(), rotation: vec(), visible: false }); add(root, bill);
    const fly = { t: 9, n: null, from: null }, pocket = () => [me.x + Math.sin(me.yaw) * 0.30, me.y + 0.98, me.z + Math.cos(me.yaw) * 0.30];
    const carry = (n, a, b, k, high = 0) => { n.position.x = a[0] + (b[0] - a[0]) * k; n.position.y = a[1] + (b[1] - a[1]) * k + high * Math.sin(k * PI); n.position.z = a[2] + (b[2] - a[2]) * k; };

    const S = { does: "", t: 0, n: 0, left: 0, i: 0, kind: 0, from: null, to: null, wait: EVERY }, o2 = A.pose(), o3 = A.pose();
    const steer = (side, o) => {
      if (side !== "right" || !S.does) return 0;
      if (S.does === "paid") { if (S.t <= 0) return 0; A.track(o2, TAKE, Math.min(S.t, 2.4)); A.mix(o3, o, o2, smooth(0, 0.15, S.t) * (1 - smooth(1.9, 2.4, S.t))); o.set(o3); return 0; }
      if (S.does === "picks") { A.track(o2, PICK, Math.min(S.t, 2)); const k = smooth(0, 0.12, S.t) * (1 - smooth(1.5, 2, S.t)); A.mix(o3, o, o2, k); o.set(o3); }
      else { const t = S.t; if (t < 0) { A.mix(o3, o, K.out, smooth(-0.45, 0, t)); o.set(o3); } else if (S.left) { A.track(o2, GIVE, t); o.set(o2); } else { A.mix(o3, K.out, o, smooth(0, 0.5, t)); o.set(o3); } }
      return 0;
    };
    // Where he stands to take the one at [x, z]: it is before his right hand then. The way he comes, unless something is in his way there.
    const BY = [-LOW[0] * SIZE, -LOW[1] * SIZE];
    const stand = (x, z) => {
      const way = Math.atan2(x - me.x, z - me.z); let best = null, least = 1e9;
      for (const d of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3]) {
        const yaw = way + d, s = Math.sin(yaw), c = Math.cos(yaw), px = x + BY[0] * c - BY[1] * s, pz = z - BY[0] * s - BY[1] * c; world.resolve(px, pz, 0.34, P);
        const cost = Math.hypot(P.x - px, P.z - pz) * 12 + Math.abs(d) * 0.6 + Math.hypot(px - me.x, pz - me.z) * 0.4; if (cost < least) { least = cost; best = [px, pz, yaw]; }
      }
      return best;
    };

    return {
      PAYS, MOST, lies, S,
      get busy() { return !!S.does && (S.does === "picks" ? S.t < 1.45 : S.does === "gives" || S.t < 1.9); },
      // The nearest one he can take from here, or -1.
      near() { if (!state) settle(); let b = -1, d = NEAR; if (S.does) return b; for (const i of state.bottles.out) { const q = Math.hypot(SPOTS[i][0] - me.x, SPOTS[i][1] - me.z); if (q < d) { d = q; b = i; } } return b; },
      get full() { return state.bottles.n >= MOST; },
      // Whatever he was doing with one is over at once. Bottles that Juma hasn't paid for are still his.
      stop() { S.does = ""; S.pay = false; S.hand = null; if (bot.steer === steer) bot.steer = null; fly.n = null; for (const n of [...held, ...mine, cash, bill]) n.visible = false; },
      take(i) {
        if (S.does || this.full || !state.bottles.out.includes(i)) return false;
        if (state.visiting) { const n = mine[i % 3]; mine.forEach(m => m.visible = false); Object.assign(fly, { t: 0, n, from: [SPOTS[i][0], world.groundAt(...SPOTS[i]), SPOTS[i][1]] }); n.visible = true; state.takeBottle(i); shown(); audio.cue("tap"); told("took", state.bottles.n); return true; }
        Object.assign(S, { does: "picks", t: 0, i, kind: i % 3, n: 0, from: [me.x, me.z, me.yaw], to: stand(...SPOTS[i]) }); bot.steer = steer; return true;
      },
      // Where a visitor looks while it goes on: between the crate and Juma.
      get watch() { const [x, z] = at(CRATE.x + 0.45, CRATE.y); return [x, z]; },
      // All of them into the crate. He stands before it, and it takes him about a second for each.
      get counter() { return at(CRATE.x + 0.08, CRATE.y - 0.1463 - FAR * SIZE); },
      give() { const n = state.bottles.n; if (S.does || !n) return false; inCrate.forEach(b => b.visible = false); const [x, z] = this.counter, far = state.visiting ? 0.95 : 0, s = Math.sin(HUB.yaw + PI), c = Math.cos(HUB.yaw + PI); S.spot = [x, z]; juma.attend(true); S.pay = false; S.hand = null; Object.assign(S, { does: "gives", t: -0.45, n: 0, left: n, kind: 0, from: [me.x, me.z, me.yaw], to: [x - s * far, z - c * far, HUB.yaw + PI] }); if (!state.visiting) bot.steer = steer; return true; },
      juma,
      update(dt, seen, time = 0, eye = null) {
        if (story() !== state) settle();
        // He greets whoever comes up to him, and not again until they have been away for a while.
        const d = Math.hypot(me.x - kx, me.z - kz); G.wait -= dt; if (d < 3.2 !== G.near && (d < 3.2 || d > 4.2)) { G.near = d < 3.2; juma.attend(G.near); if (G.near && G.wait <= 0 && !S.does) { juma.greets(); G.wait = 25; } } if (d < 6) G.wait = Math.max(G.wait, 1);
        const face = { x: me.x, y: 0.95, z: me.z }; juma.update(Math.min(dt, 0.12), time, d, face, eye ? Math.hypot(kx - eye.x, kz - eye.z) : d);
        // Another one turns up now and then, where he can't see it come.
        const L = state.bottles.out; if (L.length < OUT && (S.wait -= dt) <= 0) { const free = SPOTS.map((_, i) => i).filter(i => !L.includes(i) && i !== S.i && Math.hypot(SPOTS[i][0] - me.x, SPOTS[i][1] - me.z) > 14 && !seen(SPOTS[i][0], SPOTS[i][1])); if (free.length) { state.bottleOut(free[Math.floor(Math.random() * free.length)]); shown(); S.wait = EVERY; } else S.wait = 4; }
        if (fly.n) { fly.t += dt; const k = smooth(0, 0.42, fly.t); carry(fly.n, fly.from, pocket(), k, 0.12); if (k >= 1) { fly.n.visible = false; fly.n = null; } }
        if (!S.does) { bill.visible = false; return; }
        // Juma starts to count so that the notes are ready when the last one is in.
        if (S.does !== "picks" && !S.pay && !juma.busy && (S.does === "paid" || S.left * ROUND - Math.max(0, S.t) < 2.15 + 0.45 * Math.min(3, state.bottles.n))) { S.pay = true; const his = state, n = state.bottles.n, [gx, gz] = S.spot, y = Math.atan2(kx - gx, kz - gz) + 0.10, f = [Math.sin(y), Math.cos(y)], X = -PAID[0] * SIZE, D = -PAID[1] * SIZE + 0.07 + CLOSER, wx = gx + f[0] * D - f[1] * X - kx, wz = gz + f[1] * D + f[0] * X - kz, s = Math.sin(JUMA.yaw), c = Math.cos(JUMA.yaw);
            juma.pays({ n: Math.min(3, n), give: [wx * c - wz * s, NOTE - JUMA.up, wx * s + wz * c], low: 0.42, given: P => { if (state !== his) return; const m = state.bottles.n; S.from3 = P ? into(juma.who.node.world, P) : null; S.hand = P ? inChest(P) : PAID.slice(); S.hold = 0; A.track(o2, TAKE, S.t); fist(o2, V); S.gap = S.hand.map((v, i) => +((v - V[i]) * SIZE).toFixed(3)); state.giveBottles(m * PAYS); told("paid", m); } }); }
        if (S.does === "paid") {
          const was = S.t; S.t += dt; const t = S.t, k = smooth(0, 0.5, S.turn += dt); me.yaw = S.from[2] + turn(S.to[2] - S.from[2]) * k; if (S.turn < 0.6) { me.x = S.from[0] + (S.to[0] - S.from[0]) * k; me.z = S.from[1] + (S.to[1] - S.from[1]) * k; }
          if (t >= HAS && !S.hand) S.t = Math.min(t, HAS); // Juma is still counting: the hand waits for the notes
          if (S.hand && was < 1.75) { A.track(o2, TAKE, S.t); fist(o2, V); const q = smooth(1.55, 1.78, S.t), e = smooth(0, 0.18, S.hold += dt); for (let i = 0; i < 3; i++) V[i] = S.hand[i] + (V[i] - S.hand[i]) * e; for (let i = 0; i < 3; i++) V[i] += ([-0.1, 0.1, 0.2][i] - V[i]) * q; cash.position.x = V[0]; cash.position.y = V[1] + 0.47 - 0.85 * e; cash.position.z = V[2] + 0.15 - 0.05 * e; cash.visible = q < 1; } else cash.visible = false;
          if (state.visiting && S.from3 && S.t < 1.9) { const k = smooth(0.25, 0.75, S.hold); carry(bill, S.from3, pocket(), k, 0.05); bill.rotation.y = JUMA.yaw; bill.visible = k < 1; } else bill.visible = false;
          if (t >= 2.4) { S.does = ""; if (bot.steer === steer) bot.steer = null; } return;
        }
        const was = S.t; S.t += dt; const t = S.t, k = smooth(0, 0.36, S.does === "picks" ? t : t + 0.45);
        if (k < 1 || was < 0.36) { me.x = S.from[0] + (S.to[0] - S.from[0]) * k; me.z = S.from[1] + (S.to[1] - S.from[1]) * k; me.yaw = S.from[2] + turn(S.to[2] - S.from[2]) * k; }
        if (S.does === "picks") {
          const g = held[S.kind];
          if (was < TAKEN && t >= TAKEN) { state.takeBottle(S.i); shown(); audio.cue("tap"); told("took", state.bottles.n); }
          if (t >= TAKEN && t < OFF) {
            A.track(o2, PICK, t); fist(o2, V); lay(g, smooth(1.12, OFF, t));
          } else g.visible = false;
          if (t >= 2) { S.does = ""; if (bot.steer === steer) bot.steer = null; }
          return;
        }
        // Into the crate.
        if (S.left) {
          const g = held[S.kind]; held.forEach(n => { if (n !== g) n.visible = false; });
          if (t >= 0) {
            A.track(o2, GIVE, t); fist(o2, V); const slot = inCrate[S.n]; lay(g, 1 - smooth(0, 0.14, t), t < SET ? 1 : 0);
            if (state.visiting) { const m = mine[S.kind], k = smooth(0.06, SET, t); carry(m, pocket(), [slot.position.x, CRATE.up, slot.position.z], k, 0.16); mine.forEach(q => q.visible = q === m && t < SET); }
            if (was < SET && t >= SET) { slot.geometry = g.geometry; slot.visible = true; audio.cue("tap"); told("gave", S.n + 1); }
            if (t >= ROUND) { S.n++; S.left--; S.kind = (S.kind + 1) % 3; S.t = 0; if (!S.left) { held.forEach(n => n.visible = false); S.does = "paid"; S.t = 0; S.turn = S.hold = 0; S.from = [me.x, me.z, me.yaw]; { const a = Math.atan2(kx - me.x, kz - me.z); S.to = state.visiting ? [me.x, me.z, a] : [me.x + Math.sin(a) * CLOSER, me.z + Math.cos(a) * CLOSER, a + 0.10]; S.from3 = S.pay && S.hand ? S.from3 : null; } } }
          }
        }
      }
    };
  };
  SK.bottles = { PAYS, MOST, OUT, NEAR, SPOTS, HUB, at, create };
})();
