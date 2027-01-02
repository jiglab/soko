// PoWBoT's arms where the story needs them: his right arm that goes up by itself and waves, and his left hand that takes hold of it and
// pulls it down. Worked out from the poses his model already has (js/people-arms.js): the wave is the one made in Blender for his left arm,
// mirrored. In the frame of his torso, in his own units: z up, he faces -y, his left is +x.
(() => {
  "use strict";
  const SK = window.SK, A = SK.arms, { smooth, clamp } = SK.math;
  const unit = v => { const l = 1 / Math.hypot(...v); return v.map(c => c * l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const times = (b, a) => [b[3] * a[0] + b[0] * a[3] + b[1] * a[2] - b[2] * a[1], b[3] * a[1] - b[0] * a[2] + b[1] * a[3] + b[2] * a[0], b[3] * a[2] + b[0] * a[1] - b[1] * a[0] + b[2] * a[3], b[3] * a[3] - b[0] * a[0] - b[1] * a[1] - b[2] * a[2]]; // a first, then b
  const quat = (x, y, z) => { // from three axes
    const m = [x, y, z], t = x[0] + y[1] + z[2]; if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
    const a = x[0] > y[1] && x[0] > z[2] ? 0 : y[1] > z[2] ? 1 : 2, b = (a + 1) % 3, c = (a + 2) % 3, s = Math.sqrt(1 + m[a][a] - m[b][b] - m[c][c]) * 2, o = [0, 0, 0, 0]; o[a] = s / 4; o[b] = (m[a][b] + m[b][a]) / s; o[c] = (m[a][c] + m[c][a]) / s; o[3] = (m[b][c] - m[c][b]) / s; return o;
  };
  const inverse = q => [-q[0], -q[1], -q[2], q[3]];

  const create = bot => {
    const M = SK.mascot, R = bot.rig, W = M.waves.standing, REST = { left: A.read("left", M.stances.standing.arms.left), right: A.read("right", M.stances.standing.arms.right) };
    // A hand by the way it points and the way its palm looks. Hanging, it points down and its palm looks at his body.
    const FRAME = Object.fromEntries(["left", "right"].map(side => { const w = A.turned([0, 0, 0], REST[side], 13, ...A.CAP[side].way), p = [side === "left" ? -1 : 1, 0, 0], k = dot(w, p), n = unit(p.map((v, i) => v - k * w[i])); return [side, inverse(quat(w, n, cross(w, n)))]; }));
    // `cap`: where the hand begins; `dir`: where it points; `palm`; `along`: the way of the forearm; `leave`: how the arm leaves the shoulder.
    const aim = (side, { cap, dir, palm, along, leave }) => {
      const o = A.pose(), d = unit(dir), k = dot(d, palm), p = unit(palm.map((v, i) => v - k * d[i])), h = times(times(quat(d, p, cross(d, p)), FRAME[side]), [...REST[side].slice(13, 17)]), f = unit(along), u = unit(leave), x = unit(cross(Math.abs(f[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], f));
      const q = quat(x, cross(f, x), f); for (let i = 0; i < 4; i++) { o[6 + i] = q[i]; o[13 + i] = h[i]; } for (let i = 0; i < 3; i++) { o[i] = u[i]; o[10 + i] = cap[i]; o[3 + i] = cap[i] - d[i] * 0.52 - f[i] * 1.71; }
      A.loosen(side, o); return A.fasten(side, o, 0.8);
    };
    const flip = q => [q[0], -q[1], -q[2], q[3]], MEND = times(inverse(flip([...REST.left.slice(13, 17)])), [...REST.right.slice(13, 17)]);
    const mirrored = (o, l) => { for (const i of [0, 3, 10]) { o[i] = -l[i]; o[i + 1] = l[i + 1]; o[i + 2] = l[i + 2]; } o.set(flip(l.slice(6, 10)), 6); o.set(times(flip([...l.slice(13, 17)]), MEND), 13); return o; };
    const l = A.pose(), wave = (o, t) => { R.waved("standing", t, l); return mirrored(o, l); };
    // Half way up, before his body, where his other hand can reach it; and pressed down.
    const HALF = aim("right", { cap: [-1.25, -3.45, 2.05], dir: [0.45, -0.35, 0.82], palm: [0.5, -0.8, -0.1], along: [0.62, -0.62, 0.48], leave: [-0.75, -0.62, -0.25] });
    const LOW = aim("right", { cap: [-0.80, -3.30, 0.62], dir: [0.72, -0.52, -0.46], palm: [0.3, 0.3, -0.9], along: [0.70, -0.66, -0.28], leave: [-0.75, -0.55, -0.45] });
    const on = (c, up, y = -0.25) => aim("left", { cap: c, dir: [-0.80, y, up], palm: [-0.2, 0.35, -1], along: [-0.86, -0.42, up * 0.3], leave: [0.62, -0.75, -0.25] });
    const OVER = on([-0.15, -3.55, 3.0], -0.35), GRIP = on([-0.72, -3.30, 1.92], -0.62, 0.22);
    // Both hands before him, palms up, for something that is put into them.
    // His left hand lifted over the table beside him.
    const LIFT = aim("left", { cap: [2.05, -2.75, 5.9], dir: [0.45, -0.30, 0.84], palm: [0.3, -0.9, -0.2], along: [0.42, -0.30, 0.86], leave: [0.90, -0.42, 0.05] });
    // A fist round a ladle that stands in the pot beside him, and round tongs that point up: each thing goes across the palm, from the
    // little finger to the thumb, 1.15 beyond where the hand begins. js/acts-jobs.js lays them there and moves them along with the arm.
    const STIR = aim("left", { cap: [3.55, -1.90, 6.10], dir: [-0.100, -0.619, 0.779], palm: [-0.821, -0.390, -0.416], along: [0.34, -0.36, 0.87], leave: [0.90, -0.30, 0.30] });
    const TONGS = aim("left", { cap: [3.45, -2.40, 5.95], dir: [-0.110, -0.973, 0.201], palm: [-0.916, 0.178, 0.359], along: [0.28, -0.50, 0.82], leave: [0.90, -0.42, 0.05] });
    // One hand on a broom; and both arms out to the sides, to be measured.
    const SWEEP = aim("left", { cap: [1.05, -3.30, 1.25], dir: [-0.35, -0.62, -0.70], palm: [-0.85, 0.10, 0.35], along: [-0.35, -0.88, -0.20], leave: [0.78, -0.50, -0.35] });
    const WIDE = Object.fromEntries([1, -1].map(m => [m > 0 ? "left" : "right", aim(m > 0 ? "left" : "right", { cap: [m * 4.55, -0.55, 3.05], dir: [m * 0.99, -0.10, 0.05], palm: [0, -0.20, -0.98], along: [m * 0.99, -0.10, 0.05], leave: [m * 0.97, 0.05, 0.10] })]));
    // A cloth against the side of his own head.
    const RUB = aim("left", { cap: [2.75, -2.05, 6.55], dir: [-0.30, -0.05, 0.95], palm: [-0.96, 0.10, -0.25], along: [0.20, -0.45, 0.87], leave: [0.92, -0.38, 0.10] });
    const TAKES = Object.fromEntries([1, -1].map(m => [m > 0 ? "left" : "right", aim(m > 0 ? "left" : "right", { cap: [m * 1.12, -3.35, 0.15], dir: [-m * 0.62, -0.78, 0.10], palm: [-m * 0.25, 0.05, 0.97], along: [-m * 0.42, -0.90, 0.10], leave: [m * 0.78, -0.45, -0.45] })]));
    const chest = SK.math.node({ matrix: R.at.Torso }); SK.math.add(R.frame, chest); // what he holds rides on this
    const S = { does: "", t: 0, k: 0 }, a = A.pose(), b = A.pose();
    // The first and the last second of the wave belong to going up and coming down; what lies between goes round and round.
    const UP = 0.95, ROUND = 0.65; // seconds
    const about = t => t < UP ? t : UP + (1 - Math.cos((t - UP) / ROUND * Math.PI)) / 2 * ROUND;
    const shake = (o, t, w) => { for (let i = 10; i < 13; i++) { const d = Math.sin(t * (31 + i * 3) + i) * w; o[i] += d; o[i - 7] += d * 0.6; } };
    const track = (side, o, keys, t) => A.track(o, keys.K || (keys.K = A.align(keys.map(([s, p, f]) => [s, p.slice(), f]))), t);
    const HELD = { R: [[0, HALF, 0], [0.75, HALF, 0], [1.5, LOW, 0]], L: [[0, REST.left, 0], [0.55, OVER, 0.8], [0.85, on([-0.62, -3.55, 2.95], -0.5, 0.05), 0.3], [1.5, GRIP, 0]] };
    const moved = (d, t) => d === "stirs" ? [Math.cos(t * 2.6) * 0.32, Math.sin(t * 2.6) * 0.28, 0] : (u => [u * 0.35, 0, u * -0.7])(Math.sin(clamp((t - 0.5) / 1.1) * Math.PI)); // how far from there, `t` seconds into it
    // `side`, the pose to change, seconds since the last picture; gives back how far the fingers of his left hand are open.
    const steer = (side, o) => {
      const r = side === "right", t = S.t, d = S.does; let wide = 0;
      if (!d) return 0;
      if (d === "lifts") { if (!r) o.set(LIFT); return 0; }
      if (d === "stirs" || d === "turns") { if (!r) { o.set(d === "stirs" ? STIR : TONGS); const [x, y, z] = moved(d, t); o[10] += x; o[11] += y; o[12] += z; o[3] += x * 0.6; o[4] += y * 0.6; o[5] += z * 0.6; } return 0; }
      if (d === "grips") { if (!r) o.set(SWEEP); return 0; }
      if (d === "rubs") { if (!r) { o.set(RUB); const y = Math.cos(t * 5) * 0.26, z = Math.sin(t * 5) * 0.26; o[11] += y; o[12] += z; o[4] += y * 0.6; o[5] += z * 0.6; } return 0.4; }
      if (d === "wide") { o.set(WIDE[side]); return 0.5; }
      if (d === "holds") { o.set(TAKES[side]); return 0.35; }
      if (d === "rises" && r) { const u = clamp(t / 2.6), k = smooth(0, 1, u); A.mix(b, o, HALF, k); o.set(b); shake(o, t, 0.035 * Math.min(1, t)); }
      if (d === "waves" && r) { wave(b, about(t)); o.set(b); }
      if (d === "lowers" && r) { const k = smooth(0, 0.9, t); wave(a, about(3.4)); A.mix(b, a, o, k); o.set(b); }
      if (d === "held" || d === "waves then" && t > 3.4) {
        const v = d === "held" ? t : t - 3.4;
        if (r) { track(side, b, HELD.R, Math.min(v, 1.5)); if (d !== "held") { wave(a, about(3.4)); A.mix(o, a, b, smooth(0, 0.85, v)); } else o.set(b); shake(o, t, 0.03 * (1 - 0.6 * smooth(2, 5, v))); }
        else { track(side, b, HELD.L, Math.min(v, 1.5)); o.set(b); wide = smooth(0.1, 0.5, v) * (1 - smooth(0.9, 1.3, v)); shake(o, t, 0.02 * smooth(1, 1.4, v)); }
      } else if (d === "waves then" && r) { const k = smooth(0, 0.5, t); wave(a, about(t + 0.45)); A.mix(b, HALF, a, k); o.set(b); }
      return wide;
    };
    return { S, steer, chest, moved, aim, REST, SIZE: bot.size, set(does) { S.does = does; S.t = 0; bot.steer = does ? steer : null; }, update(dt) { if (S.does) S.t += dt; } };
  };
  SK.botReach = { create };
})();
