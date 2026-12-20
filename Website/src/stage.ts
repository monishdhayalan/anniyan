// Scales the fixed-size stage to the window: 1920x1080 in landscape, 1080x1920 in portrait.

const stage = document.getElementById('stage') as HTMLElement;
const backdrop = document.querySelector<HTMLElement>('.backdrop')!;

export let isPortrait = false;
let scale = 1;

export function fitStage(): void {
  // the visible area: innerWidth can be inflated on phones by content wider than the screen
  const w = window.visualViewport?.width ?? document.documentElement.clientWidth;
  const h = window.visualViewport?.height ?? document.documentElement.clientHeight;
  isPortrait = h > w * 1.1;
  const sw = isPortrait ? 1080 : 1920;
  const sh = isPortrait ? 1920 : 1080;
  scale = Math.min(w / sw, h / sh);
  stage.classList.toggle('is-portrait', isPortrait);
  stage.style.setProperty('--stage-w', `${sw}px`);
  stage.style.setProperty('--stage-h', `${sh}px`);
  stage.style.setProperty('--scale', String(scale));
}

/** Convert a pointer position in the window to stage pixels. */
export function toStage(clientX: number, clientY: number): { x: number; y: number } {
  const r = stage.getBoundingClientRect();
  return { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale };
}

export function setBackdrop(url: string): void {
  backdrop.style.backgroundImage = `url(${url})`;
}

export function initStage(): void {
  fitStage();
  window.addEventListener('resize', fitStage);
  window.visualViewport?.addEventListener('resize', fitStage);
}

export { stage };
