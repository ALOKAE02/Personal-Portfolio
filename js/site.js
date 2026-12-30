/* Everything that moves. The page reads fine without this file. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 999.98px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const main = $('main'), home = document.body.classList.contains('home');

  /* ------------------------------------------------------------ Curves */
  const pairs = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
  const f = n => Math.round(n * 10) / 10;
  // A smooth line through every point. Returns path commands that start from the first point.
  const curve = (P, prev, next) => {
    const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; // handles scale with the distance between points, so uneven spacing stays smooth
    let d = '';
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i - 1] || prev || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || next || c, l = gap(b, c), s = l / 3 / (l + (a === b ? l : gap(a, b))), t = l / 3 / (l + (e === c ? l : gap(c, e)));
      d += `C${f(b[0] + (c[0] - a[0]) * s)} ${f(b[1] + (c[1] - a[1]) * s)} ${f(c[0] - (e[0] - b[0]) * t)} ${f(c[1] - (e[1] - b[1]) * t)} ${f(c[0])} ${f(c[1])}`;
    }
    return d;
  };
  // Straight runs with rounded corners.
  const bend = (P, r) => {
    let d = '';
    for (let i = 1; i < P.length; i++) {
      const [x, y] = P[i], [px, py] = P[i - 1], n = P[i + 1];
      if (!n) { d += `L${f(x)} ${f(y)}`; break; }
      const a = Math.hypot(x - px, y - py), b = Math.hypot(n[0] - x, n[1] - y), k = Math.min(r, a / 2, b / 2);
      d += `L${f(x - (x - px) / a * k)} ${f(y - (y - py) / a * k)}Q${f(x)} ${f(y)} ${f(x + (n[0] - x) / b * k)} ${f(y + (n[1] - y) / b * k)}`;
    }
    return d;
  };
  const M = p => `M${f(p[0])} ${f(p[1])}`;
  // The loose end under the headline: a real little string, held at the top, with weight, a breeze and a bit of drag.
  // Lengths are shares of the string, so it swings the same on every screen. held: 0 hangs free, 1 is pulled into the line.
  const HANG = 7; // the point in the last leg of HERO where the thread comes out from under the letters
  const string = (() => {
    const N = 8, seg = 1 / N, q = [], was = []; for (let i = 0; i <= N; i++) { const a = .5 * (i / N); q.push([seg * i * Math.sin(a), seg * i * Math.cos(a)]); was.push([...q[i]]); }
    const pull = (2 * Math.PI / 2.3) ** 2 * .8; let clock = 0, spare = 0;
    const step = dt => {
      clock += dt; const breeze = pull * (.085 * Math.sin(clock * 2.35) + .06 * Math.sin(clock * 1.27 + 1) + .035 * Math.sin(clock * 3.9 + 2));
      for (let i = 1; i <= N; i++) for (const k of [0, 1]) { const v = (q[i][k] - was[i][k]) * (1 - .55 * dt); was[i][k] = q[i][k]; q[i][k] += v + (k ? pull : breeze * (.4 + .6 * i / N)) * dt * dt; }
      for (let t = 0; t < 12; t++) for (let i = 1; i <= N; i++) { // keep every piece its own length
        const a = q[i - 1], b = q[i], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, w = (l - seg) / l * (i === 1 ? 1 : .5); b[0] -= x * w; b[1] -= y * w; if (i > 1) { a[0] += x * w; a[1] += y * w; }
      }
    };
    return {
      held: 1,
      run(dt) { spare = Math.min(.05, spare + dt); while (spare >= 1 / 120) { step(1 / 120); spare -= 1 / 120; } },
      push(x, y, vx) { q.forEach((p, i) => { const near = 1 - Math.hypot(p[0] - x, p[1] - y) / .55; if (i && near > 0) was[i][0] -= clamp(vx * .5, -.013, .013) * near * (i / N); }); },
      // where the string is at a share of its length, and which way is sideways there
      at(s) { const i = Math.min(N - 1, Math.floor(s * N)), t = s * N - i, a = q[i], b = q[i + 1], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [a[0] + x * t, a[1] + y * t, y / l, -x / l]; }
    };
  })();
  // A badminton racket in one line: once round the head, strings across, strings down, then the shaft and the handle.
  // It stands straight up with the end of the handle at 0, 0.
  const RACKET = (() => {
    const o = [], add = (x, y) => o.push([x, y]), mid = -498;
    const arc = (x, y, r, from, to, n) => { for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * Math.PI / 180; add(x + r * Math.cos(a), y + r * Math.sin(a)); } };
    // round the frame once, then on down the inside of the left edge and into the lowest string
    for (let a = 8; a <= 470; a += 18) { const k = 1 - .1 * clamp((a - 330) / 90), t = a * Math.PI / 180; add(-118 * k * Math.sin(t), mid - 148 * k * Math.cos(t)); }
    const across = y => 104 * Math.sqrt(1 - (y / 142) ** 2) - 5, down = x => 142 * Math.sqrt(1 - (x / 112) ** 2) - 9;
    const Y = [88, 53, 18, -17, -52, -87], X = [-70, -35, 0, 35, 70]; // neighbouring strings share a half circle at each end
    add(-78, mid + 78); add(-58, mid + 87); add(-30, mid + 88);
    Y.slice(1).forEach((y, i) => { const s = i % 2 ? -1 : 1, w = Math.min(across(y), across(Y[i])) - 17.5; arc(s * w, mid + y + 17.5, 17.5, 90, 90 - s * 180, 4); });
    arc(X[0] + 24, mid - 63, 24, -90, -180, 3);
    X.slice(1).forEach((x, i) => { const s = i % 2 ? -1 : 1, h = Math.min(down(x), down(X[i])) - 17.5; arc(x - 17.5, mid + s * h, 17.5, 180, 180 - s * 180, 4); });
    add(70, mid + 62); add(54, mid + 108); add(22, mid + 145); add(4, mid + 178); add(0, mid + 215);
    add(0, -190); add(-3, -166); arc(0, -140, 13, 200, 180, 1); arc(0, -13, 13, 180, 0, 4); arc(0, -140, 13, 0, -90, 3);
    [[-7, -140], [7, -118], [-7, -96], [7, -74], [-7, -52], [6, -30]].forEach(p => add(...p)); add(0, 0);
    return o;
  })();


  /* ------------------------------------------------------------ Thread */
  // The badminton shuttlecock in About, as one line inside a 447 by 594 box: two strings, five feathers, then the cork.
  const SHUTTLE = { from: [33, 239.6], to: [50.4, 552.9],
    d: 'C70.4 283.3 232.9 355.6 281.3 350.1C296.7 348.9 308.6 328.5 294.1 327.4C244 330.8 81.4 258.4 48.1 217.9C38.2 206.7 40.4 232.1 40.4 245.6L44 420.3C44.1 427.7 51.4 431 51.4 423.6L51 71.1C50.9 16.7 125.2 27.4 117.2 81.1L65.4 429.8C64.4 437.2 69.2 439.3 70.4 432L127.5 77.2C136.1 23.5 215.4 45.8 198.2 97.3L84.4 438.3C82.1 445.3 86.9 447.5 89.4 440.5L208.3 98.6C226.2 47.3 304 81.9 277.8 129.5L103.4 446.7C99.8 453.2 104.7 455.4 108.3 448.9L285.6 136.2C312.4 88.9 382 133 347.9 175.3L122.3 455.1C117.7 460.9 122.6 463.1 127.3 457.4L351.8 185.6C386.4 143.7 444 191.7 403.6 228L141.3 463.6C132 473 126.2 479.9 114.9 474.8L49.5 445.7C38.2 440.7 30.1 446.6 25.1 457.8C3 507.5 11.5 549.1 43.1 563.2C74.7 577.3 111.3 555.7 129.4 515.1C134 505 131.5 498.4 122.4 494.4L50.2 462.2C42.3 458.7 36.9 461.7 33.4 469.6C16.3 508 23.3 540.9 50.4 552.9' };
  /* The line through the headline. Each point is [across, down, line of type], in hundredths of the type size, measured from the
     top left of the first letter. "over" legs pass in front of the letters, the others behind. Legs meet where there's no letter,
     or right on a letter's edge, so the line never starts or stops halfway across a stroke. If the headline changes, redraw this. */
  const HERO = [
    { p: [[24, -17, 0], [62, -13, 0], [112, -3, 0], [160, 6, 0], [204, 13.5, 0], [220, 18, 0], [230, 25, 0], [232, 33, 0]] }, // out from behind the L
    { over: 1, p: [[232, 33, 0], [226, 41, 0], [210, 47.2, 0], [188.6, 53, 0]] }, // back round it, into the gap before the I
    { p: [[188.6, 53, 0], [148, 64.5, .2], [104, 79, .8], [60.3, 93.2, 1]] },
    { over: 1, p: [[60.3, 93.2, 1], [46, 97.8, 1], [30, 102.8, 1]] }, // over the bowl of the P and in through its hole
    { p: [[30, 102.8, 1], [10, 109.5, 1], [-3, 119, 1], [-7, 131, 1], [-2, 143, 1], [13, 150, 1.2], [34, 151.8, 1.3], [80, 152, 1.4], [260, 152, 1.6], [430, 152, 2], [480, 152, 2], [508, 154, 2], [530, 161, 2], [540, 179, 2]] },
    { over: 1, p: [[540, 179, 2], [536, 196, 2], [522, 209, 2], [502, 214.5, 2], [480, 210, 2], [460, 196, 2], [447.5, 180, 2], [445.5, 170, 2]] }, // out from the K, across, round the N
    { p: [[445.5, 170, 2], [451, 162.5, 2], [463, 160.5, 2], [476, 164, 2], [487, 175, 2], [491, 192, 2], [489, 210, 2], [488.5, 224, 2], [491.5, 233, 2], [488, 241, 2], [483, 248, 2], [483.5, 256, 2], [481, 263, 2], [479.5, 271, 2]] }
  ];
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (name, at = {}, parent) => { const e = document.createElementNS(NS, name); for (const k in at) e.setAttribute(k, at[k]); parent?.append(e); return e; };
  let back, front, dot, marks = [], runs = [], rows = [], knot, hero = null;

  // One flowing curve through every point: slope and bend both carry on across each point. Returns the four bezier points for each gap.
  // A and B are optional directions to leave the first point and to reach the last one.
  const beziers = (P, A, B) => {
    const n = P.length, t = [0]; for (let i = 1; i < n; i++) t.push(t[i - 1] + (Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1) ** .75);
    const speed = i => ((t[i + 1] - t[i]) || 1) ** (1 / 3); // distance over t, for one gap
    const slopes = [0, 1].map(k => { // cubic spline, solved for the slope at each point
      const y = P.map(p => p[k]), a = [], b = [], c = [], d = [], h = i => t[i + 1] - t[i], g = i => (y[i + 1] - y[i]) / h(i);
      for (let i = 0; i < n; i++) { const L = i ? 1 / h(i - 1) : 0, R = i < n - 1 ? 1 / h(i) : 0; a[i] = L; c[i] = R; b[i] = 2 * (L + R); d[i] = 3 * ((i ? g(i - 1) * L : 0) + (i < n - 1 ? g(i) * R : 0)); }
      if (A) { b[0] = 1; c[0] = 0; d[0] = A[k] * speed(0); }
      if (B) { a[n - 1] = 0; b[n - 1] = 1; d[n - 1] = B[k] * speed(n - 2); }
      for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; }
      const m = []; m[n - 1] = d[n - 1] / b[n - 1]; for (let i = n - 2; i >= 0; i--) m[i] = (d[i] - c[i] * m[i + 1]) / b[i];
      return m;
    });
    return P.slice(1).map((q, i) => { const h = (t[i + 1] - t[i]) / 3, p = P[i], [x, y] = slopes; return [p, [p[0] + x[i] * h, p[1] + y[i] * h], [q[0] - x[i + 1] * h, q[1] - y[i + 1] * h], q]; });
  };
  // The headline's second word changes. For each one: how far to move it so its first letter lines up on the left, and where the thread
  // comes in front of that letter and goes behind it again. The curve itself never changes.
  const WORDS = { agents: [.066, 62, 8], chatbots: [.036, 67, 30], systems: [.03, 60.5, 36], tools: [.048, 52, 14] };
  const weave = { products: HERO };
  for (const [w, [, a, z]] of Object.entries(WORDS)) {
    const all = HERO.flatMap((l, i) => i ? l.p.slice(1) : l.p), curve = beziers(all).filter(([p, , , q]) => p[1] > 60 && p[1] < 125 && p[0] > q[0]);
    const cut = x => { for (const [p, b, c, q] of curve) if (x <= p[0] && x >= q[0]) { let lo = 0, hi = 1, o; for (let i = 0; i < 24; i++) { const t = (lo + hi) / 2, v = 1 - t; o = [0, 1].map(k => v * v * v * p[k] + 3 * v * v * t * b[k] + 3 * v * t * t * c[k] + t * t * t * q[k]); if (o[0] > x) lo = t; else hi = t; } return [...o, 1]; } };
    const A = cut(a), Z = cut(z), path = [...HERO[2].p, ...HERO[3].p.slice(1), ...HERO[4].p.slice(1)], end = path.findIndex(p => p[0] < 0), clear = p => Math.abs(p[0] - a) > 7 && Math.abs(p[0] - z) > 7;
    const down = path.slice(0, end), rest = path.slice(end), last = HERO[2].p[0];
    weave[w] = [HERO[0], HERO[1], { p: [last, ...down.slice(1).filter(p => p[0] > a && clear(p)), A] }, { over: 1, p: [A, ...down.filter(p => p[0] < a && p[0] > z && clear(p)), Z] }, { p: [Z, ...down.filter(p => p[0] < z && clear(p)), ...rest] }, ...HERO.slice(5)];
  }
  let word = 'products';

  /* ------------------------------------------------------------- Intro */
  const ready = () => { root.classList.remove('intro'); $('.hero')?.classList.add('is-in'); dispatchEvent(new Event('opened')); };
  if (root.classList.contains('intro')) {
    // The opening: a circle grows in the middle, it holds an "A", the rest of "Alok Kumar." is decrypted out of spinning symbols, then the circle shrinks into the dot where the thread begins.
    const disc = $('.intro-disc'), name = $('.intro-name'), keys = $$('i', name), span = (t, a, b) => clamp((t - a) / (b - a));
    const glide = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, land = p => 1 - (1 - p) ** 4;
    const play = () => {
      let D, em, one, all, small, W, H;
      // one slot for each letter: when it locks (the A is there from the start), and the symbols it spins through. Thin letters get thin symbols, so nothing overlaps.
      const locks = [0, 2150, 2330, 2270, 2500, 2440, 2660, 2600, 2830, 3000], pen = document.createElement('canvas').getContext('2d'); pen.font = '760 100px Archivo';
      const slots = keys.map((e, i) => { const own = e.textContent, b = document.createElement('b'); e.append(b); return { e, b, i, lock: locks[i], set: [...('lr.'.includes(own) ? '!/1:|;' : '#7%X0&K/')] }; });
      const measure = () => { // sizes with nothing moved yet
        W = innerWidth; H = innerHeight; D = Math.min(500, W * .8, H * .72); disc.style.width = disc.style.height = D + 'px'; disc.style.margin = `${-D / 2}px 0 0 ${-D / 2}px`;
        name.style.transform = 'none'; name.style.fontSize = '100px'; const z = disc.style.transform; disc.style.transform = 'none';
        const o = name.getBoundingClientRect().left, R = slots.map(s => s.e.getBoundingClientRect()), big = D * .31 / R[0].width; // the A starts large, and the name is only ever scaled down from there
        slots.forEach((s, i) => { s.fit = s.set.map(c => Math.min(1, (R[i].width + 1) / pen.measureText(c).width)); s.edge = (R[i].right - o) * big; });
        disc.style.transform = z; name.style.fontSize = 100 * big + 'px'; em = 100 * big; one = slots[0].edge; all = slots.at(-1).edge; small = D * .77 / all;
      };
      measure();
      let t = 0, last, rate = 1, shown = false; const hurry = () => { rate = 3.5; }, acts = ['pointerdown', 'keydown', 'wheel', 'touchmove']; acts.forEach(n => addEventListener(n, hurry, { passive: true })); // any click, key or scroll speeds it up
      const frame = now => {
        t += Math.min(now - (last ?? now), 40) * rate; last = now; if (innerWidth !== W || innerHeight !== H) measure();
        const grow = land(span(t, 150, 1050)), inn = land(span(t, 500, 1200)), q = glide(span(t, 1620, 2420)), out = span(t, 3900, 4950), go = glide(out);
        const right = one + (all - one) * q, size = small ** q;
        for (const { e, b, i, lock, set, fit, edge } of slots) {
          const open = edge <= right + .02 * em, n = (Math.floor(t / 50) + i * 3) % set.length, p = land(span(t, lock, lock + 420)), v = c => Math.round(c + (5 - c) * p); // a letter shows once there is room for it
          e.style.opacity = +open; b.style.opacity = +(t < lock); if (t < lock) { b.textContent = set[n]; b.style.transform = `translateX(-50%) scaleX(${fit[n]})`; }
          e.style.color = t < lock ? 'transparent' : `rgb(${v(255)} ${v(250)} ${v(240)})`; e.style.textShadow = t < lock || p === 1 ? 'none' : `0 0 .3em rgb(255 250 240/${(.8 * (1 - p)).toFixed(2)})`; // it locks with a white flash
        }
        name.style.transform = `scale(${size}) translate(${-right / 2}px,${-.491 * em + (1 - inn) * .12 * em}px)`; name.style.opacity = inn * (1 - span(out, .08, .42));
        let x = 0, y = 0, r = grow;
        if (out) { const b = $('.thread > .dot')?.getBoundingClientRect(), px = b ? b.width : 10; if (b) { x = (b.left + b.width / 2 - W / 2) * go; y = (b.top + b.height / 2 - H / 2) * go; } r = 1 + (px / D - 1) * glide(span(out, 0, .94)); }
        disc.style.transform = `translate(${x}px,${y}px) scale(${r})`;
        if (!shown && out > .9) { shown = true; $('.intro-cover').style.background = 'none'; $('.hero')?.classList.add('is-in'); } // the headline starts as the circle touches down; any earlier and its blur slows the flight
        if (out < 1) requestAnimationFrame(frame); else { acts.forEach(n => removeEventListener(n, hurry)); ready(); }
      };
      requestAnimationFrame(frame);
    };
    Promise.race([document.fonts.load('760 100px Archivo', 'AK'), new Promise(r => setTimeout(r, 1500))]).then(play, play);
  } else ready();

  /* -------------------------------------------------------- The thread's curves */
  const flow = (P, A, B) => beziers(P, A, B).map(([, c, d, q]) => `C${f(c[0])} ${f(c[1])} ${f(d[0])} ${f(d[1])} ${f(q[0])} ${f(q[1])}`);
  const unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  // The same curve with its tight turns eased out, the way a real thread would settle. "ease" is how far along the line each bend is spread.
  // "cuts" are places in P where the result should be split. Returns one { d, start, stop } for each part.
  const relax = (P, A, B, ease, cuts = []) => {
    const D = [P[0]], mark = [0]; // small, even steps along the curve, and where each point of P landed
    let run = 0, last = P[0]; const gap = 8;
    beziers(P, A, B).forEach(([a, b, c, d]) => {
      const steps = 40; for (let i = 1; i <= steps; i++) {
        const t = i / steps, v = 1 - t, q = [0, 1].map(k => v * v * v * a[k] + 3 * v * v * t * b[k] + 3 * v * t * t * c[k] + t * t * t * d[k]);
        let l = Math.hypot(q[0] - last[0], q[1] - last[1]);
        while (run + l >= gap) { const w = (gap - run) / l; last = [last[0] + (q[0] - last[0]) * w, last[1] + (q[1] - last[1]) * w]; D.push(last); l -= gap - run; run = 0; }
        run += l; last = q;
      }
      mark.push(D.length - 1);
    });
    D[D.length - 1] = P.at(-1);
    const n = D.length, w = ease / gap, m = Math.ceil(w * 3), K = Array.from({ length: m + 1 }, (_, i) => Math.exp(-i * i / (2 * w * w))), all = K.reduce((x, y) => x + y) * 2 - 1;
    const at = i => i < 0 ? [D[0][0] + A[0] * i * gap, D[0][1] + A[1] * i * gap] : i >= n ? [D[n - 1][0] + B[0] * (i - n + 1) * gap, D[n - 1][1] + B[1] * (i - n + 1) * gap] : D[i];
    const S = D.map((_, i) => { let x = 0, y = 0; for (let j = -m; j <= m; j++) { const q = at(i + j), k = K[Math.abs(j)]; x += q[0] * k; y += q[1] * k; } return [x / all, y / all]; });
    // both ends stay exactly where they were
    const far = Math.min(m * 2, n >> 1), fade = i => i < far ? (1 + Math.cos(Math.PI * i / far)) / 2 : 0, a = [D[0][0] - S[0][0], D[0][1] - S[0][1]], z = [D[n - 1][0] - S[n - 1][0], D[n - 1][1] - S[n - 1][1]];
    const E = S.map((q, i) => [q[0] + a[0] * fade(i) + z[0] * fade(n - 1 - i), q[1] + a[1] * fade(i) + z[1] * fade(n - 1 - i)]);
    const stops = [0, ...cuts.map(c => mark[c]), n - 1], Q = [E[0]], ends = [];
    for (let i = 1; i < stops.length; i++) { const from = stops[i - 1], len = stops[i] - from, parts = Math.max(1, Math.round(len * gap / Math.max(48, ease * 1.1))); for (let k = 1; k <= parts; k++) Q.push(E[Math.round(from + len * k / parts)]); ends.push(Q.length - 1); }
    const C = flow(Q, A, B); let p = 0;
    return ends.map(e => { const o = { d: C.slice(p, e).join(''), start: Q[p], stop: Q[e] }; p = e; return o; });
  };

  // box(selector, w, h): turns design coordinates inside that element into page coordinates.
  const place = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top + scrollY, w: r.width, h: r.height }; };
  const box = (sel, w, h) => { const e = $(sel); if (!e) return null; const r = place(e), k = h ? r.h / h : 0; return (x, y) => [r.l + x * r.w / w, r.t + y * (k || r.w / w)]; };
  const map = (b, a) => pairs(a).map(p => b(p[0], p[1]));

  // Each run: { d, from, to, front }. "from" and "to" are the page heights at which it starts and finishes drawing.
  function plot() {
    const phone = small.matches, W = main.clientWidth, u = phone ? Math.min(W, 560) / 390 : W / 1440;
    const list = []; let end = null, y = 0;
    const add = (d, start, stop, to, o = {}) => { list.push({ d: M(start) + d, from: o.from ?? y, to: Math.max(to ?? stop[1], y + 1), ...o }); if (!o.side) { y = Math.max(to ?? stop[1], y + 1); end = stop; } };
    // phone scenes are centred and at most 560px wide
    const scene = sel => { const e = $(sel); if (!e) return null; const r = place(e); return phone ? (x, v) => [W / 2 + (x - 195) * u, r.t + v * u] : (x, v) => [x * u, r.t + v * u]; };

    /* Headline: in and out of the letters */
    let b;
    hero = null;
    const title = $('.hero__title');
    if (title) {
      const r = place(title), H = place($('.hero')), em = parseFloat(getComputedStyle(title).fontSize) / 100, bottom = H.t + H.h;
      const into = [(box('.why__draw', 312, 630)?.(156, 0) || [r.l + 477 * em])[0], bottom + 24]; // just inside the next section, then straight down into the bulb
      // dx: how far each of the three lines of type has drifted. Every point moves with the line of type it belongs to.
      const shape = dx => {
        const at = ([x, v, n]) => { const k = Math.min(1, Math.floor(n)); return [r.l + x * em + dx[k] + (dx[k + 1] - dx[k]) * (n - k), r.t + (v + 3.8) * em]; };
        const legs = weave[word].map(l => l.p.map(at)), loose = legs.at(-1), [px, py] = loose[HANG];
        // Below the letters the thread hangs free: each point follows the swinging string and keeps its own little kink
        if (string.held < 1) for (let k = HANG + 1, long = loose.at(-1)[1] - py; k < loose.length; k++) {
          const [x, y] = loose[k], [cx, cy, nx, ny] = string.at((y - py) / long), kink = x - px, free = 1 - string.held;
          loose[k] = [x + (px + cx * long + nx * kink - x) * free, y + (py + cy * long + ny * kink - y) * free];
        }
        const tip = loose.at(-1), room = bottom - tip[1];
        legs.push(phone ? [tip, [W * .93, tip[1] + room * .2], [W * .965, tip[1] + room * .42], [W * .965, bottom]] : [tip, into]);
        const all = [...legs[0], ...legs.slice(1).flatMap(p => p.slice(1))], [y, z] = all.slice(-2), pieces = flow(all, null, [0, 1.9 * (z[1] - y[1]) / Math.hypot(z[0] - y[0], z[1] - y[1])]); let from = 0; // comes in heading straight down
        return legs.map(p => ({ p, c: pieces.slice(from, from += p.length - 1).join('') }));
      };
      const legs = shape([0, 0, 0]), size = p => p.reduce((n, q, i) => i ? n + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
      // The page opens with the line drawn as far as the squiggle. The last leg follows the scroll.
      const open = Math.min(innerHeight * .7, H.h * .9) - .6, all = legs.slice(0, -1).reduce((n, l) => n + size(l.p), 0);
      dot = legs[0].p[0]; let done = 0;
      legs.forEach((l, i) => { done += size(l.p); add(l.c, l.p[0], l.p.at(-1), i === legs.length - 1 ? l.p.at(-1)[1] : open * done / all, { front: !!HERO[i]?.over, pin: i < legs.length - 1, cased: i === 3 }); });
      hero = { shape, count: legs.length, was: '0,0,0', dx: [0, 0, 0], long: (HERO.at(-1).p.at(-1)[1] - HERO.at(-1).p[HANG][1]) * em };
    }

    /* Statement: a light bulb in one line. Numbers are inside .why__draw, which is 312 by 630. */
    b = box('.why__draw', 312, 630);
    if (b) {
      const at = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, v) => b(+x, +v).map(f).join(' ')), top = b(156, 0), out = b(116, 630);
      if (end && !phone) add(`L${f(top[0])} ${f(top[1])}`, end, top, top[1]);
      if (end && phone) { // on a phone the line comes down the right margin and turns in under the heading
        const X = end[0], V = v => f(b(0, v)[1]);
        add(`L${f(X)} ${V(-112)}C${f(X)} ${V(-62)} ${at('300 -50 220 -50C170 -50 156 -40 156 -14L156 0')}`, end, top, top[1]);
      }
      add(at('C156 100 168 190 168 286C168 304 176 314 185 314C194 314 202 304 202 286C202 222 312 200 312 128C312 57 242 0 156 0C70 0 0 57 0 128C0 200 110 222 110 286'
        + 'L110 371C110 385 124 393 144 393L236 393C251 393 263 404 263 418C263 432 251 443 236 443L107 443C92 443 80 454 80 467.5C80 481 92 492 107 492'
        + 'L236 492C251 492 263 503 263 517C263 531 251 542 236 542L160 542C128 542 116 575 116 630'), top, out, out[1]);
    }

    /* Capabilities: round the heading, then split in two and join again */
    // Dots on the ring, and the words that wait for them. Heights come from --y in the styles.
    const step = (b, first, across, mid) => {
      $$('.caps__side h3').forEach(e => rows.push({ e, y: first }));
      $$('.caps__side li').forEach(e => {
        const v = +getComputedStyle(e).getPropertyValue('--y'), at = b(mid + across(v) * (e.closest('.caps__side--a') ? -1 : 1), v);
        rows.push({ e, y: at[1] }); marks.push({ at, ring: 1 });
      });
    };
    b = scene('.caps');
    if (b && !phone) {
      const P = [end, [end[0], b(0, 30)[1]], b(1416, 30), b(1416, 406), b(45, 406), b(45, 468), b(720, 468), b(720, 554)];
      add(bend(P, 31 * u), P[0], P.at(-1), P.at(-1)[1]);
      const O = b(720, 554), Z = b(720, 1346), arc = way => `A${f(368 * u)} ${f(396 * u)} 0 0 ${way} ${f(Z[0])} ${f(Z[1])}`;
      add(arc(0), O, Z, Z[1], { side: true }); add(arc(1), O, Z, Z[1], { ring: true });
      marks.push({ at: O, k: 4 }, { at: Z, k: 4 }); step(b, O[1], v => 368 * Math.sqrt(1 - ((v - 950) / 396) ** 2), 720);
    } else if (b) {
      const P = [end, [end[0], b(0, 24)[1]], [W - 14 * u, b(0, 24)[1]], [W - 14 * u, b(0, 226)[1]], b(195, 226), b(195, 318)];
      add(bend(P, 18 * u), P[0], P.at(-1), P.at(-1)[1]);
      const O = b(195, 318), Z = b(195, 1120), half = s => [O, b(195 + s * 52, 366), b(195 + s * 52, 1070), Z];
      add(bend(half(-1), 24 * u), O, Z, Z[1], { side: true }); add(bend(half(1), 24 * u), O, Z, Z[1], { ring: true });
      marks.push({ at: O, k: 4 }, { at: Z, k: 4 }); step(b, O[1], () => 52, 195);
    }

    /* Projects. Numbers are inside each scene: 1440 wide on a desktop, 390 wide on a phone. */
    const scenes = phone ? {
      '#soultied': [235, 60, 330, 190, 300, 300, 200, 380, 250, 440, 340, 560, 210, 660, 60, 700, 130, 800, 330, 870, 376, 960, 372, 1070, 290, 1140, 250, 1250],
      '#swarm': [330, 120, 350, 260, 210, 330, 90, 400, 60, 520, 220, 600, 340, 800, 200, 900, 110, 1020, 220, 1130, 240, 1240],
      '#life-inbox': [330, 110, 350, 220, 250, 290, 180, 400, 220, 480, 360, 560, 340, 640, 200, 760, 60, 900, 110, 1010, 290, 960, 300, 1110, 200, 1190, 210, 1280],
      '#melo': [320, 130, 330, 240, 200, 260, 250, 400, 350, 520, 170, 620, 150, 720, 300, 800, 262, 930, 285, 1040, 330, 1150, 280, 1265]
    } : {
      '#soultied': [700, 60, 470, 110, 330, 300, 480, 400, 650, 270, 820, 240, 1010, 250, 1180, 330, 1330, 400, 1250, 520, 820, 570, 420, 640, 380, 780, 540, 890, 700, 825, 880, 815, 975, 890, 900, 985, 720, 1025],
      '#swarm': [650, 70, 980, 150, 1290, 260, 1330, 400, 1230, 520, 1150, 640, 1170, 800, 1010, 900, 720, 830, 360, 830, 110, 740, 60, 560, 200, 470, 480, 340, 700, 560, 730, 880, 740, 1025],
      '#life-inbox': [660, 80, 420, 130, 190, 220, 330, 340, 560, 290, 760, 210, 960, 290, 1260, 330, 1330, 450, 1050, 560, 660, 530, 180, 620, 180, 800, 430, 880, 700, 740, 960, 640, 1150, 770, 1170, 930, 900, 970, 700, 1025],
      '#melo': [500, 80, 200, 140, 210, 250, 440, 290, 700, 250, 1000, 260, 1290, 310, 1340, 470, 1100, 600, 800, 520, 420, 560, 140, 650, 52, 800, 170, 930, 480, 950, 760, 850, 900, 920, 960, 1025]
    };
    const todo = Object.keys(scenes).filter(id => $(id)).map(id => ({ P: map(scene(id), scenes[id]), r: place($(id)) }));
    // From the ring to the shuttlecock it's all one curve, cut into a part for each section.
    b = box('.about__draw', 447, 594);
    if (b && end) {
      const s = b(...SHUTTLE.from), e = b(...SHUTTLE.to), top = place($('.about')).t, d = SHUTTLE.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, v) => b(+x, +v).map(f).join(' ')), nums = d.match(/-?[\d.]+/g).map(Number);
      const lead = phone ? [[W * .955, top + 110 * u], [W * .955, top + 300 * u], [W * .955, b(0, -230)[1]], [W * .9, b(0, -110)[1]], b(230, -52), b(-4, 95), s] : [b(-10, -90), b(-42, 100), s];
      const P = [end, ...todo.flatMap(o => o.P), ...lead], cuts = []; let c = 0; todo.forEach(o => { c += o.P.length; cuts.push(c); });
      relax(P, [0, 1], unit(s, nums), (phone ? 30 : 62) * u, cuts).forEach((o, i) => add(o.d, o.start, o.stop, todo[i] ? todo[i].r.t + todo[i].r.h : s[1] - (s[1] - b(0, 0)[1]) * .4));
      add(d, s, e, b(0, 640)[1], phone ? {} : { hold: [[.72, top + innerHeight * .68], [1, top + innerHeight * .89]] }); end.out = unit(nums.slice(-4, -2), e); // out: the way it's heading when it leaves the cork
    }

    /* Contact: the racket. It turns round the end of its handle, so "swing" works out every point from an angle. */
    if ($('.contact__knot')) {
      const r = place($('.contact__knot')), top = place($('.contact')).t, k = Math.min(r.w / 560, r.h / 700), at = [r.l + r.w / 2 + 50 * k, r.t + r.h / 2 + 300 * k];
      const swing = ({ t, dx, dy }) => {
        const a = (-24 + 38 * t) * Math.PI / 180, turn = (p, a) => [at[0] + k * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), at[1] + k * (p[0] * Math.sin(a) + p[1] * Math.cos(a))];
        const R = RACKET.map(p => { const q = turn(p, a); return [q[0] + dx, q[1] + dy]; }), rest = turn(RACKET[0], -24 * Math.PI / 180);
        const slack = [rest[0] + (R[0][0] - rest[0]) * .55 + 52 * k, rest[1] + (R[0][1] - rest[1]) * .55 - 19 * k];
        return [[rest[0] + 118 * k, rest[1] - 74 * k], slack, ...R]; // the first point holds still, the second gives a little
      };
      const K = swing({ t: 0, dx: 0, dy: 0 });
      const into = unit(K[0], K[1]), lead = [K[0][0] - into[0] * 160 * k, K[0][1] - into[1] * 160 * k]; // lead sets the slope at the join, and stays put when the racket moves
      const P = phone ? [[end[0] + 70 * u, top + 20 * u], [W * .9, top + 100 * u], [W * .945, top + 210 * u], [W * .93, K[0][1] - 90 * u], [W * .72, K[0][1] - 30 * u], K[0]] : [[K[0][0] + 74 * u, K[0][1] - 240 * u], K[0]];
      relax([end, ...P], end.out || [0, 1], into, (phone ? 24 : 44) * u).forEach(o => add(o.d, o.start, o.stop, K[0][1] - Math.min(innerHeight * .2, 150 * u)));
      add(curve(K, lead), K[0], K.at(-1), Math.max(K.at(-1)[1], root.scrollHeight - 40), { knot: true });
      knot = { K, swing, lead };
    }
    return list;
  }

  // Project pages: one straight line down the right edge, as long as you've read
  const rail = () => { const x = main.clientWidth - (small.matches ? 9 : 22), y = 112, h = main.offsetHeight - 40; dot = [x, y]; return [{ d: `M${x} ${y}L${x} ${h}`, from: y, to: h }]; };

  // How much of the line is drawn at each scroll position. X holds positions down the page, Y holds lengths of line.
  // It looks for the steadiest speed that still keeps the moving end inside the window.
  const pace = parts => {
    const X = [parts[0].from], Y = [0], low = [0], high = [0], held = [true], vh = innerHeight, end = parts.at(-1).to, all = parts.reduce((n, p) => n + p.len, 0);
    parts.forEach((p, k) => {
      p.start = Y.at(-1); p.size = p.len; const n = Math.max(1, Math.round(p.len / 140));
      for (let i = 1; i <= n; i++) {
        const y = p.e.getPointAtLength(p.len * i / n).y, last = i === n && (p.pin || k === parts.length - 1);
        const stop = p.hold?.find(q => i === Math.round(n * q[0])); // hold: how much of the part is drawn by which point of the page
        Y.push(p.start + p.len * i / n); low.push(y - vh * .2); high.push(y + vh * (p.ring ? .16 : .5)); // the ring stays near the middle, where its words appear
        held.push(last || !!stop); X.push(last ? p.to : stop ? stop[1] : NaN);
      }
    });
    const n = X.length; let a = 0; for (let i = 1; i < n; i++) if (held[i]) { for (let k = a + 1; k < i; k++) X[k] = X[a] + (X[i] - X[a]) * (Y[k] - Y[a]) / (Y[i] - Y[a]); a = i; }
    const settle = (i, tight) => { const l = Y[i] - Y[i - 1], g = Y[i + 1] - Y[i], v = (X[i - 1] * g + X[i + 1] * l) / (l + g); X[i] = tight ? Math.max(low[i], Math.min(high[i], v)) : v; };
    for (let t = 0; t < 1500; t++) for (let i = 1; i < n - 1; i++) if (!held[i]) settle(i, true);
    for (let t = 0; t < 6; t++) for (let i = 1; i < n - 1; i++) if (!held[i]) settle(i);
    const least = i => Math.min(.12, .6 * (end - X[0]) / all) * (Y[i] - Y[i - 1]); // never faster than about eight times the scroll
    for (let i = 1; i < n - 1; i++) if (!held[i]) X[i] = Math.max(X[i], X[i - 1] + least(i)); for (let i = n - 2; i > 0; i--) if (!held[i]) X[i] = Math.min(X[i], X[i + 1] - least(i + 1));
    const h = X.slice(1).map((x, i) => Math.max(.01, x - X[i])), g = h.map((x, i) => (Y[i + 1] - Y[i]) / x);
    const m = X.map((_, i) => { if (!i) return g[0]; if (i === n - 1) return g[n - 2]; const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; return (a + b) / (a / g[i - 1] + b / g[i]); });
    return T => { const i = T >= X[n - 1] ? n - 2 : Math.max(0, X.findIndex(x => x > T) - 1), t = clamp((T - X[i]) / h[i]), a = t * t, b = a * t;
      return (2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + t) * h[i] * m[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h[i] * m[i + 1]; };
  };

  let head, head2, T = 0, total = 0, now;
  function build() {
    back?.remove(); front?.remove(); marks = []; rows = []; dot = null; knot = null;
    back = svg('svg', { class: 'thread', 'aria-hidden': 'true', width: 1, height: 1 }); front = svg('svg', { class: 'thread thread--front', 'aria-hidden': 'true', width: 1, height: 1 });
    runs = (home ? plot() : rail()).map(r => { const under = r.cased ? svg('path', { d: r.d, class: 'case' }, front) : null; // a dark edge, so the thread shows where it crosses the orange word
      const e = svg('path', { d: r.d }, r.front ? front : back); const len = e.getTotalLength(); for (const x of [e, under]) if (x) x.style.strokeDasharray = `${len} ${len + 4}`;
      return { ...r, e, under, len, p: -1 };
    });
    const line = runs.filter(r => !r.side), ring = runs.find(r => r.ring); now = pace(line);
    // The dots and words round the ring wait for the line itself, so note how far round each one is
    const way = ring && Array.from({ length: 201 }, (_, i) => ring.e.getPointAtLength(ring.len * i / 200).y); // measured once: asking the browser is slow
    const round = y => { if (y <= way[0] + 1) return .001; let i = 1; while (i < 200 && way[i] < y - .5) i++; return i / 200; };
    for (const m of [...marks, ...rows]) m.f = round(m.at ? m.at[1] : m.y);
    if (dot) dot = { e: svg('circle', { class: 'dot', cx: dot[0], cy: dot[1], r: 5 }, back), x: dot[0] };
    marks = marks.map(m => { const g = svg('g', { class: 'mark', transform: `translate(${f(m.at[0])} ${f(m.at[1])})` }, back); if (m.ring) svg('circle', { class: 'ring', r: 7, style: 'stroke-width:1.4' }, g); svg('circle', { class: 'dot', r: m.ring ? 2.6 : m.k }, g); return { f: m.f, g }; });
    const tip = () => { const g = svg('g', {}, front); svg('circle', { class: 'ring', r: 11 }, g); svg('circle', { class: 'dot', r: 4.5 }, g); return g; };
    head = tip(); head2 = tip();
    main.append(back, front);
    const last = runs.find(r => r.knot); if (last) { last.e.removeAttribute('stroke-dasharray'); setGrip(knot.K.at(-1)); }
    total = root.scrollHeight;
    T = calm.matches ? 1e9 : Math.min(T, goal()); paint();
  }
  // How far down the page the line should have reached
  const goal = () => {
    const vh = innerHeight, max = Math.max(1, total - vh), s = scrollY;
    return s + vh * (.7 + .34 * clamp((s - (max - vh * 1.3)) / (vh * 1.28)));
  };
  const spot = (g, p) => g.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`);
  function paint() {
    let tip = null, twin = null; const drawn = now(T), ring = runs.find(r => r.ring), part = r => clamp((drawn - r.start) / r.size), about = ring ? part(ring) : 0;
    for (const r of runs) {
      let p = r.side ? about : part(r); if (p > .9995) p = 1;
      if (p !== r.p) { r.p = p; for (const x of [r.e, r.under]) if (x) { x.style.strokeDashoffset = r.len * (1 - p); x.style.visibility = p ? 'visible' : 'hidden'; } }
      if (p > 0 && p < 1) r.side ? twin = r : tip = r;
    }
    const show = (g, r) => { g.style.display = r ? '' : 'none'; if (r) spot(g, r.e.getPointAtLength(r.len * r.p)); };
    show(head, tip); show(head2, twin);
    for (const m of marks) m.g.classList.toggle('is-on', about >= m.f);
    for (const m of rows) m.e.classList.toggle('is-on', about >= m.f);
    const k = runs.find(r => r.knot); if (k) $('.contact__knot').style.visibility = k.p === 1 ? '' : 'hidden';
  }

  /* ------------------------------------------- Things that follow the scroll */
  const drift = $$('[data-drift]'), objs = $$('.obj'), lines = $$('.why__title,.caps__title,.about__title,.contact__title,.rise');
  const swaps = $$('[data-swap]');
  // Draw the headline's thread again, from one leg onwards
  const redraw = first => { hero.shape(hero.dx).forEach((l, i) => { if (i < first) return; const r = runs[i]; const d = M(l.p[0]) + l.c; r.e.setAttribute('d', d); r.len = r.e.getTotalLength(); r.under?.setAttribute('d', d); for (const x of [r.e, r.under]) if (x) x.style.strokeDasharray = `${r.len} ${r.len + 4}`; r.p = -1; }); paint(); };
  // The headline's changing word: each one slides up and pushes the last one out, then waits
  const turn = () => {
    const box = $('.words'); if (!box) return; const all = [box.firstElementChild]; let i = 0, over = false, wait;
    for (const w of box.dataset.words.split(' ')) { const e = document.createElement('span'); e.textContent = w; e.setAttribute('aria-hidden', 'true'); e.style.marginLeft = WORDS[w][0] + 'em'; box.append(e); all.push(e); }
    box.closest('.line').addEventListener('pointerenter', () => { over = true; }); box.closest('.line').addEventListener('pointerleave', () => { over = false; }); // rest the pointer on it to hold a word
    const next = () => {
      wait = setTimeout(next, 2500); if (over || calm.matches || document.hidden || !hero || opening || scrollY > innerHeight * .55) return;
      const was = all[i], now = all[i = (i + 1) % all.length], how = { duration: 720, easing: 'cubic-bezier(.8,0,.2,1)' };
      now.style.opacity = 1; now.animate([{ transform: 'translateY(112%)' }, { transform: 'none' }], how);
      was.animate([{ transform: 'none' }, { transform: 'translateY(-112%)' }], how).onfinish = () => { was.style.opacity = 0; }; // hidden by opacity, so a screen reader always gets the whole sentence
      setTimeout(() => { word = i ? now.textContent : 'products'; if (hero) redraw(0); }, 360); // halfway, the thread moves to the new letter
    };
    const begin = () => { wait ??= setTimeout(next, 3600); }; if (root.matches('.intro')) addEventListener('opened', begin, { once: true }); else begin();
    calm.addEventListener('change', () => { if (!calm.matches) return; all.forEach((e, k) => { e.getAnimations().forEach(a => a.cancel()); e.style.opacity = k ? 0 : 1; }); i = 0; word = 'products'; if (hero) redraw(0); });
  };
  function follow() {
    const vh = innerHeight, vw = innerWidth;
    const shift = []; // read every position first, then move things, so the browser only lays the page out once
    if (!calm.matches) for (const e of drift) {
      const r = e.parentElement.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
      const hero = e.closest('.hero'), block = e.closest('.why__title,.caps__title');
      let p, unit = vw; // data-drift is a share of the window's width, or of the type size in .why__title
      if (hero) p = clamp(scrollY / hero.offsetHeight);
      else if (block) { // these lines all start together, and finish as the heading leaves the top of the window
        const b = block.getBoundingClientRect(), why = block.matches('.why__title'), start = why ? vh : vh * .39;
        p = clamp((start - b.top) / (start + b.height)); if (why) unit = b.height / 3.28; // four lines, .82 apart
      } else p = clamp((vh * .62 - r.top) / vh);
      shift.push([e, `${f(e.dataset.drift * unit * p)}px`]);
    }
    for (const [e, x] of shift) if (e.dx !== x) { e.dx = x; e.style.setProperty('--dx', x); }
    // Keep the headline's thread on its letters while they drift
    if (hero && !calm.matches) {
      const dx = $$('.hero__title [data-drift]').map(e => parseFloat(e.style.getPropertyValue('--dx')) || 0), now = dx.join();
      if (now !== hero.was) {
        hero.was = now; hero.dx = dx; dot.e.setAttribute('cx', f(dot.x + dx[0])); redraw(0);
      }
    }
    for (const e of lines) if (!e.seen && e.getBoundingClientRect().top < vh * .82) { e.seen = true; e.classList.add('is-in'); }
    for (const e of objs) if (!e.seen && e.getBoundingClientRect().top < vh * .86) { e.seen = true; e.classList.add('is-in'); $$('[data-count]', e).forEach(count); }
    for (const e of swaps) e.classList.toggle('is-swapped', T > e.closest('.world').offsetTop + e.dataset.swap * (e.closest('.world').offsetHeight / 1025));
  }
  function count(e) {
    const end = +e.dataset.count, dp = (e.dataset.count.split('.')[1] || '').length; if (calm.matches) return;
    const t0 = performance.now(), run = t => { const k = clamp((t - t0) / 1100), v = end * (1 - (1 - k) ** 3); e.textContent = v.toFixed(dp); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
  }

  /* ----------------------------------------------------- Smooth scrolling */
  // The wheel sets a target and the page glides to it. Touch, keys and the scrollbar stay with the browser.
  let slide = null; // { to, pos, at } for the wheel, plus { from, t0, ms } for links
  const reach = () => Math.max(0, root.scrollHeight - innerHeight);
  const slip = (now, dt) => {
    if (!slide) return;
    if (Math.abs(scrollY - slide.at) > 2) { slide = null; return; } // something else moved the page, so let it
    const { to, from, t0, ms } = slide; let y;
    if (ms) { const k = clamp((now - t0) / ms); y = from + (to - from) * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); }
    else y = Math.abs(to - slide.pos) < .4 ? to : slide.pos + (to - slide.pos) * (1 - Math.exp(-dt / 150));
    scrollTo({ top: y, behavior: 'instant' }); slide.pos = y; slide.at = scrollY; if (y === to) slide = null;
  };
  const ownScroll = e => { for (; e && e !== document.body && e !== root; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return true; };
  addEventListener('wheel', e => {
    if (calm.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (root.matches('.menu-open,.intro') || ownScroll(e.target)) return;
    if ($('dialog[open]')) { e.preventDefault(); return; } // the page stays put behind the contact window
    const by = e.deltaY * [1, 36, innerHeight][e.deltaMode] * .95, on = slide && !slide.ms, to = clamp((on ? slide.to : scrollY) + by, 0, reach());
    if (!on && Math.abs(to - scrollY) < .5) return;
    e.preventDefault(); slide = on ? { ...slide, to } : { to, pos: scrollY, at: scrollY }; wake();
  }, { passive: false });
  for (const n of ['touchstart', 'keydown', 'pointerdown']) addEventListener(n, () => { slide = null; }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"]:not(.skip,[data-talk])'); if (!a || e.defaultPrevented || calm.matches || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const id = a.getAttribute('href').slice(1), to = id === 'top' ? document.body : document.getElementById(id); if (!to) return;
    e.preventDefault(); if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const from = scrollY, y = id === 'top' ? 0 : clamp(to.getBoundingClientRect().top + from, 0, reach());
    if (!to.hasAttribute('tabindex')) to.tabIndex = -1; to.focus({ preventScroll: true });
    slide = { from, to: y, pos: from, at: from, t0: performance.now(), ms: clamp(700 + Math.abs(y - from) * .14, 800, 1900) }; wake();
  });

  let before = 0, asleep = true, opening = null;
  const tick = now => {
    const dt = before ? clamp(now - before, 1, 50) : 16; before = now;
    slip(now, dt);
    const g = goal(), d = g - T;
    if (opening) { // the first sweep of the line, when the page opens at the top
      opening.t0 ??= now; const k = clamp((now - opening.t0) / 1500); T = g * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); if (k === 1) opening = null;
    } else T = calm.matches ? 1e9 : Math.abs(d) < .4 ? g : T + d * (1 - Math.exp(-dt / 180));
    paint(); follow();
    if (slide || (!calm.matches && T !== g)) requestAnimationFrame(tick); else asleep = true;
  };
  // Swing the loose end while the top of the page is on screen, and ease it into the line as you scroll on
  let swung = 0, swinging = false;
  const dangle = now => {
    const held = hero && !calm.matches ? clamp(scrollY / (innerHeight * .3)) : 1; string.held = held * held * (3 - 2 * held);
    string.run(swung ? clamp((now - swung) / 1000, 0, .05) : 0); swung = now;
    if (hero) redraw(hero.count - 2);
    if (held < 1) requestAnimationFrame(dangle); else { swinging = false; swung = 0; }
  };
  const loosen = () => { if (!swinging && hero && !calm.matches && scrollY < innerHeight * .3) { swinging = true; requestAnimationFrame(dangle); } };
  addEventListener('scroll', loosen, { passive: true });
  addEventListener('pointermove', e => { // brush past it and it moves
    if (!swinging || !hero) return; const r = $('.hero__title').getBoundingClientRect(), em = r.height / 234, top = HERO.at(-1).p[HANG];
    string.push((e.clientX - r.left - top[0] * em) / hero.long, (e.clientY - r.top - (top[1] + 3.8) * em) / hero.long, e.movementX / hero.long * .5);
  }, { passive: true });
  const wake = () => { if (asleep && !root.matches('.intro')) { asleep = false; before = 0; requestAnimationFrame(tick); } };

  /* ---------------------------------------------------------- The racket */
  const grip = $('.grip'), hint = $('.grip__hint');
  const setGrip = p => { if (!grip) return; const r = place($('.contact__knot')), x = p[0] - r.l, y = p[1] - r.t; grip.style.translate = `${f(x)}px ${f(y)}px`; hint.style.translate = `calc(${f(x)}px - 50%) ${f(y + 30)}px`; };
  // t: 0 at rest, below 0 drawn back, 1 swung. dx, dy: how far the racket has been pulled.
  const pose = { t: 0, dx: 0, dy: 0 };
  function shape() {
    const r = runs.find(r => r.knot); if (!r) return;
    const P = knot.swing(pose);
    r.e.setAttribute('d', M(P[0]) + curve(P, knot.lead)); setGrip(P.at(-1));
    // its length changes as it moves, so measure again: scrolling up has to be able to undraw it
    r.len = r.e.getTotalLength(); r.e.style.strokeDasharray = `${r.len} ${r.len + 4}`; r.e.style.strokeDashoffset = r.len * (1 - Math.max(0, r.p));
  }
  let moving = 0;
  const glide = (to, ms, done) => {
    const a = { ...pose }, t0 = performance.now(), id = ++moving; if (calm.matches) ms = 1;
    const run = t => { if (id !== moving) return; const k = clamp((t - t0) / ms), e = 1 - (1 - k) ** 3; for (const p in to) pose[p] = a[p] + (to[p] - a[p]) * e; shape(); k < 1 ? requestAnimationFrame(run) : done?.(); };
    requestAnimationFrame(run);
  };
  const talk = $('.talk');
  const openTalk = () => { if (!talk.open) talk.showModal(); };
  const swing = () => { hint.textContent = 'Nice shot'; glide({ t: 1, dx: 0, dy: 0 }, 520, () => setTimeout(openTalk, calm.matches ? 0 : 140)); };
  if (grip) {
    let from = null, far = 0;
    grip.addEventListener('pointerdown', e => { moving++; from = [e.clientX - pose.dx, e.clientY - pose.dy]; far = 0; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener('pointermove', e => {
      if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1], d = Math.hypot(x, y); far = Math.max(far, d);
      const give = 130 / (130 + d) * 1.25; pose.dx = x * give; pose.dy = y * give; pose.t = -clamp(d / 260) * .7; shape();
    });
    const drop = () => { if (!from) return; from = null; if (far > 60) swing(); else if (far > 4) glide({ t: 0, dx: 0, dy: 0 }, 500); setTimeout(() => { far = 0; }); }; // the click after a mouse drag comes first, then the count resets
    grip.addEventListener('pointerup', drop); grip.addEventListener('pointercancel', drop);
    grip.addEventListener('click', () => { if (far <= 4 && !talk.open) glide({ t: -.5 }, 260, swing); far = 0; });
  }

  /* -------------------------------------------------------- Message form */
  if (talk) {
    $$('[data-talk]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openTalk(); }));
    $('.talk__close').addEventListener('click', () => talk.close());
    talk.addEventListener('click', e => { if (e.target === talk) { const r = talk.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) talk.close(); } });
    talk.addEventListener('close', () => { if (hint) hint.textContent = 'Swing the racket'; glide({ t: 0, dx: 0, dy: 0 }, 1100); });
    const form = $('.talk__form'), note = $('.talk__note'), text = $('.talk__text'), address = $('.talk__mail a').href.replace('mailto:', '');
    const copy = async (button, words, spare) => { // spare: what to select by hand if the browser won't copy
      button.dataset.label ||= button.textContent; let done = true; try { await navigator.clipboard.writeText(words); } catch { done = false; getSelection().selectAllChildren(spare); }
      button.textContent = done ? 'Copied' : 'Press Ctrl+C'; clearTimeout(button.wait); button.wait = setTimeout(() => { button.textContent = button.dataset.label; }, 2200);
    };
    const say = { name: 'Add your name so I know who\'s writing.', message: 'Write a line or two first.' };
    const check = f => { const bad = !f.value.trim(); f.setAttribute('aria-invalid', bad); $('small', f.parentElement).textContent = bad ? say[f.name] : ''; return !bad; };
    const fields = [form.elements.name, form.elements.message];
    form.noValidate = true; // the messages under each field replace the browser's bubbles
    fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
    const letter = () => { const d = new FormData(form), name = d.get('name').trim(), about = d.get('about'); return { subject: about === 'Hello' ? `Hello from ${name}` : `${about}, from ${name}`, body: `Hi Alok,\n\n${d.get('message').trim()}\n\n${name}` }; };
    form.addEventListener('submit', e => {
      e.preventDefault(); const bad = fields.filter(f => !check(f)); if (bad.length) { bad[0].focus(); return; }
      const { subject, body } = letter(), q = encodeURIComponent, app = e.submitter?.value === 'app';
      if (app) location.href = `mailto:${address}?subject=${q(subject)}&body=${q(body.replace(/\n/g, '\r\n'))}`;
      else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${q(address)}&su=${q(subject)}&body=${q(body)}`, '_blank', 'noopener');
      note.textContent = app ? 'Your mail app should open with the message filled in. Press send there. Nothing opened? Copy it and use any email.' : 'Gmail should open in a new tab with the message filled in. Press send there. Nothing opened? Copy it and use any email.';
      text.hidden = false;
    });
    text.addEventListener('click', () => { const { subject, body } = letter(); copy(text, `To: ${address}\nSubject: ${subject}\n\n${body}`, note); });
    $('.talk__copy').addEventListener('click', e => copy(e.currentTarget, address, $('.talk__mail a')));
  }

  /* ---------------------------------------------------------------- Menu */
  const menu = $('.bar__menu');
  if (menu) {
    const set = on => { root.classList.toggle('menu-open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; main.inert = on; };
    menu.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    $$('.bar a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); menu.focus(); } });
    small.addEventListener('change', () => set(false));
    // underline the section you're in
    const links = $$('.bar nav a').filter(a => a.getAttribute('href').startsWith('#')), parts = links.map(a => $(a.getAttribute('href')));
    const here = () => { const y = innerHeight * .45; let now = -1; parts.forEach((p, i) => { if (p && p.getBoundingClientRect().top < y) now = i; }); links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
    addEventListener('scroll', here, { passive: true }); here();
  }

  /* -------------------------------------------- The ring round the cursor */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm.matches) {
    const ring = document.createElement('div'); ring.className = 'ring-cursor'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<span>View</span>'; document.body.append(ring); root.classList.add('has-ring');
    let x = 0, y = 0, tx = 0, ty = 0, on = false, view = false;
    const move = () => { const k = view ? .32 : .2; x += (tx - x) * k; y += (ty - y) * k; ring.style.transform = `translate(${f(x)}px,${f(y)}px)`; if (Math.abs(tx - x) + Math.abs(ty - y) > .3) requestAnimationFrame(move); else on = false; };
    const over = e => { view = !!e?.closest?.('[data-view]'); ring.classList.toggle('is-view', view); ring.classList.toggle('is-big', !view && !!e?.closest?.('a,button')); };
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (!ring.classList.contains('is-on')) { x = e.clientX; y = e.clientY; ring.classList.add('is-on'); } tx = e.clientX; ty = e.clientY; over(e.target); if (!on) { on = true; requestAnimationFrame(move); } }, { passive: true });
    addEventListener('scroll', () => { if (ring.classList.contains('is-on')) over(document.elementFromPoint(tx, ty)); }, { passive: true }); // the page can move under a still mouse
    root.addEventListener('pointerleave', () => ring.classList.remove('is-on'));
  }

  /* --------------------------------------------------------------- Start */
  {
    // Rebuilding the line takes a moment, so only do it when something it's measured from has changed
    let w = innerWidth, h = innerHeight, t, size = '';
    const start = force => {
      const title = $('.hero__title'), now = [main.clientWidth, main.offsetHeight, $('.hero')?.offsetHeight, title?.offsetTop, title?.offsetHeight, $('.hero__title span')?.offsetWidth].join();
      if (now !== size || force === true) { size = now; build(); } wake(); loosen();
    };
    const spot = 'at:' + location.pathname, back = performance.getEntriesByType?.('navigation')[0]?.type !== 'navigate'; let saved = null;
    try { saved = sessionStorage.getItem(spot); } catch {}
    addEventListener('pagehide', () => { try { sessionStorage.setItem(spot, Math.round(scrollY)); } catch {} });
    if (back && saved > 0) scrollTo({ top: +saved, behavior: 'instant' }); else if (!back && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    start();
    if (root.matches('.intro')) addEventListener('opened', () => { opening = {}; wake(); }, { once: true });
    else if (scrollY > 40 || !home) { T = goal(); paint(); } else if (!calm.matches) opening = {};
    follow(); turn();
    // Arriving partway down (from a link, or when the browser puts you back): the line is already there, it doesn't race to catch up
    let young = true, last = scrollY; setTimeout(() => { young = false; }, 900); for (const n of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(n, () => { young = false; }, { once: true, passive: true });
    addEventListener('scroll', () => { if (young && !slide && Math.abs(scrollY - last) > innerHeight * .4) { opening = null; T = goal(); paint(); follow(); } last = scrollY; }, { passive: true });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('still')));
    document.fonts.ready.then(start);
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; w = innerWidth; h = innerHeight; clearTimeout(t); t = setTimeout(start, 120); });
    // The headline is sized by the window's height too, so measure again whenever it or its section changes size
    if ($('.hero')) { const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(start, 120); }); ro.observe($('.hero')); ro.observe($('.hero__title')); }
    addEventListener('load', start); calm.addEventListener('change', () => start(true));
  }
})();
