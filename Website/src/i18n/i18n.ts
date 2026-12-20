import { strings, type Lang, type StringKey } from './strings';

// Tamil must carry every English key: this fails to compile if one is missing.
const _complete: Record<StringKey, string> = strings.ta;
void _complete;

const STORAGE_KEY = 'anniyan.lang';
const listeners = new Set<(lang: Lang) => void>();

let current: Lang = (localStorage.getItem(STORAGE_KEY) as Lang | null) ?? 'en';
if (current !== 'en' && current !== 'ta') current = 'en';

export const getLang = (): Lang => current;

export function t(key: StringKey, lang: Lang = current): string {
  return strings[lang][key];
}

/** Fill every [data-i18n] text and [data-i18n-attr="attr:key;attr:key"] attribute under root. */
export function applyTranslations(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n as StringKey);
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach((el) => {
    for (const pair of (el.dataset.i18nAttr ?? '').split(';')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), t(key.trim() as StringKey));
    }
  });
}

export function setLang(lang: Lang): void {
  current = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  applyTranslations();
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn: (lang: Lang) => void): void {
  listeners.add(fn);
}

export function initI18n(): void {
  document.documentElement.lang = current;
  applyTranslations();
}
