import { gsap } from 'gsap';
import { go, register } from '../router';
import { isPortrait, setBackdrop } from '../stage';
import { getLang, onLangChange, t } from '../i18n/i18n';
import { drawVerdictImage } from '../share/verdictImage';
import { bell, impact, thunder } from '../fx/audio';
import { setEmbers } from '../fx/embers';
import { batSwarm, startWanderingBats, stopWanderingBats } from '../fx/bats';
import { cancelTypewriter, flash, onPointer, reducedMotion, shake, typewriter } from '../fx/motion';
import type { Complaint } from '../api/complaints';
import type { Punishment } from '../data/court';
import { asset } from '../asset';

export interface VerdictData {
  complaint: Complaint;
  punishment: Punishment;
}

const screen = document.querySelector<HTMLElement>('.screen-verdict')!;
const bg = screen.querySelector<HTMLElement>('.hell__bg')!;
const eyes = Array.from(screen.querySelectorAll<HTMLElement>('.glow-idol-eye'));
const fog = screen.querySelector<HTMLElement>('.hell-fog')!;
const judging = screen.querySelector<HTMLElement>('.judging')!;
const tablet = screen.querySelector<HTMLElement>('.verdict')!;
const parts = {
  title: tablet.querySelector<HTMLElement>('.tablet__title')!,
  caseLine: tablet.querySelector<HTMLElement>('.verdict__case')!,
  caseNo: tablet.querySelector<HTMLElement>('.verdict__case-no')!,
  facts: tablet.querySelector<HTMLElement>('.verdict__facts')!,
  accused: tablet.querySelector<HTMLElement>('.verdict__accused')!,
  crime: tablet.querySelector<HTMLElement>('.verdict__crime')!,
  label: tablet.querySelector<HTMLElement>('.verdict__sentence-label')!,
  sentence: tablet.querySelector<HTMLElement>('.verdict__sentence')!,
  name: tablet.querySelector<HTMLElement>('.verdict__name')!,
  nameAlt: tablet.querySelector<HTMLElement>('.verdict__name-alt')!,
  torment: tablet.querySelector<HTMLElement>('.verdict__torment')!,
  sealed: tablet.querySelector<HTMLElement>('.verdict__sealed')!,
  actions: tablet.querySelector<HTMLElement>('.tablet__actions')!,
};

let current: VerdictData | null = null;
let loops: gsap.core.Animation[] = [];
let stopPointer: (() => void) | null = null;
let main: gsap.core.Timeline | null = null;
let leaving = false;

function fill(d: VerdictData, typed: boolean): void {
  const lang = getLang();
  const other = lang === 'en' ? 'ta' : 'en';
  parts.caseNo.textContent = d.complaint.caseNo;
  parts.accused.textContent = d.complaint.accused;
  parts.crime.textContent = d.complaint.crime;
  parts.name.textContent = d.punishment.name[lang];
  parts.nameAlt.textContent = d.punishment.name[other];
  if (!typed) {
    cancelTypewriter(parts.torment);
    parts.torment.textContent = d.punishment.torment[lang];
  }
}

/** The idol sits at the middle of the realm image, its eyes about a fifth of the way down. */
function idolPoint(): { x: number; y: number } {
  return { x: screen.clientWidth / 2, y: isPortrait ? 430 : 240 };
}

function run(d: VerdictData): void {
  fill(d, true);
  parts.torment.textContent = '';
  const seq = [parts.title, parts.caseLine, parts.facts, parts.label];
  gsap.set([...seq, parts.sentence, parts.torment, parts.sealed], { opacity: 0 });
  gsap.set(parts.actions, { autoAlpha: 0 });
  gsap.set(tablet, { opacity: 0 });
  gsap.set(eyes, { opacity: 0, scale: 0.4 });

  main = gsap.timeline({ defaults: { ease: 'power3.out' } });
  main
    .fromTo(bg, { scale: 1.7, filter: 'blur(16px) brightness(2.4)' }, { scale: 1.08, filter: 'blur(0px) brightness(1)', duration: 2.4 }, 0)
    .fromTo(fog, { opacity: 0 }, { opacity: 1, duration: 2 }, 0.4)
    .add(() => !reducedMotion && startWanderingBats(7), 0.8)
    .fromTo(judging, { opacity: 0, letterSpacing: '0.6em' }, { opacity: 1, letterSpacing: getLang() === 'ta' ? '0.04em' : '0.2em', duration: 1 }, 0.7)
    .add(() => {
      thunder();
      flash(0.55, undefined, 0.25);
      gsap.delayedCall(0.18, () => flash(0.35, undefined, 0.5));
    }, 1.6)
    // the idol wakes
    .add(() => {
      impact(1.1);
      shake(screen.querySelector('.hell')!, 16, 0.7);
      const p = idolPoint();
      batSwarm(p.x, p.y, reducedMotion ? 0 : 28);
    }, 2.5)
    .to(eyes, { opacity: 1, scale: 1.8, duration: 0.25, ease: 'power4.out' }, 2.5)
    .to(eyes, { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.4)' }, 2.75)
    .to(judging, { opacity: 0, y: -30, duration: 0.5 }, 3)
    // the tablet rises
    .fromTo(tablet, { opacity: 0, y: 320, rotationX: 35, transformPerspective: 1200 }, { opacity: 1, y: 0, rotationX: 0, duration: 1.2, ease: 'back.out(1.2)' }, 3.1)
    .fromTo(seq, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.18 }, 3.7)
    // the sentence is stamped
    .add(() => {
      bell();
      impact(0.6);
    }, 4.55)
    .fromTo(parts.sentence, { opacity: 0, scale: 2.6, filter: 'blur(12px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power4.in' }, 4.4)
    .add(() => shake(tablet, 8, 0.35), 4.95)
    .set(parts.torment, { opacity: 1 }, 5.1)
    .add(() => void typewriter(parts.torment, d.punishment.torment[getLang()], 0.022), 5.1)
    .fromTo(parts.sealed, { opacity: 0 }, { opacity: 1, duration: 0.8 }, 6.6)
    .fromTo(parts.actions, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 6.9)
    .add(() => {
      if (reducedMotion) return;
      loops.push(
        gsap.to(bg, { scale: 1.13, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.to(eyes, { opacity: 0.55, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.timeline({ repeat: -1, repeatDelay: 7 + Math.random() * 6, delay: 4 }).add(() => {
          thunder();
          flash(0.4, undefined, 0.35);
        }),
      );
    });
  if (reducedMotion) main.timeScale(3);

  const bx = gsap.quickTo(bg, 'x', { duration: 1.6, ease: 'power3.out' });
  const by = gsap.quickTo(bg, 'y', { duration: 1.6, ease: 'power3.out' });
  stopPointer = onPointer((nx, ny) => {
    bx(-nx * 60);
    by(-ny * 18);
  });
}

register('verdict', {
  enter(data) {
    leaving = false;
    current = data as VerdictData;
    gsap.set(screen, { opacity: 1 });
    setBackdrop(asset('hell-realm-small.webp'));
    setEmbers(35);
    shareState('verdict.share');
    run(current);
    // draw the share image while the tablet rises, so it is ready when tapped
    gsap.delayedCall(4, () => void verdictImage()?.catch(() => undefined));
  },
  leave() {
    main?.kill();
    loops.forEach((l) => l.kill());
    loops = [];
    stopPointer?.();
    stopPointer = null;
    stopWanderingBats();
  },
});

tablet.querySelector('[data-action="again"]')!.addEventListener('click', () => {
  if (leaving) return;
  leaving = true;
  gsap.to(screen, { opacity: 0, duration: 0.6, onComplete: () => go('talk', { reset: true }) });
});

onLangChange(() => {
  if (current && !screen.hidden) fill(current, false);
});

// Share the verdict as an image: the phone's share sheet where it can take files,
// otherwise (desktops, older browsers) the image is downloaded. The image is drawn as soon
// as the tablet appears, so a tap can open the share sheet at once (iOS refuses a share
// that starts long after the tap).
type ShareKey = 'verdict.share' | 'verdict.sharing' | 'verdict.saved' | 'verdict.shared' | 'verdict.shareFailed';
const shareBtn = tablet.querySelector<HTMLButtonElement>('[data-action="share"]')!;
const shareLabel = shareBtn.querySelector('span')!;
const shareStatus = tablet.querySelector<HTMLElement>('[data-share-status]')!;
let shareKey: ShareKey = 'verdict.share';
let shareReset = 0;
let sharing = false;
let prepared: { key: string; blob: Promise<Blob> } | null = null;

function shareState(key: ShareKey): void {
  window.clearTimeout(shareReset);
  shareKey = key;
  shareLabel.textContent = t(key);
  shareStatus.textContent = key === 'verdict.share' ? '' : t(key);
  if (key !== 'verdict.share' && key !== 'verdict.sharing') shareReset = window.setTimeout(() => shareState('verdict.share'), 3000);
}

/** The image for the verdict on screen, in the current language; drawn once and kept. */
function verdictImage(): Promise<Blob> | null {
  if (!current) return null;
  const lang = getLang();
  const key = `${current.complaint.caseNo}|${lang}`;
  if (prepared?.key !== key) {
    const blob = drawVerdictImage({ complaint: current.complaint, punishment: current.punishment, lang });
    blob.catch(() => {
      if (prepared?.key === key) prepared = null; // try again on the next press
    });
    prepared = { key, blob };
  }
  return prepared.blob;
}

shareBtn.addEventListener('click', async () => {
  if (!current || sharing) return;
  const d = current;
  const lang = getLang();
  // aria-disabled instead of disabled, so keyboard focus stays on the button
  sharing = true;
  shareBtn.setAttribute('aria-disabled', 'true');
  shareState('verdict.sharing');
  try {
    const blob = await verdictImage()!;
    const file = new File([blob], `anniyan-verdict-${d.complaint.caseNo}.jpg`, { type: 'image/jpeg' });
    const text = t('verdict.shareText', lang).replace('{accused}', d.complaint.accused).replace('{punishment}', d.punishment.name[lang]);
    const touch = matchMedia('(pointer: coarse)').matches;
    if (touch && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'ANNIYAN.COM', text });
        shareState('verdict.shared');
      } catch (e) {
        // closing the share sheet is not a failure
        if ((e as DOMException).name !== 'AbortError') throw e;
        shareState('verdict.share');
      }
    } else {
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      bell();
      shareState('verdict.saved');
    }
  } catch (e) {
    console.error(e);
    shareState('verdict.shareFailed');
  } finally {
    sharing = false;
    shareBtn.removeAttribute('aria-disabled');
  }
});

// the label is set here rather than by data-i18n, so a language switch keeps its state
onLangChange(() => {
  shareLabel.textContent = t(shareKey);
});
