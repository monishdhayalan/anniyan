import { stage } from './stage';

export type ScreenName = 'wait' | 'loading' | 'talk' | 'verdict';

export interface Screen {
  enter(data?: unknown): void;
  leave?(): void;
}

const screens = new Map<ScreenName, Screen>();
let current: ScreenName | null = null;
const nav = document.querySelector<HTMLElement>('.court-nav')!;

/** Make the side chambers unusable, e.g. while a transition is running. */
export function lockNav(locked: boolean): void {
  nav.inert = locked;
}

export function register(name: ScreenName, screen: Screen): void {
  screens.set(name, screen);
}

export const currentScreen = (): ScreenName | null => current;

export function go(name: ScreenName, data?: unknown): void {
  if (current) screens.get(current)?.leave?.();
  stage.querySelectorAll<HTMLElement>('.screen').forEach((el) => {
    const on = el.dataset.screen === name;
    el.hidden = !on;
    el.classList.toggle('is-active', on);
  });
  stage.dataset.screen = name;
  nav.hidden = !(name === 'loading' || name === 'talk');
  nav.classList.toggle('is-locked', name === 'loading');
  nav.inert = name === 'loading'; // shown but unusable while loading, for every kind of input
  current = name;
  document.dispatchEvent(new CustomEvent('screenchange', { detail: name }));
  screens.get(name)!.enter(data);
}
