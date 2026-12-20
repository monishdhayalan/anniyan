import { gsap } from 'gsap';
import { go, register } from '../router';
import { setBackdrop } from '../stage';
import { t } from '../i18n/i18n';
import { whoosh } from '../fx/audio';
import { emberBurst, setEmbers } from '../fx/embers';
import { flash, reducedMotion } from '../fx/motion';
import { asset } from '../asset';

/** The loading screen always holds for this long, even when everything is already cached;
 *  with its ~0.75 s exit the whole screen lasts about 2.7 s. */
export const MIN_LOADING_MS = 2000;
/** Never wait longer than this for slow images: the next screen streams them in. */
const MAX_PRELOAD_MS = 2200;

const screen = document.querySelector<HTMLElement>('.screen-loading')!;
const plate = screen.querySelector<HTMLElement>('.plate')!;
const plaque = screen.querySelector<HTMLElement>('.plaque-logo')!;
const loader = screen.querySelector<HTMLElement>('.loader')!;
const arc = screen.querySelector<SVGCircleElement>('.loader__arc')!;
const strokes = Array.from(screen.querySelectorAll<SVGElement>('.loader__symbol .draw'));
const symbol = screen.querySelector<SVGElement>('.loader__symbol')!;
const line = screen.querySelector<HTMLElement>('.loading-text__line')!;
const text = screen.querySelector<HTMLElement>('.loading-text')!;
const navItems = Array.from(document.querySelectorAll<HTMLElement>('.court-nav li'));

const PRELOAD = [
  asset('talk-plate.webp'),
  asset('talk-plate-small.webp'),
  asset('reaper-pointing.webp'),
  asset('talkbox-frame.webp'),
  asset('hell-realm.webp'),
  asset('hell-realm-small.webp'),
  asset('stone-tablet.webp'),
  asset('fog.webp'),
];

function preload(): Promise<unknown> {
  const images = PRELOAD.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = img.onerror = () => resolve();
        img.src = src;
        img.decode?.().then(resolve, resolve);
      }),
  );
  return Promise.all([...images, document.fonts.ready]);
}

let lineTimer = 0;

register('loading', {
  enter() {
    setBackdrop(asset('loading-plate-small.webp'));
    setEmbers(45);
    gsap.set(screen, { opacity: 1 });

    // read the lines on every tick so a language switch shows at once
    let i = 0;
    line.textContent = t('loading.lines').split('|')[0];
    lineTimer = window.setInterval(() => {
      const lines = t('loading.lines').split('|');
      i = (i + 1) % lines.length;
      gsap.fromTo(line, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 });
      line.textContent = lines[i];
    }, 560);

    const progress = { p: 0 };
    const seconds = MIN_LOADING_MS / 1000;
    const tl = gsap.timeline();
    tl.fromTo(plate, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, 0)
      .fromTo(plaque, { y: -120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out' }, 0.15)
      .fromTo(navItems, { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, 0.25)
      .fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.2)
      .fromTo(loader, { scale: 0.7, opacity: 0, rotation: -40 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.1)
      .fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: seconds - 0.6, stagger: 0.12, ease: 'power1.inOut' }, 0.15)
      .to(
        progress,
        {
          p: 100,
          duration: seconds,
          ease: 'power1.inOut',
          onUpdate: () => {
            arc.style.strokeDasharray = `${progress.p} 100`;
            loader.setAttribute('aria-valuenow', String(Math.round(progress.p)));
          },
        },
        0,
      );

    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    Promise.all([wait(MIN_LOADING_MS), Promise.race([preload(), wait(MAX_PRELOAD_MS)])]).then(() => {
      clearInterval(lineTimer);
      whoosh(1);
      const r = loader.getBoundingClientRect();
      emberBurst(r.left + r.width / 2, r.top + r.height / 2, 120);
      flash(0.7, { x: 976, y: 568 });
      gsap.timeline({ onComplete: () => go('talk', { from: 'loading' }) })
        .to(symbol, { filter: 'drop-shadow(0 0 30px #9dffa6) brightness(2)', duration: 0.2 })
        .to(loader, { scale: reducedMotion ? 1 : 1.6, opacity: 0, duration: 0.5, ease: 'power2.in' })
        .to([plaque, text], { opacity: 0, duration: 0.4 }, '<')
        .to(plate, { opacity: 0, scale: 1.1, duration: 0.5 }, '<0.1');
    });
  },
  leave() {
    clearInterval(lineTimer);
    gsap.set([plate, plaque, loader, symbol, text], { clearProps: 'transform,opacity,filter' });
  },
});
