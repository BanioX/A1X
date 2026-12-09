// Navigation: Sternenkarte im Hangar (Route, Abstecher, Logbuch je Ort), Elemententafel, Grundsätze und die Ankunft am Ziel.
// Die Daten stehen in cosmos.ts, hier entsteht nur die Anzeige.
import './nav.css';
import { BODIES, BODY, EDGE, ELEMS, HOME, KIND_NAME, PSE, address, discoverCr, discoverFrags, elemsFound, nextMain, psePos, stageEnd, type Body } from './cosmos';
import { DEMO, DEMO_ROOMS } from './demo';
import { t } from './i18n';
import { icon } from './icons';
import { save } from './meta';

/** 16 eigene Zeichen für Sprungadressen */
const GLYPHS = [
  'M3 13L8 3l5 10',
  'M3 4h10M8 4v9',
  'M3 9a5 5 0 0 1 10 0M8 9v5',
  'M3 3l10 10M13 3L3 13',
  'M8 2v12M3 7l5-5 5 5',
  'M3 13V4l5 5 5-5v9',
  'M4 3v10h9',
  'M2 8h12M5 4L2 8l3 4M11 4l3 4-3 4',
  'M8 2l5 4-2 8H5L3 6z',
  'M3 14l5-6 5 6M8 8V2',
  'M3 3h10v10H3zM3 8h10',
  'M2 11c2-8 10-8 12 0M8 5V2',
  'M4 2v12M12 2v12M4 8h8',
  'M3 4l5 9 5-9M5 4h6',
  'M8 2v4M8 10v4M2 8h4M10 8h4',
  'M3 13c0-6 4-10 10-10M8 13c0-3 2-5 5-5',
];
const glyphs = (id: string): string =>
  `<div class="adr" aria-label="${t('Sprungadresse')}">${address(id)
    .map((g) => `<svg viewBox="0 0 16 16"><path d="${GLYPHS[g]}"/></svg>`)
    .join('')}</div>`;

type St = 'here' | 'found' | 'open' | 'lock';
const isFound = (b: Body): boolean => b === HOME || save.found.includes(b.id);
const stOf = (b: Body): St => (b.id === save.at ? 'here' : isFound(b) ? 'found' : isFound(BODY[b.from] ?? HOME) ? 'open' : 'lock');
/** Demo: nur Ziele innerhalb der Demo-Sektoren */
const allowed = (b: Body): boolean => !DEMO || stageEnd(b) < DEMO_ROOMS;
const canGo = (b: Body | undefined): b is Body => !!b && b !== HOME && stOf(b) !== 'lock' && allowed(b);
const kind = (b: Body): string => KIND_NAME[b.kind];
const stage = (b: Body): string => t('Etappe {n}', { n: b.tier + 1 });

/** gewählter Eintrag der Karte */
let sel = '';
export function navPick(id: string): void {
  if (BODY[id]) sel = id;
}
/** nach einem Lauf: Auswahl zurück auf den nächsten Schritt */
export function navReset(): void {
  sel = '';
}
/** Ziel für den Start-Knopf: der gewählte Ort, sonst das nächste unentdeckte Ziel der Hauptroute */
export function navDest(): Body {
  const b = BODY[sel];
  if (canGo(b)) return b;
  const n = nextMain(save.found);
  if (canGo(n)) return n;
  const here = BODY[save.at];
  if (canGo(here)) return here;
  return [...BODIES].reverse().find((x) => x.main && canGo(x)) ?? BODIES[0]!;
}

const dot = (b: Body): string => `<i class="orb k-${b.kind}" style="--c:${b.c}"></i>`;

/** Logbuch-Eintrag oder Vorschau eines Ziels */
function detail(b: Body, dest: Body): string {
  const st = stOf(b);
  const tag = st === 'here' ? t('Du bist hier') : b === HOME ? t('Heimat') : st === 'found' ? t('Entdeckt') : st === 'open' ? t('Neues Ziel') : t('Gesperrt');
  let h = `<h3>${b.name}<small>${kind(b)} · ${tag}</small></h3><p class="dim">${b.dist}</p>`;
  if (b !== HOME) h += glyphs(b.id);
  if (isFound(b)) {
    h += `<div class="dsheet">${b.data.map(([k, v]) => `<span>${k}<b>${v}</b></span>`).join('')}</div>`;
    h += `<ul class="facts">${b.facts.map((f) => `<li>${f}</li>`).join('')}</ul>`;
    if (b.law) h += `<div class="law"><b>${b.law[0]}</b>${b.law[1]}</div>`;
    if (b.elems?.length) h += `<div class="els">${b.elems.map((e) => `<abbr title="${ELEMS[e] ?? e}">${e}</abbr>`).join('')}</div>`;
    h += `<p class="dim">${t(b.kind === 'sonde' ? 'Gebaut von' : 'Entdeckung')}: ${b.found}</p>`;
    if (b.visit) h += `<p class="dim">${t('Besuche')}: ${b.visit}</p>`;
  } else if (st === 'open') {
    h += `<p>${t('{stage}: vier Sektoren voller Sonden, am Ende ein Wächter. Dahinter öffnet sich das Wurmloch.', { stage: stage(b) })}</p>`;
    h += `<p class="dim">${t('Erste Ankunft: +{cr} Credits, +{fr} Fragmente. Das Datenblatt kommt mit der Ankunft ins Logbuch.', { cr: discoverCr(b), fr: discoverFrags(b) })}</p>`;
    if (!allowed(b)) h += `<p class="dim">${icon('lock')} ${t('Im vollen Spiel')}</p>`;
  } else h += `<p class="dim">${icon('lock')} ${t('Erst {name} erreichen.', { name: BODY[b.from]?.name ?? '' })}</p>`;
  if (b !== dest) h += `<p class="dim">${t('Nächster Start')}: ${dest.name}</p>`;
  return `<div class="nav-d" style="--c:${b.c}">${h}</div>`;
}

/** Knoten auf der Karte */
function node(b: Body, show: Body, main: boolean): string {
  const st = stOf(b);
  const cls = `nd ${main ? 'main' : 'side'} ${st}${b === show ? ' sel' : ''}`;
  const sub = main ? `<small>${kind(b)}${b === HOME ? '' : ` · ${stage(b)}`}</small>` : '';
  const mark = st === 'here' ? `<em>${t('hier')}</em>` : st === 'open' ? `<em>${t('neu')}</em>` : st === 'lock' ? icon('lock') : '';
  return `<button class="${cls}" data-dest="${b.id}" style="--c:${b.c}">${dot(b)}<span><b>${b.name}</b>${sub}</span>${mark}</button>`;
}

/** Route von der Erde nach aussen: je Stufe das Ziel der Hauptroute, daneben die Abstecher. Der gewählte Ort klappt darunter auf. */
function route(show: Body, dest: Body): string {
  const open = (b: Body): string => (b === show ? detail(b, dest) : '');
  const mains = BODIES.filter((b) => b.main);
  // sichtbar bis eine Stufe hinter dem fernsten erreichbaren Ziel
  const far = Math.max(0, ...BODIES.filter((b) => stOf(b) !== 'lock').map((b) => b.tier));
  let h = `<div class="route"><div class="route-row">${node(HOME, show, true)}${open(HOME)}</div>`;
  for (const m of mains) {
    if (m.tier > far + 1) break;
    const sides = BODIES.filter((b) => !b.main && b.tier === m.tier);
    h += `<div class="route-row">${node(m, show, true)}${open(m)}${sides.length ? `<div class="sides">${sides.map((s) => node(s, show, false)).join('')}</div>` : ''}${sides.map(open).join('')}</div>`;
    if (m.id === EDGE && m.tier < far + 1) h += `<div class="route-edge">${t('Rand des Sonnensystems')}</div>`;
  }
  const rest = mains.filter((m) => m.tier > far + 1).length;
  if (rest) h += `<p class="dim route-more">${t('Dahinter warten {n} weitere Etappen, bis ins Zentrum der Milchstrasse.', { n: rest })}</p>`;
  return h + '</div>';
}

/** Elemententafel: das ganze Periodensystem, hell ist, was an entdeckten Orten nachgewiesen ist */
function table(): string {
  const have = new Set(elemsFound(save.found));
  const cells = PSE.map((s, i) => {
    const [r, c] = psePos(i + 1);
    const known = s in ELEMS;
    return `<i class="${have.has(s) ? 'on' : known ? 'kn' : ''}" style="grid-area:${r}/${c}"${have.has(s) ? ` title="${ELEMS[s]}"` : ''}>${have.has(s) ? s : ''}</i>`;
  }).join('');
  const names = [...have].map((e) => `${e} ${ELEMS[e]}`).join(' · ');
  return `<div class="card"><h2>${icon('frag')} ${t('Elemente')}<small>${have.size} / ${Object.keys(ELEMS).length}</small></h2><div class="pse">${cells}</div><p class="dim">${names}</p><p class="dim">${t('Jeder neue Ort zeigt, woraus er besteht. Die Tafel füllt sich mit der Reise.')}</p></div>`;
}

/** Grundsätze aus Physik und Mathematik: einer je Ort, antippen öffnet den Ort */
function laws(): string {
  const all = [HOME, ...BODIES].filter((b) => b.law);
  const got = all.filter(isFound);
  return `<div class="card"><h2>${icon('star')} ${t('Grundsätze')}<small>${got.length} / ${all.length}</small></h2><div class="lawlist">${got.map((b) => `<button class="ghost" data-dest="${b.id}">${b.law![0]}<small>${b.name}</small></button>`).join('')}</div></div>`;
}

/** Reiter „Karte“: gewählter Ort, Route, Sammlung */
export function navTab(): string {
  const dest = navDest();
  const show = BODY[sel] ?? dest;
  const here = BODY[save.at] ?? HOME;
  const head = `<div class="card nav-h"><h2>${icon('map')} ${t('Sternenkarte')}<small>${t('{n} / {all} Orte', { n: save.found.length, all: BODIES.length })}</small></h2><p class="dim">${t('Raststätte')}: <b>${here.name}</b>. ${t('Wähle ein Ziel und brich auf. Unterwegs warten die Schwärme.')}</p>${route(show, dest)}</div>`;
  return head + (DEMO ? '' : table() + laws());
}

// ---------- Ankunft ----------
export interface Arrival {
  id: string;
  first: boolean;
  cr: number;
  frags: number;
}
/** Wohin es von hier weitergeht: das nächste Ziel der Hauptroute, dazu bis zu drei unentdeckte Abstecher, nahe zuerst */
function onward(b: Body): Body[] {
  const out: Body[] = [];
  const nm = nextMain(save.found) ?? [...BODIES].reverse().find((x) => x.main);
  if (canGo(nm)) out.push(nm);
  const sides = BODIES.filter((s) => !s.main && !isFound(s) && canGo(s)).sort((x, y) => Number(y.from === b.id) - Number(x.from === b.id) || Math.abs(x.tier - b.tier) - Math.abs(y.tier - b.tier));
  return out.concat(sides.slice(0, 3));
}

let box: HTMLElement | null = null;
export const arrivalUp = (): boolean => !!box && !box.hidden;
export function arrivalHide(): void {
  if (box) box.hidden = true;
}
/** Ankunft zeigen. pick bekommt das nächste Ziel oder null für Rasten. */
export function arrivalShow(a: Arrival, pick: (dest: string | null) => void): void {
  const b = BODY[a.id];
  if (!b) return pick(null);
  if (!box) {
    box = document.createElement('div');
    box.id = 'arrive';
    document.getElementById('game')!.appendChild(box);
  }
  const next = onward(b);
  box.style.setProperty('--c', b.c);
  box.innerHTML = `<div class="abox">
    <small class="top">${t('Ankunft')} · ${stage(b)}</small>
    <h1>${b.name}</h1>
    <p class="k">${kind(b)} · ${b.dist}</p>
    ${glyphs(b.id)}
    ${a.first ? `<p class="new">${t('Neu im Logbuch')} · +${a.cr} ${t('Credits')} · +${a.frags} ${t(a.frags === 1 ? 'Fragment' : 'Fragmente')}</p>` : ''}
    <div class="dsheet">${b.data.map(([k, v]) => `<span>${k}<b>${v}</b></span>`).join('')}</div>
    <ul class="facts">${b.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
    ${b.law ? `<div class="law"><b>${b.law[0]}</b>${b.law[1]}</div>` : ''}
    <div class="btns">
      ${next.map((n, i) => `<button data-go="${n.id}" class="${i ? '' : 'first'}" style="--c:${n.c}">${dot(n)}<span><b>${t(n.main ? 'Weiter: {name}' : 'Abstecher: {name}', { name: n.name })}</b><small>${kind(n)} · ${stage(n)}${isFound(n) ? '' : ` · ${t('neu')}`}</small></span></button>`).join('')}
      <button data-rest="1" class="rest"><span><b>${t('Rasten')}</b><small>${t('Raststätte {name}: Hangar, volle Reparatur. Module und Sterne enden hier.', { name: b.name })}</small></span></button>
    </div>
    ${next.length ? `<p class="hint">${t('Weiterreisen behält Module, Sterne und den Stand deines Lebens.')}</p>` : ''}
  </div>`;
  box.hidden = false;
  box.scrollTop = 0;
  // kurz gesperrt: ein Tipp vom Feuerknopf landet sonst auf einem Knopf
  const at = performance.now() + 500;
  box.onclick = (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!btn || performance.now() < at) return;
    arrivalHide();
    pick(btn.dataset.go ?? null);
  };
}
