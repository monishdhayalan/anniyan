import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/eb-garamond/400.css';
import '@fontsource/eb-garamond/400-italic.css';
import '@fontsource/noto-serif-tamil/400.css';
import '@fontsource/noto-serif-tamil/600.css';
import './styles/main.css';

import { getLang, initI18n, onLangChange, setLang, t } from './i18n/i18n';
import { initStage } from './stage';
import { initEmbers } from './fx/embers';
import { isSoundOn, onSoundChange, setSound, startAudio } from './fx/audio';
import { go } from './router';
import { initPanels } from './panels';
// each screen registers itself with the router
import './screens/wait';
import './screens/loading';
import './screens/talk';
import './screens/verdict';

initI18n();
initStage();
initEmbers();
initPanels();

// corner controls: language and sound, reachable on every screen
const langBtn = document.querySelector<HTMLButtonElement>('[data-action="lang"]')!;
const soundBtn = document.querySelector<HTMLButtonElement>('[data-action="sound"]')!;
const soundLabel = soundBtn.querySelector<HTMLElement>('.sound-label')!;

function syncSound(): void {
  soundBtn.setAttribute('aria-pressed', String(isSoundOn()));
  soundLabel.textContent = t('sound.label');
}

// the language button's name is its visible word, marked with that word's language
function syncLangButton(): void {
  langBtn.querySelector('span')!.lang = getLang() === 'en' ? 'ta' : 'en';
}

langBtn.addEventListener('click', () => setLang(getLang() === 'en' ? 'ta' : 'en'));
soundBtn.addEventListener('click', () => {
  startAudio();
  setSound(!isSoundOn());
});
onSoundChange(syncSound);
onLangChange(syncSound);
onLangChange(syncLangButton);
syncSound();
syncLangButton();

// Development only: open a screen directly with #loading or #talk in the address.
const jump = import.meta.env.DEV ? location.hash.slice(1) : '';
go(jump === 'loading' || jump === 'talk' ? jump : 'wait');
