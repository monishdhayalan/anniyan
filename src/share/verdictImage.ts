// Draws a finished verdict as a 1080x1350 portrait image (4:5, shown uncropped by
// WhatsApp, Instagram and most feeds): the idol above, the stone tablet with the
// sentence, the logo below. Everything is drawn from the site's own assets.

import { graphemes } from '../fx/motion';
import { t } from '../i18n/i18n';
import type { Lang } from '../i18n/strings';
import type { Complaint } from '../api/complaints';
import type { Punishment } from '../data/court';
import { asset } from '../asset';

const W = 1080;
const H = 1350;

/** The site's palette, read from the :root tokens in main.css. */
function palette() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string): string => css.getPropertyValue(name).trim();
  return { void: v('--c-void'), mist: v('--c-mist'), bone: v('--c-bone'), stoneText: v('--c-stone-text'), rgbGlow: v('--rgb-glow'), rgbEmerald: v('--rgb-emerald') };
}

function fonts(lang: Lang): { display: string; body: string } {
  return lang === 'ta'
    ? { display: "'Noto Serif Tamil', serif", body: "'Noto Serif Tamil', serif" }
    : { display: "'Cinzel', serif", body: "'EB Garamond', serif" };
}
const fontFor = (text: string, latin: string): string => (/[\u0B80-\u0BFF]/.test(text) ? "'Noto Serif Tamil', serif" : latin);

function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

/** A small seeded random, so the same case always gets the same embers. */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Break text into at most maxLines lines that fit width; the last one ends in … if cut. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= width || !line) {
      line = test;
      continue;
    }
    lines.push(line);
    line = words[i];
    if (lines.length === maxLines) {
      line = '';
      lines[maxLines - 1] = ellipsis(ctx, `${lines[maxLines - 1]} ${words.slice(i).join(' ')}`, width);
      break;
    }
  }
  if (line) lines.push(lines.length === maxLines ? '' : line);
  return lines.filter(Boolean).map((l) => (ctx.measureText(l).width > width ? ellipsis(ctx, l, width) : l));
}

function ellipsis(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  const g = graphemes(text);
  while (g.length && ctx.measureText(`${g.join('')}…`).width > width) g.pop();
  return `${g.join('').trimEnd()}…`;
}

function spaced(ctx: CanvasRenderingContext2D, px: number): void {
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
}

export interface VerdictImageInput {
  complaint: Complaint;
  punishment: Punishment;
  lang: Lang;
}

export async function drawVerdictImage({ complaint, punishment, lang }: VerdictImageInput): Promise<Blob> {
  const C = palette();
  const other: Lang = lang === 'en' ? 'ta' : 'en';
  const f = fonts(lang);
  const [realm, tablet, logo] = await Promise.all([
    loadImage(asset('hell-realm.webp')),
    loadImage(asset('stone-tablet.webp')),
    loadImage(asset('logo.webp')),
    document.fonts.load(`700 80px ${f.display}`, punishment.name[lang]),
    document.fonts.load(`400 30px ${f.body}`, complaint.crime + complaint.accused),
    document.fonts.load(`italic 400 24px ${f.body}`, t('verdict.sealed', lang)),
    document.fonts.load("400 28px 'Noto Serif Tamil'", punishment.name.ta + complaint.accused + complaint.crime),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // the realm, with the idol centred in the upper part
  ctx.fillStyle = C.void;
  ctx.fillRect(0, 0, W, H);
  const rh = 1150;
  const rw = (realm.width / realm.height) * rh;
  const rx = (W - rw) / 2;
  ctx.drawImage(realm, rx, -40, rw, rh);
  const fade = ctx.createLinearGradient(0, 560, 0, H);
  fade.addColorStop(0, 'rgba(2, 8, 3, 0)');
  fade.addColorStop(0.45, 'rgba(2, 8, 3, 0.85)'); // --c-void, fading in
  fade.addColorStop(1, C.void);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, H);

  // the idol's eyes, awake
  ctx.globalCompositeOperation = 'lighter';
  for (const ex of [0.485, 0.517]) {
    const x = rx + ex * rw;
    const y = -40 + 0.224 * rh;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 46);
    g.addColorStop(0, 'rgba(255, 255, 210, 1)');
    g.addColorStop(0.25, 'rgba(231, 255, 138, 0.85)');
    g.addColorStop(1, 'rgba(160, 255, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 46, y - 46, 92, 92);
  }

  // embers, the same for the same case
  const rand = seeded(complaint.caseNo);
  for (let i = 0; i < 70; i++) {
    const x = rand() * W;
    const y = 200 + rand() * (H - 200);
    const r = 1.5 + rand() * 4;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, `rgba(${C.rgbGlow}, ${0.5 + rand() * 0.5})`);
    g.addColorStop(1, `rgba(${C.rgbEmerald}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  }
  ctx.globalCompositeOperation = 'source-over';

  // the tablet
  const tb = { x: 30, y: 430, w: 1020, h: 790 };
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.drawImage(tablet, tb.x, tb.y, tb.w, tb.h);
  ctx.restore();

  const cx = W / 2;
  const inner = tb.w * 0.76;
  const ta = lang === 'ta';
  let y = tb.y + 118;

  const glowText = (text: string, x: number, yy: number, color: string, blur: number): void => {
    ctx.save();
    ctx.shadowColor = `rgba(${C.rgbEmerald}, 0.75)`;
    ctx.shadowBlur = blur;
    ctx.fillStyle = color;
    ctx.fillText(text, x, yy);
    ctx.restore();
  };
  const label = (key: Parameters<typeof t>[0], yy: number): void => {
    ctx.font = `600 ${ta ? 19 : 20}px ${f.display}`;
    spaced(ctx, ta ? 1 : 5);
    ctx.fillStyle = `rgba(${C.rgbGlow}, 0.8)`;
    ctx.fillText(t(key, lang).toUpperCase(), cx, yy);
    spaced(ctx, 0);
  };

  // title and case number
  ctx.font = `700 ${ta ? 46 : 54}px ${f.display}`;
  spaced(ctx, ta ? 2 : 8);
  glowText(t('verdict.title', lang).toUpperCase(), cx, y, C.mist, 22);
  spaced(ctx, 0);
  y += 46;
  ctx.font = `400 ${ta ? 20 : 22}px ${f.body}`;
  spaced(ctx, 3);
  ctx.fillStyle = C.stoneText;
  ctx.fillText(`${t('verdict.case', lang).toUpperCase()}  ${complaint.caseNo}`, cx, y);
  spaced(ctx, 0);

  // the accused and the crime
  y += 56;
  label('verdict.accused', y);
  y += 40;
  ctx.font = `600 32px ${fontFor(complaint.accused, f.body)}`;
  ctx.fillStyle = C.bone;
  ctx.fillText(ellipsis(ctx, complaint.accused, inner), cx, y);
  y += 46;
  label('verdict.crime', y);
  ctx.font = `italic 400 ${ta ? 23 : 26}px ${fontFor(complaint.crime, f.body)}`;
  ctx.fillStyle = C.stoneText;
  for (const line of wrap(ctx, complaint.crime, inner, 2)) {
    y += 36;
    ctx.fillText(line, cx, y);
  }

  // the sentence
  y += 58;
  label('verdict.sentence', y);
  y += ta ? 78 : 84;
  let size = ta ? 60 : 80;
  ctx.font = `700 ${size}px ${f.display}`;
  while (ctx.measureText(punishment.name[lang]).width > inner && size > 36) ctx.font = `700 ${(size -= 4)}px ${f.display}`;
  glowText(punishment.name[lang], cx, y, C.mist, 30);
  y += 42;
  ctx.font = `600 26px ${fontFor(punishment.name[other], "'Cinzel', serif")}`;
  ctx.fillStyle = `rgba(${C.rgbGlow}, 0.75)`;
  ctx.fillText(punishment.name[other], cx, y);

  y += 22;
  ctx.font = `400 ${ta ? 22 : 26}px ${f.body}`;
  ctx.fillStyle = C.stoneText;
  for (const line of wrap(ctx, punishment.torment[lang], inner, 4)) {
    y += ta ? 38 : 36;
    ctx.fillText(line, cx, y);
  }
  y += 44;
  ctx.font = `italic 400 ${ta ? 19 : 22}px ${f.body}`;
  ctx.fillStyle = `rgba(${C.rgbGlow}, 0.8)`;
  ctx.fillText(ellipsis(ctx, t('verdict.sealed', lang), inner), cx, y);

  // the logo
  const lw = 440;
  const lh = (logo.height / logo.width) * lw;
  ctx.drawImage(logo, cx - lw / 2, H - lh - 40, lw, lh);
  ctx.font = `italic 400 ${ta ? 17 : 20}px ${f.body}`;
  ctx.fillStyle = `rgba(${C.rgbGlow}, 0.6)`;
  ctx.fillText(t('verdict.fantasy', lang), cx, H - 22);

  return new Promise((resolve, reject) =>
    // JPEG: a fifth of the PNG's size, and messaging apps recompress images anyway
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The canvas could not be saved.'))), 'image/jpeg', 0.9),
  );
}
