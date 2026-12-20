import { gsap } from 'gsap';
import { go, lockNav, register } from '../router';
import { setBackdrop } from '../stage';
import { getLang, onLangChange, t } from '../i18n/i18n';
import type { StringKey } from '../i18n/strings';
import { impact, tick, whoosh } from '../fx/audio';
import { emberBurst, setEmbers } from '../fx/embers';
import { cancelTypewriter, flash, onPointer, reducedMotion, shake, splitChars, typewriter } from '../fx/motion';
import { complaints } from '../api/complaints';
import { judge } from '../judge';
import type { VerdictData } from './verdict';
import { asset } from '../asset';

const screen = document.querySelector<HTMLElement>('.screen-talk')!;
const plate = screen.querySelector<HTMLElement>('.talk-plate')!;
const plateGlow = screen.querySelector<HTMLElement>('.talk-plate-glow')!;
const plaque = screen.querySelector<HTMLElement>('.plaque-logo')!;
const lines = Array.from(screen.querySelectorAll<HTMLElement>('.band__line'));
const heading = screen.querySelector<HTMLElement>('.talk-heading')!;
const reaper = screen.querySelector<HTMLElement>('.talk-reaper')!;
const sockets = Array.from(screen.querySelectorAll<HTMLElement>('.glow-socket'));
const says = screen.querySelector<HTMLElement>('.reaper-says__text')!;
const form = screen.querySelector<HTMLFormElement>('.talkbox')!;
const who = form.querySelector<HTMLInputElement>('#who')!;
const what = form.querySelector<HTMLTextAreaElement>('#what')!;
const error = form.querySelector<HTMLElement>('.talkbox__error')!;
const submit = form.querySelector<HTMLButtonElement>('.talkbox__submit')!;
const fog = screen.querySelector<HTMLElement>('.void-fog')!;
const navItems = Array.from(document.querySelectorAll<HTMLElement>('.court-nav li'));

let loops: gsap.core.Animation[] = [];
let stopPointer: (() => void) | null = null;
let busy = false;
let errorKey: StringKey | null = null;

function socketLevel(): number {
  const len = who.value.length + what.value.length;
  return Math.min(1, 0.25 + len / 260);
}

function idle(): void {
  if (reducedMotion) return;
  loops.push(
    gsap.to(reaper, { scale: 1.012, y: -5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
    // every few seconds the Reaper jabs his finger at the viewer
    gsap.timeline({ repeat: -1, repeatDelay: 5.5, delay: 3 })
      .to(reaper, { scale: 1.06, duration: 0.18, ease: 'power2.out' })
      .to(sockets, { opacity: 1, scale: 1.4, duration: 0.18 }, '<')
      .to(reaper, { scale: 1.012, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
      .to(sockets, { opacity: () => socketLevel(), scale: 1, duration: 0.8 }, '<'),
    gsap.to(lines, { opacity: 0.55, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.9 }),
  );
  const rx = gsap.quickTo(reaper, 'x', { duration: 1.2, ease: 'power3.out' });
  const px = gsap.quickTo(plate, 'x', { duration: 1.6, ease: 'power3.out' });
  stopPointer = onPointer((nx) => {
    rx(nx * 14);
    px(-nx * 8);
  });
}

function intro(): void {
  const chars = splitChars(heading);
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo(plate, { opacity: 0, scale: 1.06, filter: 'brightness(0.2)' }, { opacity: 1, scale: 1, filter: 'brightness(1)', duration: 1.2 }, 0)
    .fromTo(fog, { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0.2)
    .fromTo(plaque, { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out' }, 0.3)
    .fromTo(lines, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 1, ease: 'expo.out', stagger: 0.12 }, 0.5)
    .fromTo(chars, { opacity: 0, y: 40, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.06 }, 0.8)
    .fromTo(reaper, { y: 260, opacity: 0, filter: 'brightness(0)' }, { y: 0, opacity: 1, filter: 'brightness(1)', duration: 1.4 }, 0.6)
    .fromTo(form, { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, 1)
    .fromTo(navItems, { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, stagger: 0.1 }, 1.1)
    .add(() => impact(0.45), 1.6)
    .to(sockets, { opacity: 1, scale: 1.5, duration: 0.25 }, 1.7)
    .to(sockets, { opacity: socketLevel(), scale: 1, duration: 0.8 }, 1.95)
    .add(() => void typewriter(says, t('talk.reaper'), 0.05, true), 2)
    .add(idle);
  if (reducedMotion) tl.progress(1);
}

function onType(): void {
  tick(0.8 + Math.random() * 0.6);
  gsap.killTweensOf(plateGlow);
  gsap.fromTo(plateGlow, { opacity: 0.38 }, { opacity: 0, duration: 1.4, ease: 'power2.out' });
  gsap.to(sockets, { opacity: socketLevel(), duration: 0.3 });
  if (errorKey) clearError();
}

function clearError(): void {
  errorKey = null;
  error.textContent = '';
  [who, what].forEach((f) => f.removeAttribute('aria-invalid'));
}

function invalid(key: StringKey, field: HTMLInputElement | HTMLTextAreaElement): void {
  errorKey = key;
  error.textContent = t(key);
  field.setAttribute('aria-invalid', 'true');
  gsap.fromTo(error, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3 });
  shake(form, 10, 0.4);
  field.focus({ preventScroll: true });
}

async function onSubmit(e: SubmitEvent): Promise<void> {
  e.preventDefault();
  if (busy) return;
  const accused = who.value.trim();
  const crime = what.value.trim();
  if (accused.length < 2) return invalid('talk.needWho', who);
  if (crime.length < 10) return invalid('talk.needWhat', what);

  busy = true;
  submit.disabled = true;
  lockNav(true);
  const punishment = judge(accused, crime);
  const saved = await complaints.add({ accused, crime, punishmentId: punishment.id, lang: getLang() });
  const data: VerdictData = { complaint: saved, punishment };

  loops.forEach((l) => l.kill());
  loops = [];
  impact(1);
  const r = form.getBoundingClientRect();
  emberBurst(r.left + r.width / 2, r.top + r.height / 2, 160);
  shake(screen, 18, 0.6);

  gsap.timeline({ onComplete: () => go('verdict', data) })
    .to(sockets, { opacity: 1, scale: 2.2, duration: 0.2 }, 0)
    .to(reaper, { scale: 1.14, duration: 0.25, ease: 'power3.out' }, 0)
    .to([who, what], { color: 'rgba(157,255,166,0)', textShadow: '0 0 30px #9dffa6', y: -24, duration: 0.8, ease: 'power2.in' }, 0.1)
    .add(() => whoosh(1.6), 0.5)
    .to(screen, reducedMotion ? { opacity: 0.4, duration: 0.6 } : { scale: 1.6, filter: 'blur(12px) brightness(2.2)', transformOrigin: '50% 60%', duration: 1.1, ease: 'power3.in' }, 0.6)
    .add(() => flash(1, { x: 960, y: 620 }, 1), 1.45)
    .to(screen, { opacity: 0, duration: 0.25 }, 1.5);
}

register('talk', {
  enter(data) {
    busy = false;
    submit.disabled = false;
    gsap.set(screen, { opacity: 1, scale: 1, filter: 'none', x: 0, y: 0 });
    gsap.set([who, what], { clearProps: 'color,textShadow,transform' });
    setBackdrop(asset('talk-plate-small.webp'));
    setEmbers(55);
    const fresh = (data as { reset?: boolean } | undefined)?.reset;
    if (fresh) {
      form.reset();
      clearError();
    }
    intro();
  },
  leave() {
    loops.forEach((l) => l.kill());
    loops = [];
    stopPointer?.();
    stopPointer = null;
  },
});

form.addEventListener('submit', (e) => void onSubmit(e));
who.addEventListener('input', onType);
what.addEventListener('input', onType);
// Enter in the name field moves on to the description instead of submitting
who.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    what.focus({ preventScroll: true });
  }
});

onLangChange(() => {
  splitChars(heading);
  if (says.textContent) {
    cancelTypewriter(says);
    says.textContent = t('talk.reaper');
  }
  if (errorKey) error.textContent = t(errorKey);
});

export function focusTalkbox(): void {
  who.focus({ preventScroll: true });
}
