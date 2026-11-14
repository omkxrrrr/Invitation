// petalEngine — draws the countdown's petal shower.
//
// Everything here is a pure function of the scroll position, so scrolling
// back up "un-falls" the petals. No DOM access: the canvas/context are
// passed in, which keeps this easy to tweak (and to test) on its own.

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Sprites — drawn once, stamped many times                            */
/* ------------------------------------------------------------------ */

// palette follows theme.css: gold, maroon, sage + marigold/rose/blush
// shades so the pile reads like a real mix of wedding petals
const KINDS = [
  { id: "gold", weight: 22, shape: "petal", light: "#efd698", dark: "#b8903f" },
  { id: "marigold", weight: 20, shape: "petal", light: "#f6c06a", dark: "#d17f1c" },
  { id: "rose", weight: 18, shape: "petal", light: "#d5617d", dark: "#8f2a48" },
  { id: "maroon", weight: 12, shape: "petal", light: "#a53c5b", dark: "#6b1d38" },
  { id: "blush", weight: 18, shape: "petal", light: "#f8dcdd", dark: "#dd9ca8" },
  { id: "leaf", weight: 6, shape: "leaf", light: "#aebd9f", dark: "#6f7f62" },
  { id: "blossom", weight: 4, shape: "blossom" },
];
const WEIGHT_SUM = KINDS.reduce((s, k) => s + k.weight, 0);

function pickKind(rand) {
  let r = rand() * WEIGHT_SUM;
  for (let i = 0; i < KINDS.length; i++) {
    r -= KINDS[i].weight;
    if (r <= 0) return i;
  }
  return 0;
}

const SPRITE_PX = 96; // sprite canvas edge
const SPRITE_FILL = 0.84; // how much of the canvas the petal's length uses

function petalPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 0.5);
  ctx.bezierCurveTo(0.46, 0.2, 0.5, -0.32, 0.13, -0.5);
  ctx.quadraticCurveTo(0, -0.4, -0.13, -0.5);
  ctx.bezierCurveTo(-0.5, -0.32, -0.46, 0.2, 0, 0.5);
  ctx.closePath();
}

function leafPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 0.5);
  ctx.bezierCurveTo(0.4, 0.2, 0.36, -0.25, 0, -0.5);
  ctx.bezierCurveTo(-0.36, -0.25, -0.4, 0.2, 0, 0.5);
  ctx.closePath();
}

function paintSprite(ctx, kind) {
  ctx.save();
  ctx.translate(SPRITE_PX / 2, SPRITE_PX / 2);
  const L = SPRITE_PX * SPRITE_FILL;
  ctx.scale(L, L);

  if (kind.shape === "blossom") {
    for (let k = 0; k < 5; k++) {
      ctx.save();
      ctx.rotate((k * TAU) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -0.2, 0.16, 0.27, 0, 0, TAU);
      ctx.fillStyle = "#e3bf78";
      ctx.fill();
      ctx.lineWidth = 0.014;
      ctx.strokeStyle = "rgba(156,122,52,0.55)";
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 0.1, 0, TAU);
    ctx.fillStyle = "#7c2440";
    ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, 0.5, 0, -0.5);
    g.addColorStop(0, kind.dark);
    g.addColorStop(1, kind.light);
    if (kind.shape === "leaf") leafPath(ctx);
    else petalPath(ctx);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 0.012;
    ctx.strokeStyle = "rgba(60,30,20,0.18)";
    ctx.stroke();

    // centre vein + a soft highlight so the petal reads as a surface
    ctx.lineCap = "round";
    ctx.lineWidth = 0.018;
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.beginPath();
    ctx.moveTo(0, 0.4);
    ctx.lineTo(0, -0.22);
    ctx.stroke();
    if (kind.shape === "leaf") {
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      ctx.moveTo(0, 0.1);
      ctx.lineTo(0.14, -0.04);
      ctx.moveTo(0, 0.1);
      ctx.lineTo(-0.14, -0.04);
      ctx.moveTo(0, -0.12);
      ctx.lineTo(0.1, -0.22);
      ctx.moveTo(0, -0.12);
      ctx.lineTo(-0.1, -0.22);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintGhost(ctx) {
  ctx.save();
  ctx.translate(SPRITE_PX / 2, SPRITE_PX / 2);
  const L = SPRITE_PX * SPRITE_FILL;
  ctx.scale(L, L);
  petalPath(ctx);
  ctx.lineWidth = 0.05;
  ctx.strokeStyle = "#c6a15b";
  ctx.stroke();
  ctx.restore();
}

/** Build one sprite per petal kind plus an outline "not yet fallen" sprite. */
export function createSprites(makeCanvas) {
  const make = () => {
    const c = makeCanvas(SPRITE_PX, SPRITE_PX);
    return { canvas: c, ctx: c.getContext("2d") };
  };
  const petals = KINDS.map((kind) => {
    const { canvas, ctx } = make();
    paintSprite(ctx, kind);
    return canvas;
  });
  const g = make();
  paintGhost(g.ctx);
  return { petals, ghost: g.canvas };
}

/* ------------------------------------------------------------------ */
/* Scene — per-petal random traits + where each one comes to rest      */
/* ------------------------------------------------------------------ */

/**
 * total:  how many petals make up the whole wait
 * filled: how many have already fallen (the share of the wait that's gone)
 */
export function createScene({ total = 120, filled = 0, seed = 11 } = {}) {
  const rand = mulberry32(seed);
  const petals = Array.from({ length: total }).map((_, i) => ({
    i,
    kind: pickKind(rand),
    sizeK: 0.85 + rand() * 0.35,
    jitter: (rand() - 0.5) * 0.03,
    durK: 0.85 + rand() * 0.3,
    driftX: (rand() - 0.5) * 0.34, // sideways start offset, fraction of width
    amp: 0.9 + rand() * 2.2, // sway width, in petal-sizes
    cycles: 1.1 + rand() * 1.6,
    phase: rand() * TAU,
    spin: (rand() < 0.5 ? -1 : 1) * TAU * (0.6 + rand() * 1.3),
    wobble: 0.25 + rand() * 0.5,
    wobCycles: 1.5 + rand() * 2,
    tumCycles: 1.5 + rand() * 2.5,
    tumPhase: rand() * TAU,
    restRot: (rand() - 0.5) * 2.8,
    restSy: 0.5 + rand() * 0.35,
    // candidate spots for the pile layout (picks the lowest of three)
    cand: Array.from({ length: 4 }).map(() => [rand(), rand(), rand(), rand()]),
    // filled in by layout()
    size: 0,
    restX: 0,
    restUp: 0,
  }));

  return { total, filled, petals, layoutKey: "", size: 0 };
}

/** Work out where every petal comes to rest, for a canvas `W` × `H` css-px. */
export function layoutScene(scene, W, H = 800) {
  const key = `${W}x${Math.round(H / 40)}`;
  if (scene.layoutKey === key) return;
  scene.layoutKey = key;

  const size = clamp(W * 0.058, 15, 26);
  scene.size = size;
  const colW = size * 0.42;
  const cols = Math.ceil(W / colW) + 4;
  const h = new Float32Array(cols);
  const maxPile = Math.min(clamp(W * 0.3, 78, 132), H * 0.17); // never swallow a short screen
  const margin = size * 0.5;

  for (const p of scene.petals) {
    p.size = size * p.sizeK;
    let bestX = W / 2;
    let bestC = 2;
    let bestH = Infinity;

    for (let k = 0; k < 3; k++) {
      const [r1, r2, r3, mix] = p.cand[k];
      let x;
      if (mix < 0.1) {
        x = lerp(margin, W - margin, r1); // a few stray ones reach the edges
      } else {
        x = W * 0.5 + ((r1 + r2 + r3) / 3 - 0.5) * W * 1.15; // heaped mound
      }
      x = clamp(x, margin, W - margin);
      const c = Math.round(x / colW) + 2;
      const top = Math.max(h[c - 2], h[c - 1], h[c], h[c + 1], h[c + 2]);
      if (top < bestH) {
        bestH = top;
        bestX = x;
        bestC = c;
      }
    }

    const rest = Math.min(bestH + p.size * 0.12, maxPile);
    p.restX = bestX;
    p.restUp = rest;

    const surface = rest + p.size * 0.085;
    h[bestC] = Math.max(h[bestC], surface);
    h[bestC - 1] = Math.max(h[bestC - 1], surface - p.size * 0.04);
    h[bestC + 1] = Math.max(h[bestC + 1], surface - p.size * 0.04);
    h[bestC - 2] = Math.max(h[bestC - 2], surface - p.size * 0.1);
    h[bestC + 2] = Math.max(h[bestC + 2], surface - p.size * 0.1);
  }
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

/**
 * marks (scroll positions, px):
 *   a — countdown starts holding the screen     b — countdown lets go
 *   c — venue starts holding the screen         d — venue lets go
 *   vh — viewport height
 */
export function drawScene(ctx, scene, sprites, view) {
  const { W, H, dpr, scroll, marks, reduced } = view;
  const { a, b, d, vh } = marks;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W * dpr, H * dpr);

  // petals begin while the countdown is still sliding in…
  const spawnA = a - 0.3 * vh;
  // …and the last one is released just before the countdown lets go, so it
  // lands during the scroll into the section below
  const spawnB = b - 0.1 * vh;

  const fade = smooth(d - 0.55 * vh, d - 0.05 * vh, scroll); // pile leaves with the venue
  const vis = 1 - fade;
  if (scroll < spawnA - 4 || vis <= 0.001) return;

  const sink = fade * 26; // pile settles downward as it fades
  const ground = H - 6 + sink;

  // soft warm glow along the ground so the pile has something to sit in
  const groundVis = smooth(spawnA, spawnA + 0.6 * vh, scroll) * vis;
  if (groundVis > 0.01) {
    const gh = Math.min(170, H * 0.22);
    const grd = ctx.createLinearGradient(0, (H - gh) * dpr, 0, H * dpr);
    grd.addColorStop(0, "rgba(198,161,91,0)");
    grd.addColorStop(1, `rgba(198,161,91,${0.2 * groundVis})`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, (H - gh) * dpr, W * dpr, gh * dpr);
  }

  const place = (img, size, x, y, rot, sy, alpha) => {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const half = size / SPRITE_FILL / 2;
    ctx.globalAlpha = alpha;
    ctx.setTransform(
      dpr * cos,
      dpr * sin,
      -dpr * sin * sy,
      dpr * cos * sy,
      dpr * x,
      dpr * y
    );
    ctx.drawImage(img, -half, -half, half * 2, half * 2);
  };

  // outlines for the petals still to come — one tidy row along the ground,
  // each slot gets covered as the real petals land on top of it
  const ghostVis =
    smooth(spawnA, a + 0.1 * vh, scroll) *
    (1 - smooth(b - 0.35 * vh, b + 0.25 * vh, scroll)) *
    vis;
  const ghosts = scene.total - scene.filled;
  if (ghostVis > 0.01 && ghosts > 0) {
    const gs = scene.size * 0.62;
    const x0 = gs;
    const step = (W - gs * 2) / Math.max(1, ghosts - 1);
    for (let g = 0; g < ghosts; g++) {
      const p = scene.petals[scene.filled + g];
      place(
        sprites.ghost,
        gs,
        ghosts === 1 ? W / 2 : x0 + g * step,
        ground - gs * 0.55,
        p.restRot * 0.35,
        0.8,
        0.55 * ghostVis
      );
    }
  }

  // the fallen petals
  const span = Math.max(1, scene.filled - 1);
  for (let i = 0; i < scene.filled; i++) {
    const p = scene.petals[i];
    const spawn = lerp(spawnA, spawnB, i / span + p.jitter);
    const dur = vh * 0.95 * p.durK;
    const u = clamp((scroll - spawn) / dur, 0, 1);
    if (u <= 0) continue;

    const img = sprites.petals[p.kind];
    const restY = ground - p.restUp;

    if (reduced) {
      // no travel — petals simply appear in the pile as you scroll
      const a2 = smooth(spawn, spawn + 0.25 * vh, scroll) * vis;
      place(img, p.size, p.restX, restY, p.restRot, p.restSy, a2);
      continue;
    }

    // gentle start, steady drift, soft landing
    const ue = u * 0.65 + u * u * (3 - 2 * u) * 0.35;
    const startY = -p.size * 1.6;
    let y = lerp(startY, restY, ue);

    const calm = 1 - u; // flutter dies away as the petal reaches the ground
    const sway = Math.sin(p.phase + u * TAU * p.cycles) * p.amp * p.size * Math.pow(calm, 0.7);
    const x = p.restX + p.driftX * W * calm + sway;

    const settle = 1 - smooth(0, 1, u);
    const rot =
      p.restRot +
      settle * p.spin +
      Math.sin(p.phase * 2 + u * TAU * p.wobCycles) * p.wobble * calm;

    const flutter = 0.32 + 0.68 * Math.abs(Math.cos(p.tumPhase + u * TAU * p.tumCycles));
    const sy = lerp(flutter, p.restSy, smooth(0.8, 1, u));

    // a tiny hop as it touches down
    const hop = smooth(0.93, 0.965, u) * (1 - smooth(0.965, 1, u));
    y -= hop * p.size * 0.28;

    place(img, p.size, x, y, rot, sy, vis);
  }

  ctx.globalAlpha = 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
