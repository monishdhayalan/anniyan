import { gsap } from 'gsap';
import { tick } from './audio';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const segmenter = 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Split text into user-perceived characters, so Tamil vowel signs stay on their consonant. */
export function graphemes(text: string): string[] {
  return segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text);
}

/** Wrap each character of el's text in a span.ch for per-letter animation. */
export function splitChars(el: HTMLElement): HTMLElement[] {
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  el.replaceChildren(
    ...graphemes(text).map((g) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = g;
      return s;
    }),
  );
  return Array.from(el.querySelectorAll<HTMLElement>('.ch'));
}

let typeToken = 0;

/** Stop a typewriter that is writing into el (for instance when the language changes). */
export function cancelTypewriter(el: HTMLElement): void {
  (el as HTMLElement & { _tw?: number })._tw = ++typeToken;
}

/** Type text into el character by character; a newer call cancels an older one on the same el. */
export function typewriter(el: HTMLElement, text: string, perChar = 0.035, sound = false): Promise<void> {
  const token = ++typeToken;
  (el as HTMLElement & { _tw?: number })._tw = token;
  const chars = graphemes(text);
  if (reducedMotion) {
    el.textContent = text;
    return Promise.resolve();
  }
  el.textContent = '';
  return new Promise((resolve) => {
    let i = 0;
    const step = () => {
      if ((el as HTMLElement & { _tw?: number })._tw !== token) return resolve();
      el.textContent += chars[i++];
      if (sound && i % 2 === 0) tick(1.4);
      if (i < chars.length) gsap.delayedCall(perChar, step);
      else resolve();
    };
    step();
  });
}

/** Shake an element briefly (never the stage itself: its transform does the scaling). */
export function shake(el: Element, strength = 14, duration = 0.5): void {
  if (reducedMotion) return;
  const tl = gsap.timeline();
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    const s = strength * (1 - i / steps);
    tl.to(el, { x: gsap.utils.random(-s, s), y: gsap.utils.random(-s, s), duration: duration / steps, ease: 'none' });
  }
  tl.to(el, { x: 0, y: 0, duration: 0.08 });
}

/** Light flash over the stage, optionally centred on a stage point. */
export function flash(peak = 0.9, at?: { x: number; y: number }, duration = 0.7): void {
  if (reducedMotion) peak = Math.min(peak, 0.25); // a soft glow instead of a strobe
  const el = document.querySelector<HTMLElement>('.flash')!;
  if (at) {
    el.style.setProperty('--fx', `${at.x}px`);
    el.style.setProperty('--fy', `${at.y}px`);
  } else {
    el.style.setProperty('--fx', '50%');
    el.style.setProperty('--fy', '50%');
  }
  gsap.fromTo(el, { opacity: peak }, { opacity: 0, duration, ease: 'power2.out' });
}

/** Expanding ring of green light from a stage point. */
export function shockwave(x: number, y: number): void {
  if (reducedMotion) return;
  const el = document.querySelector<HTMLElement>('.shockwave')!;
  gsap.fromTo(
    el,
    { x, y, scale: 0.1, opacity: 1, borderWidth: 14 },
    { scale: 14, opacity: 0, borderWidth: 1, duration: 1.1, ease: 'power2.out' },
  );
}

/** Pointer position as -1..1 on each axis, for parallax. */
export function onPointer(fn: (nx: number, ny: number) => void): () => void {
  const handler = (e: PointerEvent) => fn((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  window.addEventListener('pointermove', handler);
  return () => window.removeEventListener('pointermove', handler);
}
