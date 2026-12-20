import { gsap } from 'gsap';
import { getLang, onLangChange, t } from './i18n/i18n';
import { laws, punishments } from './data/court';
import { complaints } from './api/complaints';
import { currentScreen, go } from './router';
import { tick, whoosh } from './fx/audio';
import { focusTalkbox } from './screens/talk';
import { reducedMotion } from './fx/motion';

export type PanelName = 'welcome' | 'laws' | 'punishments' | 'complaints';

const layer = document.querySelector<HTMLElement>('.panel-layer')!;
const scrim = layer.querySelector<HTMLElement>('.panel-scrim')!;
const panel = layer.querySelector<HTMLElement>('.panel')!;
const body = layer.querySelector<HTMLElement>('.panel__body')!;
const closeBtn = layer.querySelector<HTMLButtonElement>('.panel__close')!;
const navButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.court-nav [data-panel]'));

let open: PanelName | null = null;
let opener: HTMLElement | null = null;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function title(key: Parameters<typeof t>[0]): HTMLElement {
  return el('h2', { id: 'panel-title', className: 'tablet__title', textContent: t(key) });
}

function stoneButton(label: string, onClick: () => void, quiet = false): HTMLButtonElement {
  const b = el('button', { type: 'button', className: quiet ? 'stone-button stone-button--quiet' : 'stone-button' }, el('span', { textContent: label }));
  b.addEventListener('click', onClick);
  return b;
}

/** Close the panel and bring the user to the talk box, from wherever they are. */
function startComplaint(): void {
  closePanel();
  if (currentScreen() === 'talk') setTimeout(focusTalkbox, 350);
  else go('talk', { reset: true });
}

async function render(name: PanelName): Promise<void> {
  const lang = getLang();
  const nodes: Node[] = [];
  if (name === 'welcome') {
    nodes.push(
      title('welcome.title'),
      el('p', { className: 'panel__text', textContent: t('welcome.body') }),
      el('ol', { className: 'panel__steps' }, ...(['welcome.how1', 'welcome.how2', 'welcome.how3'] as const).map((k) => el('li', { textContent: t(k) }))),
      el('p', { className: 'panel__note', textContent: t('welcome.note') }),
      el(
        'div',
        { className: 'tablet__actions' },
        stoneButton(t('welcome.start'), startComplaint),
        stoneButton(t('welcome.gate'), () => {
          closePanel();
          go('wait');
        }, true),
      ),
    );
  } else if (name === 'laws') {
    nodes.push(
      title('laws.title'),
      el('p', { className: 'panel__intro', textContent: t('laws.intro') }),
      el(
        'ol',
        { className: 'entries entries--laws' },
        ...laws.map((law, i) =>
          el('li', { className: 'entry' }, el('span', { className: 'entry__num', textContent: toNumeral(i + 1) }), el('div', {}, el('h3', { textContent: law.title[lang] }), el('p', { textContent: law.text[lang] }))),
        ),
      ),
    );
  } else if (name === 'punishments') {
    const other = lang === 'en' ? 'ta' : 'en';
    nodes.push(
      title('punishments.title'),
      el('p', { className: 'panel__intro', textContent: t('punishments.intro') }),
      el(
        'ul',
        { className: 'entries' },
        ...punishments.map((p) =>
          el(
            'li',
            { className: 'entry' },
            el('h3', {}, p.name[lang], el('small', { textContent: p.name[other] })),
            el('p', { className: 'entry__for', textContent: `${t('punishments.for')}: ${p.sin[lang]}` }),
            el('p', { textContent: p.torment[lang] }),
          ),
        ),
      ),
    );
  } else {
    const list = await complaints.list();
    const byId = new Map(punishments.map((p) => [p.id, p]));
    const fmt = new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    nodes.push(title('complaints.title'), el('p', { className: 'panel__intro', textContent: t('complaints.intro') }));
    if (!list.length) {
      nodes.push(el('p', { className: 'panel__empty', textContent: t('complaints.empty') }));
    } else {
      nodes.push(
        el(
          'ul',
          { className: 'complaint-list' },
          ...list.map((c) =>
            el(
              'li',
              { className: 'entry' },
              el('h3', {}, c.accused, el('small', { textContent: byId.get(c.punishmentId)?.name[lang] ?? '' })),
              el('p', { className: 'entry__meta', textContent: `${c.caseNo} · ${fmt.format(new Date(c.filedAt))}` }),
              el('p', { textContent: c.crime }),
            ),
          ),
        ),
      );
    }
    const actions = el('div', { className: 'tablet__actions' }, stoneButton(t('complaints.new'), startComplaint));
    if (list.length) {
      // two steps, in the court's own stone: the first press asks, the second erases
      const erase = stoneButton(t('complaints.clear'), async () => {
        if (erase.dataset.armed !== 'true') {
          erase.dataset.armed = 'true';
          erase.firstElementChild!.textContent = t('complaints.clearConfirm');
          note.textContent = t('complaints.clearWarn');
          return;
        }
        await complaints.clear();
        await render('complaints');
        closeBtn.focus({ preventScroll: true });
      }, true);
      const note = el('p', { className: 'panel__note', role: 'status' } as Partial<HTMLParagraphElement>);
      actions.append(erase);
      nodes.push(note);
    }
    nodes.push(actions);
  }
  if (open !== name) return; // a different panel was opened meanwhile
  body.replaceChildren(...nodes);
  body.scrollTop = 0;
}

function toNumeral(n: number): string {
  return getLang() === 'ta' ? (['௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯'][n - 1] ?? String(n)) : ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n - 1] ?? String(n);
}

export async function openPanel(name: PanelName, from?: HTMLElement): Promise<void> {
  const wasOpen = open !== null;
  open = name;
  if (!wasOpen) opener = from ?? (document.activeElement as HTMLElement | null);
  navButtons.forEach((b) => b.setAttribute('aria-current', String(b.dataset.panel === name)));
  await render(name);
  if (open !== name) return;
  layer.hidden = false;
  setBackgroundInert(true);
  tick(0.6);
  if (!wasOpen) {
    whoosh(0.7);
    gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(panel, { opacity: 0, y: 80, scale: 0.86, rotationX: 18, transformPerspective: 1400 }, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: 0.7, ease: 'back.out(1.3)' });
  }
  const items = body.querySelectorAll('.tablet__title, .panel__intro, .panel__text, .panel__steps, .entry, .panel__note, .panel__empty, .tablet__actions');
  gsap.fromTo(items, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, stagger: reducedMotion ? 0 : 0.05, delay: wasOpen ? 0 : 0.2, ease: 'power2.out' });
  closeBtn.focus({ preventScroll: true });
}

export function closePanel(): void {
  if (!open) return;
  open = null;
  navButtons.forEach((b) => b.removeAttribute('aria-current'));
  gsap.to(scrim, { opacity: 0, duration: 0.3 });
  gsap.to(panel, {
    opacity: 0,
    y: 60,
    scale: 0.92,
    duration: 0.3,
    ease: 'power2.in',
    onComplete: () => {
      if (!open) layer.hidden = true;
    },
  });
  setBackgroundInert(false);
  // give focus back to what opened the panel, unless that is no longer on screen
  if (opener && opener.isConnected && opener.getClientRects().length && !opener.closest('[hidden], [inert]')) opener.focus({ preventScroll: true });
  opener = null;
}

/** While a panel is open, nothing behind it can be reached (the corner controls stay usable). */
function setBackgroundInert(on: boolean): void {
  document.querySelectorAll<HTMLElement>('.stage > .screen, .stage > .court-nav').forEach((el) => (el.inert = on));
}

export function initPanels(): void {
  document.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-panel], [data-action="close-panel"]');
    if (!target) return;
    if (target.dataset.action === 'close-panel') closePanel();
    else void openPanel(target.dataset.panel as PanelName, target);
  });
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') closePanel();
    if (e.key === 'Tab') {
      // keep focus inside the open tablet
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])'));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  onLangChange(() => {
    if (open) void render(open);
  });
  // a screen change (a transition finishing, the gate) closes any open panel
  document.addEventListener('screenchange', () => closePanel());
}
