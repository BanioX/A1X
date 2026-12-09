// Sprache: Deutsch ist der Quelltext, andere Sprachen übersetzen ihn (src/lang/*.ts, Schlüssel = deutscher Text).
// Fehlt eine Übersetzung, bleibt der deutsche Text. Die Wahl gilt je Gerät, nicht im Spielstand.
// Stand der Übersetzung: node scripts/i18n.mjs
import { CAL, CLASSES, EVOS, MECHS, SKILLS, WEAPONS } from './arsenal';
import { COMPS } from './companions';
import { CHIPS } from './chips';
import { FOES } from './foes';
import { MODS } from './mods';
import { THEMES } from './themes';
import { BODIES, ELEMS, HOME, KIND_NAME } from './cosmos';
import { EN, EN_DEMO } from './lang/en';
import { DEMO } from './demo';

export type Lang = 'de' | 'en';
export const LANGS: { id: Lang; name: string }[] = [
  { id: 'de', name: 'Deutsch' },
  { id: 'en', name: 'English' },
];
const DICT: Record<Lang, Record<string, string>> = { de: {}, en: DEMO ? { ...EN, ...EN_DEMO } : EN };
const KEY = 'a1x-lang';
/** Erst wenn Englisch vollständig ist (Release), folgt die erste Wahl der Gerätesprache. Bis dahin Deutsch, ausser man wählt selbst. */
export const AUTO_LANG = false;

function detect(): Lang {
  try {
    const s = localStorage.getItem(KEY);
    if (s === 'de' || s === 'en') return s;
  } catch {
    /* ohne Speicher: Standard */
  }
  if (!AUTO_LANG) return 'de';
  return /^de\b/i.test(typeof navigator === 'undefined' ? 'de' : navigator.language) ? 'de' : 'en';
}

export let lang: Lang = detect();

/** Text in der gewählten Sprache; {name} wird aus vars ersetzt */
export function t(de: string, vars?: Record<string, string | number>): string {
  let s = DICT[lang][de] ?? de;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
  return s;
}

/** Felder in Datentabellen übersetzen (Namen, Kurztexte). Läuft einmal beim Start, ein Sprachwechsel lädt neu. */
function local<T extends object>(list: Iterable<T>, keys: (keyof T)[]): void {
  for (const o of list)
    for (const k of keys) {
      const v = o[k];
      if (typeof v === 'string') (o as Record<keyof T, unknown>)[k] = t(v);
    }
}
function localizeData(): void {
  local(Object.values(MECHS), ['name']);
  local(Object.values(WEAPONS), ['name']);
  local(CLASSES, ['name']);
  local(EVOS, ['name']);
  local(Object.values(SKILLS), ['name', 'info']);
  local(Object.values(CAL), ['name', 'what']);
  local(Object.values(COMPS), ['name']);
  local(Object.values(CHIPS), ['name', 'up', 'down']);
  local(Object.values(FOES), ['name']);
  local(Object.values(MODS), ['name']);
  local(THEMES, ['world']);
}

/** Sternenkatalog: eigene Datei, nur geladen, wenn nicht Deutsch gewählt ist */
async function localizeCosmos(): Promise<void> {
  const { EN_COSMOS, EN_KIND, EN_ELEMS } = await import('./lang/en-cosmos');
  for (const b of [HOME, ...BODIES]) Object.assign(b, EN_COSMOS[b.id]);
  Object.assign(KIND_NAME, EN_KIND);
  Object.assign(ELEMS, EN_ELEMS);
}

/** feste Texte im HTML: data-t setzt den Text, data-ta das aria-label (Wert = deutscher Text) */
export function applyStatic(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t!)));
  root.querySelectorAll<HTMLElement>('[data-ta]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.ta!)));
}

/** beim Start: Daten und feste Texte in die gewählte Sprache */
export function initLang(): void {
  document.documentElement.lang = lang;
  if (lang !== 'de') {
    localizeData();
    void localizeCosmos();
  }
  applyStatic();
}

/** Sprache wechseln: speichern und neu laden, damit alle Texte neu entstehen */
export function setLang(l: Lang): void {
  if (l === lang) return;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* ohne Speicher nur für diese Sitzung */
  }
  reloadQuiet();
}

/** Neu laden, ohne dass das ganze Intro wieder läuft (Sprachwahl, neue Version): index.html zeigt dann nur kurz das
 *  stille Zeichen, bis das Spiel steht. Der Merker gilt nur für dieses eine Neuladen. */
export function reloadQuiet(): void {
  try {
    sessionStorage.setItem('a1x-intro-skip', '1');
  } catch {
    /* ohne Speicher läuft das Intro eben wieder, antippen überspringt es */
  }
  location.reload();
}
