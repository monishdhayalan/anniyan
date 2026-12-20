// Green embers drifting up across the whole window. Intensity follows the screen.

interface Ember { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; hue: number; }

const canvas = document.querySelector<HTMLCanvasElement>('canvas.embers')!;
const ctx = canvas.getContext('2d')!;
const embers: Ember[] = [];
let target = 60;
let burstX = 0.5;
let burstY = 0.5;
let w = 0;
let h = 0;
let dpr = 1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize(): void {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function spawn(atX?: number, atY?: number, fast = false): Ember {
  const fromBurst = atX !== undefined;
  return {
    x: fromBurst ? atX! : Math.random() * w,
    y: fromBurst ? atY! : h + 10,
    vx: fromBurst ? (Math.random() - 0.5) * 9 : (Math.random() - 0.5) * 0.4,
    vy: fromBurst ? (Math.random() - 0.8) * 9 : -(0.3 + Math.random() * 1.1),
    r: 0.6 + Math.random() * (fast ? 3 : 2.2),
    life: 0,
    max: fromBurst ? 50 + Math.random() * 60 : 300 + Math.random() * 400,
    hue: 115 + Math.random() * 25,
  };
}

function frame(): void {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  while (embers.length < target) embers.push(spawn());
  for (let i = embers.length - 1; i >= 0; i--) {
    const e = embers[i];
    e.life++;
    e.x += e.vx + Math.sin((e.life + i) * 0.02) * 0.35;
    e.y += e.vy;
    e.vx *= 0.985;
    if (e.life > e.max || e.y < -20) {
      if (embers.length > target) embers.splice(i, 1);
      else embers[i] = spawn();
      continue;
    }
    const fade = Math.min(1, e.life / 30) * (1 - e.life / e.max);
    const flicker = 0.65 + Math.sin(e.life * 0.3 + i) * 0.35;
    const a = fade * flicker;
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
    g.addColorStop(0, `hsla(${e.hue}, 100%, 82%, ${a})`);
    g.addColorStop(0.4, `hsla(${e.hue}, 100%, 55%, ${a * 0.5})`);
    g.addColorStop(1, `hsla(${e.hue}, 100%, 40%, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(frame);
}

/** How many embers float on screen. */
export function setEmbers(count: number): void {
  target = reduced ? Math.min(count, 12) : count;
}

/** Throw a burst of embers out from a window point. */
export function emberBurst(x = w * burstX, y = h * burstY, count = 90): void {
  if (reduced) return;
  burstX = x / w;
  burstY = y / h;
  for (let i = 0; i < count; i++) embers.push(spawn(x, y, true));
}

export function initEmbers(): void {
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}
