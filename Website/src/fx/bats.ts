import { gsap } from 'gsap';

// Bats over the hell realm: a few that wander, and a swarm that bursts from the idol.

const layer = document.querySelector<HTMLElement>('.screen-verdict .bats')!;
let wandering: gsap.core.Tween[] = [];

const BAT_SVG = `<svg viewBox="0 0 120 60">
  <path class="wing" d="M56 24C44 10 26 8 6 18c8 4 10 10 8 16 8-4 14-2 18 4 6-6 14-6 22-2z"/>
  <path class="wing" d="M64 24c12-14 30-16 50-6-8 4-10 10-8 16-8-4-14-2-18 4-6-6-14-6-22-2z"/>
  <path class="body" d="M60 14l-4-6 1 8c-3 2-4 6-4 10 0 8 3 14 7 16 4-2 7-8 7-16 0-4-1-8-4-10l1-8z"/>
</svg>`;

function makeBat(size: number): HTMLElement {
  const bat = document.createElement('div');
  bat.className = 'bat';
  bat.innerHTML = BAT_SVG;
  bat.style.width = `${size}px`;
  bat.style.height = `${size / 2}px`;
  bat.style.setProperty('--flap', `${0.22 + Math.random() * 0.2}s`);
  const phase = `${-Math.random()}s`; // both wings beat together
  bat.querySelectorAll<SVGElement>('.wing').forEach((w) => (w.style.animationDelay = phase));
  layer.appendChild(bat);
  return bat;
}

/** A swarm erupting from a stage point and scattering off screen. */
export function batSwarm(fromX: number, fromY: number, count = 26): void {
  for (let i = 0; i < count; i++) {
    const size = 34 + Math.random() * 70;
    const bat = makeBat(size);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
    const dist = 900 + Math.random() * 700;
    gsap.fromTo(
      bat,
      { x: fromX - size / 2, y: fromY - size / 3, scale: 0.2, opacity: 0 },
      {
        x: fromX + Math.cos(angle) * dist,
        y: fromY + Math.sin(angle) * dist * 0.7,
        scale: 1 + Math.random() * 0.8,
        opacity: 1,
        duration: 2.2 + Math.random() * 1.8,
        delay: Math.random() * 0.6,
        ease: 'power1.in',
        onComplete: () => bat.remove(),
      },
    );
  }
}

/** A few bats looping lazily across the sky. */
export function startWanderingBats(count = 7): void {
  stopWanderingBats();
  for (let i = 0; i < count; i++) {
    const bat = makeBat(30 + Math.random() * 40);
    const y = 80 + Math.random() * 360;
    const leftToRight = Math.random() > 0.5;
    gsap.set(bat, { x: leftToRight ? -150 : 2100, y, scaleX: leftToRight ? 1 : -1 });
    wandering.push(
      gsap.to(bat, {
        x: leftToRight ? 2100 : -150,
        duration: 9 + Math.random() * 10,
        delay: Math.random() * 8,
        ease: 'none',
        repeat: -1,
        repeatDelay: Math.random() * 6,
        modifiers: { y: () => `${y + Math.sin(Date.now() / 400 + i) * 26}px` },
      }),
    );
  }
}

export function stopWanderingBats(): void {
  wandering.forEach((tw) => tw.kill());
  wandering = [];
  layer.replaceChildren();
}
