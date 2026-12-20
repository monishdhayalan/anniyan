import { gsap } from 'gsap';
import { go, register } from '../router';
import { setBackdrop, toStage } from '../stage';
import { startAudio, impact, whoosh } from '../fx/audio';
import { emberBurst, setEmbers } from '../fx/embers';
import { flash, onPointer, reducedMotion, shockwave } from '../fx/motion';
import { asset } from '../asset';

const screen = document.querySelector<HTMLElement>('.screen-wait')!;
const plate = screen.querySelector<HTMLElement>('.wait-plate')!;
const rider = screen.querySelector<HTMLElement>('.wait-rider')!;
const logo = screen.querySelector<HTMLElement>('.wait-logo')!;
const enter = screen.querySelector<HTMLButtonElement>('.wait-enter')!;
const fog = screen.querySelector<HTMLElement>('.void-fog')!;

let loops: gsap.core.Animation[] = [];
let stopPointer: (() => void) | null = null;
let leaving = false;
let firstVisit = true;

function idle(): void {
  if (reducedMotion) return;
  loops.push(
    gsap.to(rider, { y: '-=16', rotation: 0.8, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
    gsap.to(enter, { y: 6, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
  );
  const rx = gsap.quickTo(rider, 'x', { duration: 1.2, ease: 'power3.out' });
  const lx = gsap.quickTo(logo, 'x', { duration: 1.4, ease: 'power3.out' });
  const px = gsap.quickTo(plate, 'x', { duration: 1.6, ease: 'power3.out' });
  const py = gsap.quickTo(plate, 'y', { duration: 1.6, ease: 'power3.out' });
  stopPointer = onPointer((nx, ny) => {
    rx(nx * 22);
    lx(nx * 10);
    px(-nx * 12);
    py(-ny * 8);
  });
}

function intro(): void {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo(plate, { opacity: 0, scale: 1.12, filter: 'brightness(0.2)' }, { opacity: 1, scale: 1.04, filter: 'brightness(1)', duration: firstVisit ? 2.2 : 1.2 })
    .fromTo(fog, { opacity: 0 }, { opacity: 1, duration: 2 }, 0.3)
    .fromTo(rider, { y: -260, opacity: 0, scale: 0.8, filter: 'blur(12px)' }, { y: 0, opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.8 }, 0.5)
    .fromTo(
      logo,
      { opacity: 0, scale: 1.25, clipPath: 'inset(0 50% 0 50%)', filter: 'brightness(3) blur(6px)' },
      { opacity: 1, scale: 1, clipPath: 'inset(0 0% 0 0%)', filter: 'brightness(1) blur(0px)', duration: 1.6, ease: 'expo.out', clearProps: 'filter' },
      1.1,
    )
    .fromTo(enter, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2 }, 2)
    .add(idle);
  if (reducedMotion) tl.progress(1);
  firstVisit = false;
}

function leave(e?: MouseEvent): void {
  if (leaving) return;
  leaving = true;
  startAudio();
  impact(1);
  whoosh(1.4);

  const at = e ? toStage(e.clientX, e.clientY) : { x: screen.clientWidth / 2, y: screen.clientHeight * 0.6 };
  shockwave(at.x, at.y);
  flash(0.85, at);
  if (e) emberBurst(e.clientX, e.clientY, 140);
  else emberBurst(window.innerWidth / 2, window.innerHeight * 0.6, 140);

  loops.forEach((l) => l.kill());
  gsap.timeline({ onComplete: () => go('loading') })
    .to(rider, { scale: 1.6, y: 120, opacity: 0, filter: 'blur(10px) brightness(2)', duration: 1, ease: 'power2.in' }, 0)
    .to(logo, { scale: 1.5, opacity: 0, filter: 'blur(8px) brightness(3)', duration: 0.9, ease: 'power2.in' }, 0.05)
    .to(enter, { opacity: 0, duration: 0.3 }, 0)
    .to(plate, { scale: 1.35, filter: 'blur(8px) brightness(0.3)', duration: 1.1, ease: 'power2.in' }, 0.1)
    .to(screen, { opacity: 0, duration: 0.35 }, 0.85);
}

register('wait', {
  enter() {
    leaving = false;
    gsap.set(screen, { opacity: 1 });
    // only clear what the animations set: the plate's inline style holds its background image
    gsap.set([rider, logo, enter, plate], { clearProps: 'transform,opacity,filter,clipPath' });
    setBackdrop(asset('wait-plate-small.webp'));
    setEmbers(70);
    intro();
  },
  leave() {
    loops.forEach((l) => l.kill());
    loops = [];
    stopPointer?.();
    stopPointer = null;
  },
});

// One click handler covers the mouse, touch, the keyboard on the button and screen readers.
// A keyboard or assistive click has detail 0 and no real position: burst from the centre then.
screen.addEventListener('click', (e) => leave(e.detail === 0 ? undefined : e));
