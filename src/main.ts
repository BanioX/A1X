import { Game, today } from './game';
import { PICK_NAME } from './loot';
import { Input } from './input';
import { buildModels } from './models';
import { PixelRenderer } from './render2';
import { MiniMap } from './minimap';
import { AUG_COST, BP, CAL, CLASSES, EVOS, EXT_LVL, FORMS, KILL_DMG, MAX_LVL, MECHS, MECH_LVL, PLAYER, RARE, SKILLS, WEAPONS, ammoPrice, formOf, formRare, isEvo, rangeK, rareOf, upgradePrice, STAR, calVal, type CalId, type MechId, type SkillId, type WeaponId } from './arsenal';
import { MODES, MODE_NAME, OPUS, ORB_IDS, ORBS, REACTS, orbCost, type CastMode, type OrbId } from './orbs';
import {
  adminFill,
  orbLv,
  spellLv,
  spellLvSet,
  adminGive,
  adminUnlock,
  type AdminGive,
  augOf,
  bossesBeaten,
  buyAmmo,
  buyMech,
  giftOpen,
  giftReady,
  buyMechLvl,
  buyUp,
  buyWeapon,
  buyable,
  capNow,
  claim,
  equip,
  equipped,
  exportSave,
  importSave,
  ml,
  packSize,
  paintOwned,
  pilot,
  FEATS_SHOWN,
  featDone,
  featGot,
  featOpen,
  featProgress,
  claimAll,
  collection,
  mechOpen,
  setTitle,
  titleNow,
  titlesOwned,
  relicLvl,
  reqOf,
  save,
  setAug,
  setOc,
  setPaint,
  skillUp,
  spFree,
  store,
  maxSave,
  upgrade,
  upl,
  wipe,
  wl,
  heatLv,
  heatNow,
  heatOpen,
  setHeat,
  mastInfo,
  buyComp,
  buyComp2,
  canComp,
  canComp2,
  compLv,
  setComp,
  CAL_IDS,
  calLv,
  calOpen,
  calUp,
  canCal,
  buyChip,
  canChip,
  setChip,
  demoAmmo,
  demoReset,
} from './meta';
import { DEMO } from './demo';
import { demoEndShow, initTitle, titleHide, titleShow, titleSub, titleUp } from './title';
import { CHIPS, CHIP_IDS, type ChipId } from './chips';
import { LANGS, initLang, lang, reloadQuiet, setLang, t, type Lang } from './i18n';
import { COMPS, COMP_IDS, COMP_MAX, COMP_SLOT2, compCd, compCost, type CompId } from './companions';
import { MAST_PERK, MASTERY, mastReward } from './mastery';
import { ANOMALY, bossKind, isDuel, isMini, miniKind } from './gen';
import { FOES } from './foes';
import { OC_MAX, UPGRADES, UP_IDS, ocHp, ocLoot, upPrice, type UpId } from './workshop';
import { FEATS, GROUPS, featFor, type Feat, type FeatGroup } from './feats';
import { PAINTS, applyPaint } from './paints';
import { icon, type IconId } from './icons';
import { initAudio, sfx } from './sfx';
import { orbCss, orbPreload } from './orbart';
import { SelfBar } from './selfbar';
import { initPlatform } from './platform';
import { RELIC_MAX, THEMES } from './themes';
import { MODS, type ModId } from './mods';
import { HEAT, HEAT_IDS, HEAT_K, HEAT_MAX, type HeatId } from './heat';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// Bildrate: 60 oder 30 (Akku sparen), je Gerät gespeichert
let fpsCap = 60;
try {
  if (localStorage.getItem('a1x-fps') === '30') fpsCap = 30;
} catch {
  /* ohne Speicher */
}
// Joystick: fest unten links (Standard) oder unter dem Daumen
let joyFixed = true;
try {
  if (localStorage.getItem('a1x-joy') === 'free') joyFixed = false;
} catch {
  /* ohne Speicher */
}
/** Auf dem Server liegt eine neuere Version */
let updateReady = false;

// Fehler sichtbar machen: auf dem Handy gibt es keine Konsole
// Antippen schliesst die Meldung; jede Meldung erscheint nur einmal.
const err = $('err');
const seen = new Set<string>();
const showErr = (m: string) => {
  if (seen.has(m) || seen.size > 8) return;
  seen.add(m);
  err.hidden = false;
  err.textContent += m + '\n';
};
err.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  err.hidden = true;
  err.textContent = '';
});
window.addEventListener('error', (e) => {
  // „Script error.“ ohne Datei kommt von fremden Skripten (Browser-Erweiterung, In-App-Browser), nicht vom Spiel
  if (!e.filename || e.message === 'Script error.') return;
  const at = `${e.filename.split('/').pop()}:${e.lineno}:${e.colno}`;
  const stack = e.error instanceof Error && e.error.stack ? '\n' + e.error.stack.split('\n').slice(0, 4).join('\n') : '';
  showErr(`${e.message} (${at})${stack}`);
});
window.addEventListener('unhandledrejection', (e) => showErr(`Promise: ${String(e.reason)}`));

initLang();
initPlatform();
applyPaint(save.paint);
const game = new Game(buildModels());
const cv = $<HTMLCanvasElement>('cv');
const renderer = new PixelRenderer(cv, 2);
renderer.fit();
new ResizeObserver(() => renderer.fit()).observe(cv);
const input = new Input($('joyzone'), cv, $('joy'), $('knob'), { fire: $('bFire'), shield: $('bShield'), dash: $('bDash'), ult: $('bUlt'), comp: $('bComp') });
input.setFixed(joyFixed);
const mini = new MiniMap($<HTMLCanvasElement>('mm'));

document.querySelectorAll<HTMLElement>('[data-ic]').forEach((el) => (el.innerHTML = icon(el.dataset.ic as IconId)));

// Pause: hält das Spiel an; von dort weiter oder Runde beenden
let paused = false;
const menu = $('menu');
function pause(on: boolean): void {
  if (on && (game.phase !== 'play' || !hangar.hidden || titleUp())) return;
  paused = on;
  menu.hidden = !on;
  if (on) menu.querySelector<HTMLElement>('#menuInfo')!.textContent = `Raum ${game.roomIndex + 1} · ${game.room?.name ?? ''}`;
}
$('bMenu').addEventListener('click', () => pause(true));
$('mGo').addEventListener('click', () => pause(false));
$('mEnd').addEventListener('click', () => {
  pause(false);
  game.endRun();
});
const typing = (e: Event) => (e.target as HTMLElement | null)?.tagName === 'INPUT';
addEventListener('keydown', (e) => {
  if (typing(e)) {
    if (e.code === 'Enter' && (e.target as HTMLInputElement).id === 'code') void tryAdmin((e.target as HTMLInputElement).value);
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') pause(!paused);
});
// App im Hintergrund: automatisch anhalten
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true);
});
$('dashIc').innerHTML = icon('dash');

// ---------- Handy: langes Drücken, Doppeltipp und Zwei-Finger-Zoom sperren ----------
const block = (e: Event) => {
  if (e.cancelable && !typing(e)) e.preventDefault();
};
for (const ev of ['contextmenu', 'selectstart', 'dragstart', 'dblclick', 'gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(ev, block, { passive: false });
}
document.addEventListener('touchmove', (e) => e.touches.length > 1 && block(e), { passive: false });

// ---------- Waffenleiste: 9 Slots in einer Linie ----------
const wbar = $('wbar');
// bei Silver ist die Leiste aus: dann unter Ring-Knopf und Wirkstufe
const placeBoss = () => (renderer.bossTop = Math.max(wbar.getBoundingClientRect().bottom, $('bRing').getBoundingClientRect().bottom));
addEventListener('resize', placeBoss);
new ResizeObserver(placeBoss).observe(wbar);
const wbtn: HTMLButtonElement[] = [];
for (let i = 0; i < 9; i++) {
  const b = document.createElement('button');
  b.innerHTML = `<u>${i + 1}</u><i></i><small></small><em></em><b></b>`;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    input.pick(i);
  });
  wbar.appendChild(b);
  wbtn.push(b);
}

// ---------- Silver: Ringmenü mit Zauberkugeln und Waffen ----------
const ring = $('ring'),
  ringCirc = $('ringCirc'),
  ringInfo = $('ringInfo'),
  bRing = $('bRing');
// Zauberbuch (Selbst-Zauber) und Wirkstufe oben links: src/selfbar.ts
const sbar = new SelfBar(game, $('game'), $('btns'));
let ringSel: OrbId = 'fire';
const lastMode: Partial<Record<OrbId, CastMode>> = {};
/** --oc: Kugelfarbe für Schein und Punkte; --ot: aufgehellt für Schrift (dunkle Kugeln wie Erde bleiben lesbar) */
const orbStyle = (id: OrbId) => `--oc:${ORBS[id].c.join(',')};--ot:${ORBS[id].c.map((v) => Math.round(v + (255 - v) * 0.35)).join(',')}`;
/** Kugel mit ihrem Zeichen (Bild kommt aus orbCss) */
const orbI = (id: OrbId) => `<i class="orbi" data-o="${id}" style="${orbStyle(id)}"></i>`;
// Zeichen der Kugeln als CSS, Sprites fürs Spiel vorladen
document.head.insertAdjacentHTML('beforeend', `<style>${orbCss()}</style>`);
orbPreload();
const dots = (L: number, mx: number) => Array.from({ length: mx }, (_, i) => `<s class="${i < L ? 'on' : ''}"></s>`).join('');
/** Stufe 2 und 3 einer Wirkweise: gewählte hell, gefundene aber abgewählte halb, kommende gedämpft */
const lvList = (id: OrbId, m: CastMode, L: number, own: number): string => {
  const up = ORBS[id].up?.[m];
  return up ? `<ul class="lvs">${up.map((u, i) => `<li class="${L >= i + 2 ? 'on' : own >= i + 2 ? 'got' : ''}"><i>${i + 2}</i>${t(u)}</li>`).join('')}</ul>` : '';
};
/** Wirkstufe der aktuellen Kugel eins weiter: 1, 2, 3, wieder 1 */
function lvCycle(id: OrbId): void {
  const own = orbLv(id);
  if (own < 2) return;
  const L = spellLv(id);
  spellLvSet(id, L >= own ? 1 : L + 1);
  sfx.click();
}
/** Reaktionen dieser Kugel: Partner-Kugel und Name */
const reactLine = (id: OrbId): string => {
  const items: string[] = [];
  for (const r of REACTS) {
    const partner = r.a === id ? r.b : r.b === id || r.b === '*' ? r.a : null;
    if (!partner || partner === id) continue;
    const any = partner === '*';
    items.push(`<span title="${t(r.info)}">${any ? '<i class="orbi" data-o="any" style="--oc:255,255,255"></i>' : orbI(partner)}${any ? t('jede Kugel') : t(ORBS[partner].name)}: <b>${t(r.name)}</b></span>`);
  }
  return `<div class="rreact"><small>${t('Reaktionen auf demselben Ziel')}</small>${items.join('')}</div>`;
};
function ringShow(on: boolean): void {
  if (on && (game.phase !== 'play' || !game.silver() || paused || !hangar.hidden)) return;
  game.ringOpen = on;
  ring.hidden = !on;
  if (on) {
    ringSel = game.spell?.o ?? (orbLv(ringSel) ? ringSel : (ORB_IDS.find((o) => orbLv(o) > 0) ?? 'fire'));
    drawRing();
  }
}
function drawRing(): void {
  const cur = game.spell;
  const orbs = ORB_IDS.map((id, k) => {
    const L = orbLv(id),
      O = ORBS[id];
    return `<button class="rorb ${L ? '' : 'off'} ${id === ringSel ? 'sel' : ''} ${cur?.o === id ? 'cur' : ''}" data-orb="${id}" style="--a:${-90 + k * 45}deg;${orbStyle(id)}"><i data-o="${id}"></i><b>${t(O.name)}</b><span class="dots">${dots(L, O.max)}</span></button>`;
  }).join('');
  ringCirc.innerHTML = `${orbs}<div class="rcen">${icon('ult')}<small>${game.opus() ? t(OPUS.name) : t('Zeit steht fast still')}</small></div>`;
  const own = orbLv(ringSel),
    L = own ? spellLv(ringSel) : 0,
    O = ORBS[ringSel];
  const lm = lastMode[ringSel] ?? (cur?.o === ringSel && cur.m !== 'self' ? cur.m : 'foe');
  // Wirkstufe: jede gefundene Stufe ist wählbar, tiefere kosten weniger Mana
  const lvSel =
    O.max > 1
      ? `<div class="rlv"><small>${t('Wirkstufe')}</small>${Array.from({ length: O.max }, (_, i) => `<button data-lv="${i + 1}" class="${i + 1 === L ? 'on' : i + 1 > own ? 'off' : ''}">${i + 1}</button>`).join('')}<em>${t('tiefer = weniger Mana')}</em></div>`
      : '';
  ringInfo.setAttribute('style', orbStyle(ringSel));
  ringInfo.innerHTML = own
    ? `<h3>${orbI(ringSel)}${t(O.name)} <small>${t('Stufe')} ${own} / ${O.max}</small></h3>${lvSel}
      <div class="rmodes">${MODES.map((m) =>
        // Feuerknopf: Gegner oder Fläche; Selbst wirkt direkt aus dem Zauberbuch
        m === 'self'
          ? `<div class="rself"><b>${t(MODE_NAME[m])}</b><em>${orbCost(ringSel, m, L)} Mana</em><small>${t(O[m])}</small><small class="rhint">${t('Knopf im Zauberbuch unten rechts')}</small></div>`
          : `<button data-mode="${m}" class="${m === lm ? 'on' : ''}"><b>${t(MODE_NAME[m])}</b><em>${orbCost(ringSel, m, L)} Mana</em><small>${t(O[m])}</small>${lvList(ringSel, m, L, own)}</button>`,
      ).join('')}</div>${reactLine(ringSel)}`
    : `<h3 class="off">${t(O.name)}</h3><p class="dim">${t('Noch nicht gefunden. Bosse, Wächter und Rivalen bringen Kugeln und Stufen.')}</p>`;
}
ring.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const b = (e.target as HTMLElement).closest('button');
  if (!b) {
    if (e.target === ring) ringShow(false);
    return;
  }
  const d = b.dataset;
  if (d.orb) {
    ringSel = d.orb as OrbId;
    drawRing();
  } else if (d.lv) {
    if (Number(d.lv) <= orbLv(ringSel)) {
      spellLvSet(ringSel, Number(d.lv));
      sfx.click();
      drawRing();
    }
  } else if (d.mode && orbLv(ringSel)) {
    lastMode[ringSel] = d.mode as CastMode;
    game.useSpell(ringSel, d.mode as CastMode);
    ringShow(false);
  }
});
bRing.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  ringShow(!game.ringOpen);
});
// Rechner: V oder rechte Maustaste öffnet den Ring; offen wählen 1 bis 8 die Kugel mit der zuletzt genutzten Wirkweise, geschlossen wirken sie
// den Selbst-Zauber; X wechselt die Wirkstufe
addEventListener(
  'keydown',
  (e) => {
    if (typing(e) || !game.silver() || game.phase !== 'play') return;
    if (e.code === 'KeyV') {
      ringShow(!game.ringOpen);
      e.preventDefault();
      return;
    }
    if (e.code === 'KeyX') {
      const o = game.ringOpen ? ringSel : game.spell?.o;
      if (o) lvCycle(o);
      if (game.ringOpen) drawRing();
      e.preventDefault();
      return;
    }
    if (!game.ringOpen) {
      // geschlossen: 1 bis 8 wirken den Selbst-Zauber am selben Platz im Zauberbuch
      const k = /^Digit([1-8])$/.exec(e.code);
      const o = k && ORB_IDS.filter((x) => orbLv(x) > 0)[Number(k[1]) - 1];
      if (o) {
        game.castSelf(o);
        e.preventDefault();
      }
      return;
    }
    const n = /^Digit([1-8])$/.exec(e.code);
    if (n) {
      const id = ORB_IDS[Number(n[1]) - 1]!;
      if (orbLv(id)) {
        game.useSpell(id, lastMode[id] ?? 'foe');
        ringShow(false);
      }
      e.stopImmediatePropagation();
      e.preventDefault();
    } else if (e.code === 'Escape') {
      ringShow(false);
      e.stopImmediatePropagation();
    }
  },
  true,
);
for (const el of ['cv', 'joyzone'])
  $(el).addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button === 2 && game.silver()) ringShow(!game.ringOpen);
  });

// ---------- Anzeige im Spiel ----------
const shown: Record<string, string> = {};
function set(id: string, v: string, prop: 'text' | 'width' | 'html' = 'text'): void {
  if (shown[id + prop] === v) return;
  shown[id + prop] = v;
  if (prop === 'text') $(id).textContent = v;
  else if (prop === 'html') $(id).innerHTML = v;
  else $(id).style.width = v;
}
const fmt = (n: number) => (n >= 100000 ? `${Math.floor(n / 1000)}k` : n >= 10000 ? `${(n / 1000).toFixed(1)}k` : String(Math.floor(n)));
const CR = icon('credit', 'cr'),
  FR = icon('frag', 'fr'),
  BPI = icon('bp', 'bp');
/** Farbe und Schild einer Seltenheit */
const rc = (k: number): string => RARE[k]!.c;
const rtag = (k: number): string => `<span class="rt" style="--rc:${rc(k)}">${RARE[k]!.name}</span>`;

function hud(): void {
  const h = game.hero,
    r = game.room;
  if (!r) return;
  set('roomName', r.boss ? r.name.toUpperCase() : `RAUM ${game.roomIndex + 1}`);
  const an = ANOMALY[r.anomaly];
  // Druck vom Spielleiter: Stufe 1 bis 3 neben dem Raumnamen
  const pl = Math.floor(game.pressure() / 0.5 + 1e-6);
  const rv = r.duel ? game.rival() : null;
  set('path', `${r.boss ? 'Boss' : r.duel ? `Duell${rv?.rv ? `: ${MECHS[rv.rv.mech].name}` : ''}` : r.mini ? `Wächter: ${FOES[r.mini].name}` : an.name ? an.name : r.name}${pl ? `  ·  Druck ${pl}` : ''}${game.heatP ? `  ·  Härte ${game.heatP}` : ''}`);
  wbar.classList.toggle('jam', h.jam > 0);
  set('life', `${Math.max(0, (h.hp / h.max) * 100)}%`, 'width');
  set('lifeN', `${Math.max(0, Math.ceil(h.hp))}`);
  // Schild (Silver: Bannkreis): Balken und Knopf zeigen Dauer und Abklingzeit
  const shMax = game.shieldDur();
  const shCd = Math.max(4, 12 - 0.6 * save.skills.shield) + shMax;
  set('shieldBar', `${h.shield > 0 ? (h.shield / shMax) * 100 : 100 - (h.shieldCD / shCd) * 100}%`, 'width');
  $('shieldBar').classList.toggle('on', h.shield > 0);
  $('bShield').classList.toggle('cd', h.shield <= 0 && h.shieldCD > 0);
  set('shieldCd', h.shield <= 0 && h.shieldCD > 0 ? String(Math.ceil(h.shieldCD)) : '');
  set('shieldIc', icon(game.silver() ? 'ward' : 'shield'), 'html');
  const id = game.weapon();
  $('heatWrap').hidden = !game.coupled('gatling');
  set('heat', `${game.heat * 100}%`, 'width');
  $('heat').classList.toggle('over', game.overheat);
  set('cr', `${fmt(save.credits)}${CR}`, 'html');
  set('fr', `${save.frags}${FR}`, 'html');
  // Silver: Mana statt Munition, Ringmenü statt Waffenleiste
  const sv = game.silver();
  wbar.hidden = sv;
  bRing.hidden = !sv;
  $('game').classList.toggle('sv', sv);
  sbar.update();
  $('manaWrap').hidden = !sv;
  if (sv) {
    // im Opus zeigt die Leiste das Werk statt Mana
    const op = game.opus();
    $('manaWrap').classList.toggle('opus', op);
    set('mana', `${op ? (game.werk / OPUS.need) * 100 : (game.mana / game.manaMax) * 100}%`, 'width');
    set('manaN', op ? `${OPUS.stages[game.werkStage()]!.name} ${Math.floor((game.werk / OPUS.need) * 100)} %` : String(Math.floor(game.mana)));
    // Wirkweise, Wirkstufe und Kosten stehen in der Leiste neben dem Ring (src/selfbar.ts)
    const sp = game.spell;
    const rk = sp ? sp.o : '-';
    if (bRing.dataset.k !== rk) {
      bRing.dataset.k = rk;
      bRing.setAttribute('style', sp ? orbStyle(sp.o) : '');
      if (sp) $('ringOrb').dataset.o = sp.o;
      else delete $('ringOrb').dataset.o;
    }
    if (game.ringOpen && game.phase !== 'play') ringShow(false);
  }
  set('fireIc', sv ? orbI(game.spell?.o ?? 'fire') : icon(id), 'html');
  // Waffenleiste: Silver hat keine Waffen
  if (!sv)
    for (let i = 0; i < 9; i++) {
    const w = game.slots[i]!,
      L = game.lv(w),
      st = game.starOf(w),
      au = wl(w) ? augOf(w) : 0,
      b = wbtn[i]!;
    const on = game.combo.includes(i);
    const key = `${w}|${L}|${au}|${game.ammo(w)}|${i === game.cur}|${on}|${st}`;
    if (b.dataset.k === key) continue;
    b.dataset.k = key;
    b.querySelector('i')!.innerHTML = L ? icon(w) : icon('lock');
    b.querySelector('small')!.textContent = L ? String(L) : '';
    b.querySelector('b')!.innerHTML = '<s></s>'.repeat(st);
    const am = game.ammo(w);
    b.querySelector('em')!.textContent = L && am !== Infinity ? String(am) : '';
    b.className = `${i === game.cur ? 'cur' : on ? 'on' : ''} ${L ? '' : 'off'} ${L && am === 0 ? 'empty' : ''} ${isEvo(w) ? 'evo' : ''} ${game.loaned(w) && !isEvo(w) ? 'loan' : ''}`;
    b.style.setProperty('--rc', L ? rc(formRare(w, formOf(L, au))) : '');
  }
  const st: string[] = [];
  if (h.over > 0) st.push(`${PICK_NAME.over} ${Math.ceil(h.over)} s`);
  if (h.turbo > 0) st.push(`${PICK_NAME.turbo} ${Math.ceil(h.turbo)} s`);
  if (h.stun > 0) st.push('Betäubt');
  if (h.jam > 0) st.push(`Gestört ${Math.ceil(h.jam)} s`);
  if (h.web > 0) st.push('Im Netz');
  else if (h.slow > 0) st.push('Verlangsamt');
  if (h.burn > 0) st.push('Säure');
  if (h.ult > 0) st.push(`${game.ultName()} ${Math.ceil(h.ult)} s`);
  set('boosts', st.join('  ·  '));
  // Kill-Kombo: Zähler und ablaufende Zeit
  const kl = game.kcLvl();
  set('kc', h.kc >= 3 ? `<b>${h.kc}</b> KOMBO${kl ? ` <em>+${Math.round(kl * KILL_DMG * 100)} %</em>` : ''}` : '', 'html');
  $('kc').style.setProperty('--t', String(Math.max(0, h.kcT / 2.5)));
  // Verwandlung: Ladering, bereit, aktiv
  const uq = h.ult > 0 ? h.ult / h.ultMax : h.ultCD > 0 ? 1 - h.ultCD / h.ultCDMax : 1;
  const ub = $('bUlt');
  ub.style.setProperty('--q', uq.toFixed(3));
  ub.classList.toggle('ready', h.ult <= 0 && h.ultCD <= 0);
  ub.classList.toggle('act', h.ult > 0);
  set('ultCd', h.ult <= 0 && h.ultCD > 0 ? String(Math.ceil(h.ultCD)) : '');
  // Begleiter auf Platz 1: Ring in seiner Farbe, Zahl bis bereit
  const c0 = game.comps.find((c) => c.slot === 0);
  const cb = $('bComp');
  cb.hidden = !c0;
  if (c0) {
    if (cb.dataset.id !== c0.id) {
      cb.dataset.id = c0.id;
      cb.style.setProperty('--cc', COMPS[c0.id].c.join(', '));
      set('compIc', icon(c0.id), 'html');
    }
    cb.style.setProperty('--q', (1 - c0.cd / c0.max).toFixed(3));
    cb.classList.toggle('ready', c0.cd <= 0);
    set('compCd', c0.cd > 0 ? String(Math.ceil(c0.cd)) : '');
  }
  // Restliche Gegner: hilft, die letzten zu finden
  const left = game.foes.filter((f) => !f.dead && !f.def.loot).length;
  set('left', game.gateOpen ? 'SCHLEUSE OFFEN' : left ? `${left} FEIND${left === 1 ? '' : 'E'}` : '');
  $('left').classList.toggle('open', game.gateOpen);
  set('msg', game.msg.text);
  $('msg').classList.toggle('on', game.msg.t > 0);
  $('dead').classList.toggle('on', game.phase === 'dead');
  if (game.phase === 'debrief' && hangar.hidden && !titleUp()) {
    if (DEMO && game.demoDone) demoEnd();
    else openHangar(true);
  }
}

// ---------- Hangar ----------
const hangar = $('hangar'),
  hBody = $('hBody');
type Tab = 'run' | 'mech' | 'wpn' | 'shop' | 'skill' | 'quest' | 'set';
let tab: Tab = 'run';
let startAt = 0;
let lastRun: typeof game.run | null = null;
let testRoom = 0;
let daily = false;
/** Kurz nach dem Öffnen nimmt der Hangar keine Klicks an: ein schneller zweiter Tipp auf den Titel
 *  (oder auf den Feuerknopf, wenn der Lauf endet) landet sonst auf einem Tab oder Knopf darunter */
let hangarAt = 0;
hangar.addEventListener(
  'click',
  (e) => {
    if (performance.now() >= hangarAt) return;
    e.stopPropagation();
    e.preventDefault();
  },
  true,
);

function openHangar(after: boolean): void {
  titleHide();
  hangarAt = performance.now() + 300;
  if (after) {
    lastRun = { ...game.run, mods: { ...game.run.mods } };
    tab = 'run';
  }
  input.reset();
  game.preview();
  hangar.hidden = false;
  $('game').classList.add('hangar');
  if (!save.mechs.length) tab = 'mech';
  renderHangar();
}
function startRun(): void {
  if (!save.mechs.length) return;
  // Demo: immer ab Raum 1, kein Tageslauf, Munition wieder voll
  if (DEMO) {
    startAt = testRoom = 0;
    daily = false;
    demoAmmo();
  }
  initAudio();
  input.reset();
  titleHide();
  hangar.hidden = true;
  $('game').classList.remove('hangar');
  game.startRun(testRoom > 0 ? testRoom - 1 : startAt, daily);
  daily = false;
  requestAnimationFrame(placeBoss);
  try {
    void document.documentElement.requestFullscreen?.().catch(() => undefined);
  } catch {
    /* nicht überall erlaubt */
  }
}
$('go').addEventListener('click', startRun);
document.querySelectorAll<HTMLButtonElement>('#tabs button').forEach((b) =>
  b.addEventListener('click', () => {
    if (!save.mechs.length) return;
    tab = b.dataset.tab as Tab;
    sfx.click();
    renderHangar();
  }),
);

// Einstellungen: Knopf oben rechts. Dort auch der Geheimcode (oder Adresse mit #admin=CODE öffnen).
$('bSet').addEventListener('click', () => {
  if (!save.mechs.length) return;
  tab = tab === 'set' ? 'run' : 'set';
  sfx.click();
  renderHangar();
});

// ---------- Titel ----------
/** Einstellungen vom Titel aus: der Hangar zeigt nur die Einstellungen, Zurück führt zum Titel */
let setOnly = false;
/** Titel zeigen: Spielanzeige aus, Hangar zu */
function toTitle(): void {
  setOnly = false;
  hangar.classList.remove('setonly');
  hangar.hidden = true;
  if (tab === 'set') tab = 'run';
  $('game').classList.add('hangar');
  input.reset();
  titleShow();
}
function openSettings(): void {
  titleHide();
  hangarAt = performance.now() + 300;
  setOnly = true;
  tab = 'set';
  hangar.classList.add('setonly');
  hangar.hidden = false;
  $('game').classList.add('hangar');
  renderHangar();
  hBody.scrollTop = 0;
  // Tasten und Gamepad bedient weiter der Titel: B, Escape und Rücktaste führen zurück
  titleSub(hangar, () => {
    sfx.click();
    toTitle();
  });
}
$('bHome').addEventListener('click', () => {
  sfx.click();
  toTitle();
});
$('hBack').addEventListener('click', () => {
  sfx.click();
  toTitle();
});
/** Demo geschafft: Schluss-Seite statt Hangar, dahinter ein ruhiger Raum */
function demoEnd(): void {
  const r = game.run;
  lastRun = { ...r, mods: { ...r.mods } };
  input.reset();
  game.preview();
  $('game').classList.add('hangar');
  sfx.chime();
  demoEndShow({ rooms: r.rooms, kills: r.kills, cr: fmt(r.cr) });
}
initTitle({
  play: () => {
    sfx.click();
    openHangar(false);
  },
  settings: () => {
    sfx.click();
    openSettings();
  },
  again: () => {
    demoReset();
    applyPaint(save.paint);
    startRun();
  },
});
/** Neuladen aus dem Hangar (Sprache, neue Version): danach gleich wieder in den Hangar statt auf den Titel */
const BACK = 'a1x-back';
function markBack(): void {
  try {
    sessionStorage.setItem(BACK, 'hangar');
  } catch {
    /* ohne Speicher: dann eben der Titel */
  }
}
let codeMsg = '';
async function tryAdmin(code: string): Promise<void> {
  const ok = await adminUnlock(code);
  codeMsg = ok ? 'Freigeschaltet: Admin-Werkzeuge.' : 'Dieser Code passt nicht.';
  if (ok) sfx.chime();
  else sfx.click();
  renderHangar();
}
const hashAdmin = DEMO ? null : /admin=([^&]+)/.exec(location.hash);
if (hashAdmin) {
  void tryAdmin(decodeURIComponent(hashAdmin[1]!));
  history.replaceState(null, '', location.pathname + location.search);
}

function renderHangar(): void {
  const p = pilot();
  set('hCr', `${fmt(save.credits)}${CR}`, 'html');
  set('hFr', `${save.frags}${FR}`, 'html');
  set('hBp', `${save.bp}${BPI}`, 'html');
  // Gelber Punkt: dort gibt es gerade etwas abzuholen oder zu kaufen
  const dot: Record<string, boolean> = { ...(DEMO ? {} : buyable()), quest: featOpen().length > 0 };
  const tl = titleNow();
  set('hLv', `${tl ? `${tl} · ` : ''}${t('Pilot')} ${p.lvl}${dot.skill ? ` · ${spFree()} SP` : ''}`);
  document.querySelectorAll<HTMLButtonElement>('#tabs button').forEach((b) => {
    b.classList.toggle('on', b.dataset.tab === tab);
    b.classList.toggle('dot', !!dot[b.dataset.tab ?? '']);
    b.disabled = !save.mechs.length;
  });
  $('bSet').classList.toggle('on', tab === 'set');
  $<HTMLButtonElement>('go').disabled = !save.mechs.length;
  $('go').textContent = t(daily ? 'TAGESLAUF STARTEN' : 'EINSATZ STARTEN');
  const html = { run: runTab, mech: mechTab, wpn: wpnTab, shop: shopTab, skill: skillTab, quest: questTab, set: setTab }[tab]();
  hBody.innerHTML = html;
  if (DEMO) demoLock();
  markBuy();
}

/** Knopf, der Credits, Fragmente, Baupläne oder Skillpunkte ausgibt */
function spends(b: HTMLButtonElement): boolean {
  const d = b.dataset;
  if (d.aug) {
    const [id, k] = d.aug.split(':');
    return !((save.augOwn[id as WeaponId] ?? 0) & Number(k));
  }
  if (d.mech) return !save.mechs.includes(d.mech as MechId);
  return !!(d.buy || d.up || d.ammo || d.mlvl || d.shop || d.skill || d.cal || d.chipbuy || d.comp || d.comp2);
}
/** Demo: Kaufen ist aus, solche Knöpfe zeigen nur einen Hinweis. Volle Pilot-Skills bleiben, wie sie sind. */
function demoLock(): void {
  hBody.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    if (!spends(b)) return;
    const sk = b.dataset.skill as SkillId | undefined;
    if (sk && save.skills[sk] >= SKILLS[sk].max) return;
    b.disabled = true;
    b.classList.add('demo');
    b.innerHTML = `${icon('lock')} ${t('Im vollen Spiel')}`;
  });
}

/** Kauf-Knöpfe, die gerade gehen, gelb; ihre Karte bekommt eine gelbe Eckmarke. Wählen, Ausrüsten und Einsetzen bleiben blau. */
function markBuy(): void {
  hBody.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    if (b.disabled) return;
    const d = b.dataset;
    let buy = !!(d.buy || d.up || d.mlvl || d.shop || d.skill || d.cal || d.chipbuy || d.claim || d.comp || d.comp2 || d.gift);
    if (d.mech) buy = save.mechs.length > 0 && !save.mechs.includes(d.mech as MechId);
    if (d.aug) {
      const [id, k] = d.aug.split(':');
      buy = !((save.augOwn[id as WeaponId] ?? 0) & Number(k));
    }
    if (!buy) return;
    b.classList.add('buy');
    b.closest('.card')?.classList.add('hasbuy');
  });
}

const card = (title: string, body: string, cls = '', side = '') => `<div class="card ${cls}"><h2>${title}${side ? `<small>${side}</small>` : ''}</h2>${body}</div>`;

/** Geschenk an alle (Silver): verpackt mit der Bedingung, nach dem ersten Boss mit „Auspacken“ */
function giftCard(id: MechId): string {
  const m = MECHS[id];
  return giftReady(id)
    ? card(
        `${icon('gift')} ${t('Ein Geschenk für dich')}`,
        `<p><b>${m.name}</b>, ${t('der Zauberer. Kein Mech, sondern ein Mensch mit acht Zauberkugeln statt Waffen und Mana statt Munition. Ein Geschenk an alle, die A1X spielen, kostenlos.')}</p>
        <button data-gift="${id}">${icon('gift')} ${t('Auspacken')}</button>`,
        'mech gift',
      )
    : card(
        `${icon('gift')} ${t('Geschenk')}: ${m.name}`,
        `<p class="dim">${t('Ein Zauberer wartet auf dich, als Geschenk an alle. Besiege den ersten Boss (Raum 5), dann packst du ihn hier aus.')}</p>`,
        'mech gift locked',
      );
}

function runTab(): string {
  let h = '';
  if (lastRun) {
    const r = lastRun;
    const mods = (Object.keys(r.mods) as ModId[]).map((id) => `${MODS[id].name} ${r.mods[id]}`).join(' · ');
    h += card(
      r.daily ? 'Tageslauf beendet' : 'Letzter Einsatz',
      `<div class="stats">
      <span>Räume<b>${r.rooms}</b></span><span>Zerstört<b>${r.kills}</b></span><span>Kisten<b>${r.crates}</b></span>
      <span>Credits<b>+${fmt(r.cr)}</b></span><span>Fragmente<b>+${r.frags}</b></span><span>EXP<b>+${fmt(r.xp)}</b></span></div>
      ${r.bp || r.duels || r.chip ? `<p class="dim">${r.chip ? `Chip: ${CHIPS[r.chip].name}. ` : ''}${r.duels ? `Duelle gewonnen: ${r.duels}. ` : ''}${r.bp ? `Baupläne: +${r.bp}` : ''}</p>` : ''}
      ${mods ? `<p class="dim">Module: ${mods}</p>` : ''}${r.evos ? `<p class="dim">Verschmelzungen: ${r.evos}</p>` : ''}
      ${r.mxp ? `<p class="dim">Meisterschaft: +${fmt(r.mxp)} EP${r.mup.length ? `, Stufe ${r.mup.join(', ')} erreicht` : ''}</p>` : ''}
      <p class="dim">Alles Gesammelte bleibt. Module gelten nur für einen Lauf.</p>`,
      'debrief',
    );
  }
  if (DEMO) return h + demoCard();
  for (const id of Object.keys(MECHS) as MechId[]) if (giftReady(id)) h += giftCard(id);
  // Startpunkte: Raum 1 und der Anfang jedes Abschnitts, dessen Boss besiegt ist
  const starts: number[] = [0];
  for (let b = 5; b <= save.bossBest; b += 5) starts.push(b);
  if (!starts.includes(startAt)) startAt = 0;
  h += card(
    t('Startpunkt'),
    `<div class="chips">${starts.map((s) => `<button data-start="${s}" class="${s === startAt && !testRoom && !daily ? 'on' : ''}">Raum ${s + 1}</button>`).join('')}</div>
    <p class="dim">Besiege den Boss eines Abschnitts (jeder 5. Raum), dann startest du danach.</p>`,
  );
  // Übertaktung
  const oc = save.oc;
  h += card(
    `${icon('bolt')} ${t('Übertaktung')}`,
    `<div class="chips oc">${Array.from({ length: save.ocMax + 1 }, (_, i) => `<button data-oc="${i}" class="${i === oc ? 'on' : ''}">${i}</button>`).join('')}${save.ocMax < OC_MAX ? `<button disabled>${icon('lock')}</button>` : ''}</div>
    <p class="dim">${oc ? `Gegner +${Math.round((ocHp(oc) - 1) * 100)} % Leben, mehr Elite. Beute +${Math.round((ocLoot(oc) - 1) * 100)} %.` : 'Normal.'} Ein Boss-Sieg auf der höchsten Stufe schaltet die nächste frei.</p>`,
    '',
    `${oc} / ${save.ocMax}`,
  );
  h += heatCard();
  h += chipCard();
  // Tageslauf
  const best = save.daily.d === today() ? save.daily.best : 0;
  h += card(
    `${icon('cal')} ${t('Tageslauf')}`,
    `<p class="dim">Heute für alle dieselben Räume. Start in Raum 1.</p><div class="row"><span>Heute bester Raum <b>${best || '–'}</b></span><button data-daily="1" class="${daily ? 'on' : ''}">${daily ? 'gewählt' : 'Wählen'}</button></div>`,
  );
  if (updateReady)
    h =
      card('Neue Version', `<div class="row"><span>Eine neue Version ist bereit.</span><button data-reload="1">Laden</button></div>`) + h;
  return h;
}

/** Demo: was drin ist, was erst das volle Spiel hat, wie der Spielstand funktioniert */
function demoCard(): string {
  return card(
    `${icon('play')} ${t('Demo')}`,
    `<p>${t('Android mit voller Ausrüstung: alle Waffen auf der höchsten Stufe, Werkstatt und Pilot voll, zwei Begleiter. Die Demo geht bis Raum 10, dort wartet der zweite Boss.')}</p>
    <p class="dim">${t('Im vollen Spiel: weitere Mechs und Startpunkte, Übertaktung, Härtegrade, Chips und der Tageslauf.')}</p>
    <p class="dim">${t('Die Demo beginnt bei jedem Aufruf neu. Ein Spielstand aus dem vollen Spiel bleibt unberührt.')}</p>`,
  );
}

/** Chips: eine Regel für den ganzen Lauf, gebaut mit Bauplänen */
function chipCard(): string {
  const rows = CHIP_IDS.map((id) => {
    const c = CHIPS[id],
      own = save.chips.includes(id),
      on = save.chip === id;
    const btn = own
      ? `<button data-chip="${id}" class="${on ? 'on' : ''}">${t(on ? 'im Platz' : 'Einsetzen')}</button>`
      : `<button data-chipbuy="${id}" ${canChip(id) ? '' : 'disabled'}>${t('Bauen')} ${c.bp} ${BPI}</button>`;
    return `<div class="hrow chip ${on ? 'act' : ''} ${own ? '' : 'off'}"><div><b>${c.name}</b><div class="small up">+ ${c.up}</div><div class="small down">− ${c.down}</div></div>${btn}</div>`;
  }).join('');
  return card(
    `${icon('chip')} ${t('Chip')}`,
    `<p class="dim">Eine Regel für den ganzen Lauf: ein Vorteil mit einem Haken. Chips baust du mit Bauplänen, wechseln kostet nichts. Nicht im Tageslauf.</p>${rows}`,
    '',
    save.chip ? CHIPS[save.chip].name : t('leer'),
  );
}

/** Härtegrade: Erschwernisse für mehr Beute, je eine Zeile mit Stufen */
function heatCard(): string {
  const pts = heatNow();
  const rows = HEAT_IDS.map((id) => {
    const d = HEAT[id],
      ok = heatOpen(id),
      l = heatLv(id);
    if (!ok) {
      const f = featFor('heat', id);
      return `<div class="hrow off"><div>${icon('lock')} <b>${d.name}</b><div class="dim small">Erfolg: ${f?.name ?? ''} (${f?.info ?? ''})</div></div></div>`;
    }
    const pips = Array.from({ length: d.max }, (_, i) => `<button data-heat="${id}:${i + 1 === l ? i : i + 1}" class="${i < l ? 'on' : ''}"></button>`).join('');
    return `<div class="hrow ${l ? 'act' : ''}"><div><b>${d.name}</b> <em class="dim small">${d.pts} ${d.pts === 1 ? 'Punkt' : 'Punkte'} je Stufe</em><div class="dim small">${d.info}${d.max > 1 ? ' je Stufe' : ''}</div></div><div class="hpips">${pips}</div></div>`;
  }).join('');
  return card(
    `${icon('skull')} ${t('Härtegrade')}`,
    `<p class="dim">Erschwernisse für mehr Beute: je Härte-Punkt +${Math.round(HEAT_K.loot * 100)} % Credits und EXP. Neue Härtegrade kommen über Erfolge. Nicht im Tageslauf.</p>${rows}
    <p class="dim">Härte <b>${pts}</b> von ${HEAT_MAX}${pts ? `: Beute +${Math.round(HEAT_K.loot * 100 * pts)} %` : ''}. Bester Boss-Sieg mit Härte <b>${save.stats.heat}</b>.</p>`,
    '',
    `${pts}`,
  );
}

/** Einstellungen: Anzeige, Geheimcode, Spielstand, Test, Steuerung */
function setTab(): string {
  let h = card(
    `${icon('sliders')} ${t('Einstellungen')}`,
    `<p class="dim">${t('Gilt nur auf diesem Gerät.')}</p>`,
  );
  h += card(
    `${icon('map')} ${t('Sprache')}`,
    `<div class="chips">${LANGS.map((l) => `<button data-lang="${l.id}" class="${lang === l.id ? 'on' : ''}">${l.name}</button>`).join('')}</div>${lang === 'en' ? `<p class="dim">${t('Englisch ist noch nicht vollständig. Fehlende Texte bleiben deutsch.')}</p>` : ''}`,
  );
  h += card(
    t('Anzeige'),
    `<div class="chips">${[60, 30].map((v) => `<button data-fps="${v}" class="${fpsCap === v ? 'on' : ''}">${v} FPS</button>`).join('')}</div>
    <p class="dim">30 FPS spart Akku und hält das Handy kühler. Wird das Spiel zu langsam, macht es die Pixel automatisch etwas gröber.</p>
    <div class="chips"><button data-joy="fix" class="${joyFixed ? 'on' : ''}">Joystick fest</button><button data-joy="free" class="${joyFixed ? '' : 'on'}">Joystick unter dem Daumen</button></div>`,
  );
  if (!DEMO) h += card(
    `${icon('lock')} Geheimcode`,
    `<p class="dim">${save.admin ? 'Freigeschaltet: Admin-Werkzeuge.' : 'Manche Dinge gibt es nur mit einem Code.'}</p>
    <div class="row code"><input id="code" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Code" aria-label="Geheimcode"><button data-code="1">Freischalten</button></div>
    ${codeMsg ? `<p class="${save.admin ? 'ok' : 'bad'}">${codeMsg}</p>` : ''}`,
  );
  if (!DEMO) h += card(
    'Spielstand',
    `<p class="dim">Als Code sichern und auf einem anderen Gerät laden.</p>
    <div class="row"><button data-save="export">Code kopieren</button><button data-save="import">Code laden</button></div>
    <button class="ghost small" id="wipe">Spielstand löschen</button>`,
  );
  if (!DEMO) h += card(
    'Test',
    `<label class="test">Direkt in Raum <select id="testRoom"><option value="0">aus</option>${Array.from({ length: 60 }, (_, i) => `<option value="${i + 1}" ${testRoom === i + 1 ? 'selected' : ''}>${i + 1}${(i + 1) % 5 === 0 ? ` · ${FOES[bossKind(i)].name}` : isMini(i) ? ` · Wächter ${FOES[miniKind(i)].name}` : isDuel(i) ? ' · Duell' : ''}</option>`).join('')}</select></label>
    ${save.admin ? '<button data-admin="fill">Admin: alles füllen</button>' : ''}`,
  );
  if (save.admin)
    h += card(
      `${icon('lock')} ${t('Admin-Werkzeuge')}`,
      `<p class="dim">${t('Nur zum Testen. Gilt für den gewählten Mech, wo es um einen Mech geht.')}</p>
      <div class="chips">${(
        [
          ['pilot', 'Pilot +1'],
          ['pilot10', 'Pilot +10'],
          ['sp', '+10 Skillpunkte'],
          ['skills', 'Pilot-Skills voll'],
          ['bp', '+5 Baupläne'],
          ['mlvl', 'Mech-Stufe max'],
          ['mast', 'Meisterschaft +5'],
          ['wpn', 'Waffen Stufe 10'],
          ['boss', 'Boss-Fortschritt +5 Räume'],
          ['orb', 'Silver: Kugel finden'],
          ['orbs', 'Silver: alle Kugeln voll'],
        ] as const
      )
        .map(([k, l]) => `<button data-give="${k}">${t(l)}</button>`)
        .join('')}</div>`,
    );
  h += card(
    'Steuerung',
    `<p>Handy: Joystick unten links = fahren (in den Einstellungen unter „Anzeige“ auch unter dem Daumen). Feuerknopf halten = feuern (zielt selbst), halten und ziehen = zielen. Schild-Knopf: 3 s Schild. Leiste oben: Waffe 1–9.</p>
    <p>Rechner: WASD, Maus zielt und feuert, 1–9 Waffe, Q/E wechseln, Leertaste Schild, Shift ausweichen.</p>
    <p>Gamepad: linker Stick fahren, rechter Stick zielen, RT feuern, LB/RB wechseln, A ausweichen, B Schild.</p>
    <p>Kisten leuchten nach Inhalt: <b style="color:#50ff78">grün</b> Reparatur, <b style="color:#ff4637">rot</b> Boost, <b style="color:#4696ff">blau</b> Munition, <b style="color:#be6eff">violett</b> Fragmente. Ohne Leuchten nur Credits.</p>
    <p class="dim">Karte oben rechts antippen: gross. Lange Karten zeigen einen Ausschnitt, der mit dir mitläuft. Im Bosskampf ist sie eingeklappt. Nach dem Säubern zeigen blaue Pfeile den Weg zur Schleuse. Ist länger kein Gegner zu sehen, zeigen rote Pfeile zum nächsten.</p>`,
    'help',
  );
  return h;
}

/** Meisterschaft eines Mechs: Stufe, Fortschritt, nächste Belohnung, Meilensteine */
function mastBlock(id: MechId): string {
  const mi = mastInfo(id),
    max = mi.lvl >= MASTERY.max;
  const say = (l: number): string => {
    const r = mastReward(l);
    return r.paint ? 'Meisterlack' : r.title ? `Titel „${MECHS[id].name}-Meister“` : r.perk === 'stars' ? (MECHS[id].caster ? t('jeder Lauf startet mit einem Manakern') : 'eigene Waffen starten mit 1 Stern') : r.perk === 'ult' ? 'Verwandlung lädt 15 % schneller' : r.cr ? `${fmt(r.cr)} Credits` : `${r.frags} Fragment${r.frags === 1 ? '' : 'e'}`;
  };
  const miles = [MAST_PERK.paint, MAST_PERK.title, MAST_PERK.stars.lvl, MAST_PERK.ult.lvl].map((l) => `<span class="${mi.lvl >= l ? 'on' : ''}">${l}: ${say(l)}</span>`).join('');
  return `<div class="mast"><div class="up"><span>Meisterschaft <b>${mi.lvl}</b></span><div class="bar xp"><i style="width:${max ? 100 : Math.round((100 * mi.cur) / mi.need)}%"></i></div>${max ? '<span class="max">MAX</span>' : `<span class="cap">${fmt(mi.cur)} / ${fmt(mi.need)}</span>`}</div>
    <p class="dim small">${max ? 'Volle Meisterschaft.' : `Nächste Stufe: ${say(mi.lvl + 1)}.`} Erfahrung aus Zerstörungen, geräumten Räumen und Bossen mit diesem Mech.</p><div class="miles">${miles}</div></div>`;
}

function mechTab(): string {
  const first = !save.mechs.length;
  let h = DEMO
    ? card(`${icon('mech')} ${t('Demo')}`, `<p class="dim">${t('In der Demo fährst du Android, voll ausgebaut. Die anderen Mechs gibt es im vollen Spiel.')}</p>`)
    : first
    ? card('Wähle deinen ersten Mech', '<p class="dim">Kostenlos. Die anderen baust du mit Bauplänen.</p>')
    : card(
        `${icon('bp')} ${t('Baupläne')}: ${save.bp}`,
        `<p class="dim">Mechs und Chips baust du mit Bauplänen, nicht mit Credits. Baupläne gibt es nur für Siege: ${BP.boss} für jeden Boss beim ersten Mal, ${BP.duel} für jedes Duell gegen einen Rivalen (beim ersten Mal ${BP.duel + BP.first}), ${BP.core} für den Leitkern. Rivalen sind Mechs, die du noch nicht hast.</p>`,
        'bpinfo',
      );
  for (const id of Object.keys(MECHS) as MechId[]) {
    const m = MECHS[id],
      own = save.mechs.includes(id),
      cur = save.mech === id && own;
    if (DEMO && m.gift) continue;
    if (m.gift && !own) {
      // Geschenk an alle: verpackt, bis der erste Boss fällt, dann zum Auspacken
      if (!first) h += giftCard(id);
      continue;
    }
    const sp = m.uniq.map((w) => `<span class="w" style="color:${rc(rareOf(w))}">${icon(w)} ${WEAPONS[w].name}</span>`).join('');
    const gate = featFor('mech', id);
    const btn = cur
      ? '<button disabled>Im Einsatz</button>'
      : own
        ? `<button data-mech="${id}">Wählen</button>`
        : DEMO
          ? `<p class="gate">${icon('lock')} ${t('Im vollen Spiel')}</p>`
          : !mechOpen(id) && gate
          ? `<p class="gate">${icon('lock')} Erfolg „${gate.name}“: ${gate.info} (${Math.min(gate.need, featProgress(gate))} / ${gate.need})</p>`
          : first
            ? `<button data-mech="${id}">Diesen nehmen</button>`
            : `<button data-mech="${id}" ${save.bp < m.bp ? 'disabled' : ''}>${t('Bauen')} ${m.bp} ${BPI}</button>`;
    // Mech-Stufe: Leben und Tempo, Panzerteile auf Stufe 4 und 8
    const lv = ml(id),
      lp = MECH_LVL.price(lv);
    const lvl = own
      ? `<div class="up mlvl"><span>Stufe <b>${lv}</b></span><div class="pips">${Array.from({ length: MECH_LVL.max }, (_, i) => `<i class="${i < lv ? 'on' : ''} ${i + 1 === 4 || i + 1 === 8 ? 'mile' : ''}"></i>`).join('')}</div>${lv < MECH_LVL.max ? `<button data-mlvl="${id}" ${save.credits < lp ? 'disabled' : ''}>${fmt(lp)} ${CR}</button>` : '<span class="max">MAX</span>'}</div>
        <p class="dim small">Je Stufe +${Math.round(MECH_LVL.hp * 100)} % Leben, +${(MECH_LVL.speed * 100).toFixed(1).replace('.', ',')} % Tempo.${m.caster ? '' : ' Auf Stufe 4 und 8 kommen Panzerteile dazu.'}</p>`
      : '';
    const mast = own ? mastBlock(id) : '';
    let extra = '';
    if (m.caster) {
      // Silver: Zauberkugeln mit Stufen, Mana statt Munition, Ringmenü, Selbst-Knöpfe
      const n = ORB_IDS.filter((o) => orbLv(o) > 0).length;
      extra += `<div class="special orbs"><h3>${icon('ult')} ${t('Zauberkugeln')} <small>${n} / 8</small></h3>
        <p class="dim">${t('Keine Waffen, keine Munition: nur die acht Kugeln und Mana. Der runde Knopf oben links öffnet das Ringmenü (am Rechner V oder rechte Maustaste): Kugel wählen, dann Gegner oder Fläche für den Feuerknopf. Die Selbst-Zauber liegen im Zauberbuch beim Schild, ein Knopf je gefundene Kugel (am Rechner 1 bis 8). Die Wirkstufe wählst du neben dem Ring, wo sonst die Waffen sind (am Rechner X): tiefere Stufen kosten weniger Mana. Bosse, Wächter und Rivalen bringen neue Kugeln und Stufen.')}</p>
        <div class="olist">${ORB_IDS.map((o) => {
          const L = orbLv(o),
            O = ORBS[o];
          return `<div class="orow ${L ? '' : 'off'}" style="${orbStyle(o)}">${orbI(o)}<b>${t(O.name)}</b><span class="dots">${dots(L, O.max)}</span><small>${L ? `${t(O.foe).split(':')[0]} · ${t(O.self).split(':')[0]} · ${t(O.area).split(':')[0]}` : t('nicht gefunden')}</small></div>`;
        }).join('')}</div>
        <p class="dim small">${t('Jede Stufe bringt eine neue Wendung. Zwei verschiedene Kugeln auf demselben Gegner lösen eine Reaktion aus:')}</p>
        <div class="rlist">${REACTS.map((r) => `<span title="${t(r.info)}">${orbI(r.a)}${r.b === '*' ? '' : orbI(r.b)}<b>${t(r.name)}</b><small>${t(r.info)}</small></span>`).join('')}</div>
        <p class="dim small"><b>${t(OPUS.name)}</b>: ${t('Die Verwandlung lässt alle gefundenen Kugeln kreisen, Zaubern kostet nichts und geht im schnellen Takt. Jeder Zauber, jede Reaktion und jeder Abschuss füllt das Werk: Nigredo, Albedo, Rubedo. Voll wird es zum Grossen Werk: jede gefundene Kugel trifft rundum, schwache Gegner werden zu Silber und geben doppelte Credits. Mit allen acht Kugeln wirkt es voll.')}</p></div>`;
    }
    h += `<div class="card mech ${cur ? 'cur' : ''} ${m.gift ? 'gift' : ''}"><h2>${m.name} ${m.gift ? `<em class="uniq">${t('GESCHENK')}</em>` : ''}<small>${m.move}</small></h2><p>${m.info}</p>
      <div class="stats"><span>Leben<b>${Math.round(m.hp * PLAYER.hp * (1 + MECH_LVL.hp * (lv - 1)))}</b></span><span>Tempo<b>${Math.round(m.speed * (1 + MECH_LVL.speed * (lv - 1)))}</b></span><span>${m.caster ? t('Bannkreis') : 'Schild'}<b>${m.shield} s</b></span></div>
      ${m.caster ? `<div class="dim own">${t('Keine Waffen: kämpft nur mit Zauberkugeln')}</div>` : `<div class="dim own">Eigene Waffen (Slot 7, 8, 9): ${sp}</div>`}
      <div class="ult">${icon('ult')}<span><b>Verwandlung: ${m.caster ? t(OPUS.name) : m.ult.name}</b> ${t(m.ult.info)}. ${m.ult.dur} s, alle ${m.ult.cd} s.${m.caster ? '' : ' Die zuvor gewählte Waffe feuert mit.'}</span></div>${lvl}${mast}${extra}${btn}</div>`;
  }
  if (!first) {
    const sw = PAINTS.map((p) => {
      const ok = paintOwned(p.id);
      const how = 'feat' in p.from ? `Erfolg: ${FEATS.find((q) => 'feat' in p.from && q.id === p.from.feat)?.name ?? ''}` : 'mastery' in p.from ? `Meisterschaft ${MAST_PERK.paint} mit ${MECHS[p.from.mastery].name}` : 'product' in p.from ? 'Unterstützer-Paket (später)' : '';
      return `<button class="sw ${save.paint === p.id ? 'on' : ''}" data-paint="${p.id}" ${ok ? '' : 'disabled'} title="${p.name}${ok ? '' : ` · ${how}`}"><i style="background:linear-gradient(135deg,${p.a} 55%,${p.b} 55%)"></i><em style="background:${p.glow}"></em><span>${ok ? p.name : how}</span></button>`;
    }).join('');
    h += card(`${icon('paint')} Lackierung`, `<p class="dim">Nur Optik. Freischalten über Erfolge.</p><div class="swatches">${sw}</div>`);
  }
  return h;
}

/** Eine Waffe im Detail: Stufe, Formen, Augmente, Munition; gesperrt: Bedingungen und Preis */
function weaponBody(id: WeaponId, cap: number): string {
  const w = WEAPONS[id],
    L = wl(id),
    A = augOf(id),
    f = formOf(L, A),
    own = save.augOwn[id] ?? 0;
  if (!L) {
    const R = reqOf(id);
    const list = R.parts.length ? `<ul class="req">${R.parts.map((p) => `<li class="${p.ok ? 'ok' : ''}">${icon(p.ok ? 'ok' : 'lock')} ${p.t}</li>`).join('')}</ul>` : '';
    return `<p>${w.info}</p>${list}<button data-buy="${id}" ${!R.ok || save.credits < w.price ? 'disabled' : ''}>${R.ok ? `Freischalten ${fmt(w.price)} ${CR}` : `gesperrt · ${fmt(w.price)} ${CR}`}</button>`;
  }
  const fr = (k: number) => `style="--rc:${rc(formRare(id, k))}"`;
  const forms = [
    `<li class="${f === 0 ? 'on' : ''}" ${fr(0)}><b>Basis</b> ${rtag(formRare(id, 0))} ${w.info}</li>`,
    `<li class="${f >= 1 ? 'on' : 'lock'}" ${fr(1)}><b>Erweitert</b> ${rtag(formRare(id, 1))} ${L < EXT_LVL ? `(ab Stufe ${EXT_LVL}) ` : ''}${w.ext}</li>`,
    ...w.aug.map((a, k) => `<li class="${A === k + 1 ? 'on' : 'lock'}" ${fr(2)}><b>${a.name}</b> ${rtag(formRare(id, 2))} ${a.info}${L >= MAX_LVL ? `<button data-aug="${id}:${k + 1}" ${A === k + 1 ? 'disabled' : !(own & (k + 1)) && save.frags < AUG_COST ? 'disabled' : ''}>${A === k + 1 ? 'eingesetzt' : own & (k + 1) ? 'einsetzen' : `${AUG_COST} ${FR}`}</button>` : ''}</li>`),
  ].join('');
  const pr = upgradePrice(w, L);
  return `<div class="lvl"><div class="pips">${Array.from({ length: MAX_LVL }, (_, k) => `<i class="${k < L ? 'on' : ''} ${k + 1 === EXT_LVL || k + 1 === MAX_LVL ? 'mile' : ''}"></i>`).join('')}</div>
    ${L >= MAX_LVL ? '<span class="max">MAX</span>' : L >= cap ? `<span class="cap">${icon('lock')} Stufe ${L + 1} nach Boss in Raum ${(bossesBeaten() + 1) * 5}</span>` : `<button data-up="${id}" ${save.credits < pr ? 'disabled' : ''}>Stufe ${L + 1}: ${fmt(pr)} ${CR}</button>`}</div>
    <p class="dim small">Reichweite ${Math.round(rangeK(L) * 100)} %</p>
    <ul class="forms">${forms}</ul>
    ${w.pack ? `<div class="ammo">Munition <b>${save.ammo[id] ?? 0}</b><button data-ammo="${id}" ${save.credits < ammoPrice(w) ? 'disabled' : ''}>+${packSize(id)} für ${ammoPrice(w)} ${CR}</button></div>` : '<div class="ammo dim">unendlich Munition</div>'}`;
}
const wCard = (id: WeaponId, n: number, tag: string, cap: number, extra = ''): string => {
  const L = wl(id),
    f = formOf(L, augOf(id));
  const r = formRare(id, L ? f : 0);
  return `<div class="card wpn ${!L ? 'off' : ''}" style="--rc:${rc(r)}"><h2><u>${n}</u> ${icon(id)} ${WEAPONS[id].name} ${tag}<small>${rtag(r)} ${L ? `${FORMS[f]} · Stufe ${L}` : 'gesperrt'}</small></h2>${weaponBody(id, cap)}${extra}</div>`;
};

function wpnTab(): string {
  const m = MECHS[save.mech];
  const cap = capNow();
  let h = m.caster ? `<p class="dim pad"><b>${t('Silver kämpft ohne Waffen.')}</b> ${t('Die Waffen hier gehören den anderen Mechs.')}</p>` : '';
  h += `<p class="dim pad">Slot 1–6 sind Waffenklassen für alle Mechs. Je Klasse rüstest du eine Waffe aus, später kommen stärkere Varianten dazu.${m.caster ? '' : ` Slot 7–9 sind die eigenen Waffen von ${m.name}.`}</p>
  <p class="dim pad">Im Einsatz feuert immer nur die gewählte Waffe. In der Verwandlung feuert die zuvor gewählte mit${upl('arm') ? ', mit dem Zweitarm immer' : ''}.</p>
  <p class="dim pad">Ab Stufe ${EXT_LVL} erweiterte Form, auf Stufe ${MAX_LVL} ein Augment (${AUG_COST} ${FR}). Die Reichweite wächst mit der Stufe. Höchste Stufe jetzt: <b>${cap}</b>${cap < MAX_LVL ? ` – jeder Boss-Sieg hebt sie um 2 (nächster Boss: Raum ${(bossesBeaten() + 1) * 5})` : ''}.</p>`;
  CLASSES.forEach((c, i) => {
    const cur = equipped(c.id);
    const vars = c.list
      .filter((w) => w !== cur)
      .map((w) => {
        const L = wl(w),
          R = reqOf(w);
        const act = L
          ? `<button data-equip="${w}">Ausrüsten</button>`
          : `<button data-buy="${w}" ${!R.ok || save.credits < WEAPONS[w].price ? 'disabled' : ''}>${R.ok ? `${fmt(WEAPONS[w].price)} ${CR}` : `${icon('lock')} ${fmt(WEAPONS[w].price)} ${CR}`}</button>`;
        const req = !L && !R.ok ? `<span class="dim small">${R.parts.filter((p) => !p.ok).map((p) => p.t).join(' · ')}</span>` : '';
        return `<div class="var ${L ? 'own' : ''}" style="--rc:${rc(rareOf(w))}">${icon(w)}<span><b>${WEAPONS[w].name}</b> ${rtag(rareOf(w))}${L ? ` <em>Stufe ${L}</em>` : ''}<br><span class="dim">${WEAPONS[w].info}</span>${req ? `<br>${req}` : ''}</span>${act}</div>`;
      })
      .join('');
    h += wCard(cur, i + 1, WEAPONS[cur].name === c.name ? '' : `<em class="cls">${c.name}</em>`, cap, vars ? `<div class="vars">${vars}</div>` : '');
  });
  m.uniq.forEach((id, k) => (h += wCard(id, 7 + k, '<em class="uniq">MECH</em>', cap)));
  h += evoCard();
  return h;
}

/** Lauf-Waffen: Sterne, Funde und die Rezepte der Verschmelzungen (entdeckte mit Name und Wirkung) */
function evoCard(): string {
  const m = MECHS[save.mech];
  const mine = (e: (typeof EVOS)[number]) => !Object.values(MECHS).some((k) => k.uniq.includes(e.a)) || m.uniq.includes(e.a);
  const list = EVOS.filter(mine)
    .map((e) => {
      const got = save.evos.includes(e.id);
      return `<div class="var evo ${got ? 'own' : ''}" style="--rc:${rc(RARE.length - 1)}">${icon(e.id)}<span><b>${got ? e.name : '???'}</b> ${got ? rtag(RARE.length - 1) : ''}<br><span class="dim">${WEAPONS[e.a].name} (${STAR.max} Sterne) + ${WEAPONS[e.b].name} (${STAR.need} Sterne)</span>${got ? `<br><span class="dim">${e.info}</span>` : ''}</span></div>`;
    })
    .join('');
  const n = EVOS.filter((e) => save.evos.includes(e.id)).length;
  return `<div class="card wpn"><h2>${icon('star')} Lauf-Waffen<small>${n} / ${EVOS.length} entdeckt</small></h2>
    <p class="dim">Im Einsatz bekommt die gewählte Waffe Sterne, wenn du mit ihr Gegner zerstörst (bis ${STAR.max}). Jeder Stern: +${Math.round(STAR.dmg * 100)} % Schaden, +${Math.round(STAR.rate * 100)} % Feuertempo. Waffenfunde aus Kisten, Elite und Bossen tauschst du durch Drüberlaufen gegen die Waffe ihrer Klasse, auch wenn du sie noch nicht hast. Hat eine Waffe ${STAR.max} Sterne und die Zutat ${STAR.need}, verschmelzen sie beim Räumen des Raums zu einer neuen Waffe, nur für diesen Lauf.</p>
    <div class="vars">${list}</div></div>`;
}

function shopTab(): string {
  let h = `<p class="dim pad">Dauerhaft für alle Mechs. Jede Stufe kostet mehr.</p>`;
  for (const id of UP_IDS) {
    const u = UPGRADES[id],
      l = upl(id),
      pr = upPrice(id, l);
    h += `<div class="card up"><h2>${u.name}<small>${l} / ${u.max}</small></h2><p class="dim">${u.info}</p>
      <div class="lvl"><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div>
      ${l >= u.max ? '<span class="max">MAX</span>' : bossesBeaten() < (u.bosses ?? 0) ? `<span class="cap">${icon('lock')} ab ${u.bosses} Boss-Siegen</span>` : `<button data-shop="${id}" ${save.credits < pr ? 'disabled' : ''}>${fmt(pr)} ${CR}</button>`}</div></div>`;
  }
  return h;
}

function skillTab(): string {
  const p = pilot();
  let h = card(`Pilot ${p.lvl}`, `<div class="bar xp"><i style="width:${(p.cur / p.need) * 100}%"></i></div><p class="dim">${p.cur} / ${p.need} EXP · jede Stufe gibt 1 Skillpunkt. Kisten geben manchmal einen dazu.</p><p>Freie Skillpunkte: <b>${spFree()}</b></p>`);
  h += compCards();
  h += `<h3 class="grp">${t('Pilot-Skills')}</h3>`;
  for (const id of Object.keys(SKILLS) as SkillId[]) {
    const s = SKILLS[id],
      v = save.skills[id];
    h += `<div class="card skill"><h2>${s.name} <small>${v} / ${s.max}</small></h2><p class="dim">${s.info}</p><button data-skill="${id}" ${spFree() < 1 || v >= s.max ? 'disabled' : ''}>+1</button></div>`;
  }
  h += calCards();
  const rel = THEMES.filter((t) => t.relic)
    .map((t) => {
      const lv = relicLvl(t.id);
      return `<div class="relic ${lv ? 'on' : ''}">${icon('relic')}<span><b>${t.relic!.name}</b> <small>${t.world} · Stufe ${lv} / ${RELIC_MAX}</small><br>${t.relic!.info}</span></div>`;
    })
    .join('');
  h += card(`${icon('relic')} ${t('Relikte')}`, `<p class="dim">Jede Welt hat ein Relikt. Es fällt beim Boss am Ende ihres Abschnitts und wirkt dauerhaft.</p><div class="relics">${rel}</div>`);
  return h;
}

/** Prozent mit einer Nachkommastelle, Komma als Trenner */
const pct = (v: number): string => `${(v * 100).toFixed(1).replace('.', ',')} %`;

/** Kalibrierung: endlos Skillpunkte ausgeben, sobald alle Pilot-Skills voll sind */
function calCards(): string {
  const full = (Object.keys(SKILLS) as SkillId[]).reduce((a, id) => a + save.skills[id], 0),
    max = (Object.keys(SKILLS) as SkillId[]).reduce((a, id) => a + SKILLS[id].max, 0);
  if (!calOpen())
    return `<h3 class="grp">${t('Kalibrierung')}</h3>` + `<div class="card skill locked"><h2>${icon('lock')} Kalibrierung <small>${full} / ${max}</small></h2><p class="dim">Öffnet sich, sobald alle Pilot-Skills voll sind. Dann nimmt sie jeden weiteren Skillpunkt, ohne Ende. Jeder Punkt bringt etwas weniger als der vorige.</p></div>`;
  let h = `<h3 class="grp">${t('Kalibrierung')}<small>${t('ohne Ende')}</small></h3>`;
  for (const id of CAL_IDS) {
    const c = CAL[id],
      n = calLv(id),
      now = calVal(id, n),
      nx = calVal(id, n + 1) - now;
    const sign = id === 'cd' ? '−' : '+';
    h += `<div class="card skill"><h2>${c.name} <small>${n} SP</small></h2><p class="dim">${c.what}: <b>${sign}${pct(now)}</b> · ${t('nächster Punkt')} ${sign}${pct(nx)}</p><button data-cal="${id}" ${canCal() ? '' : 'disabled'}>+1</button></div>`;
  }
  return h;
}

/** Begleiter: zwei Plätze, dann je Helfer eine Karte mit Daueraktion, Fähigkeit, Stufen und Platz-Wahl */
function compCards(): string {
  const sel = save.compSel,
    p2 = save.comp2;
  const slot = (k: 0 | 1): string => {
    const id = sel[k];
    const who = id ? `<b style="color:rgb(${COMPS[id].c.join(',')})">${icon(id)} ${COMPS[id].name}</b>` : '<span class="dim">leer</span>';
    if (k === 1 && !p2)
      return `<div class="cslot"><span>Platz 2</span>${pilot().lvl < COMP_SLOT2.pilot ? `<span class="cap">${icon('lock')} ab Pilot ${COMP_SLOT2.pilot}</span>` : `<button data-comp2="1" ${canComp2() ? '' : 'disabled'}>Freischalten · ${COMP_SLOT2.sp} SP</button>`}</div>`;
    return `<div class="cslot"><span>Platz ${k + 1}</span>${who}<small class="dim">${k ? 'löst von selbst aus' : 'Begleiter-Knopf, Taste F, Gamepad X'}</small></div>`;
  };
  let h = card(
    `${icon('pulse')} ${t('Begleiter')}`,
    `<p class="dim">Kleine Helfer-Bots fliegen neben deinem Mech. Jeder hat eine Daueraktion und eine Fähigkeit. Kauf und Stufen kosten Skillpunkte. Jeder Boss und jeder Wächter gibt beim ersten Sieg einen Skillpunkt dazu.</p>${slot(0)}${slot(1)}`,
  );
  for (const id of COMP_IDS) {
    const c = COMPS[id],
      L = compLv(id),
      v = Math.max(1, L),
      cost = compCost(L + 1);
    const btn = L >= COMP_MAX ? '<span class="max">MAX</span>' : `<button data-comp="${id}" ${canComp(id) ? '' : 'disabled'}>${L ? '+1' : 'Kaufen'} · ${cost} SP</button>`;
    const put = L
      ? `<div class="row">${([0, 1] as const)
          .filter((k) => k === 0 || p2)
          .map((k) => `<button data-cslot="${id}:${k}" class="${sel[k] === id ? 'on' : ''}">Platz ${k + 1}</button>`)
          .join('')}</div>`
      : '';
    h += `<div class="card comp ${L ? '' : 'locked'}" style="--cc:${c.c.join(',')}"><h2>${icon(id)} ${c.name}<small>${L ? `Stufe ${L} / ${COMP_MAX}` : 'nicht gekauft'}</small></h2>
      <p><b>Dauernd:</b> ${c.passive(v)}.</p>
      <p><b>${c.act}</b> <small class="dim">alle ${Math.round(compCd(id, v))} s</small>: ${c.active(v)}.</p>
      <p class="dim">Auf Platz 2: ${c.auto}.</p>
      <div class="lvl"><div class="pips">${Array.from({ length: COMP_MAX }, (_, i) => `<i class="${i < L ? 'on' : ''}"></i>`).join('')}</div>${btn}</div>${put}</div>`;
  }
  return h;
}

/** Belohnung eines Erfolgs in Worten */
function rewardText(f: Feat): string {
  const r = f.reward;
  return [
    r.mech ? `Mech ${MECHS[r.mech].name} baubar` : '',
    r.world ? `Welt ${THEMES.find((t) => t.id === r.world)?.world ?? r.world}` : '',
    r.mod ? `Modul ${MODS[r.mod as ModId]?.name ?? r.mod}` : '',
    r.paint ? `Lackierung ${PAINTS.find((p) => p.id === r.paint)?.name ?? ''}` : '',
    r.title ? `Titel „${r.title}“` : '',
    r.cr ? `${fmt(r.cr)} ${CR}` : '',
    r.frags ? `${r.frags} ${FR}` : '',
  ]
    .filter(Boolean)
    .join(' + ');
}

function questTab(): string {
  const C = collection();
  const bars = C.parts.map((p) => `<div class="cpart"><span>${p.name}</span><div class="bar xp"><i style="width:${Math.min(100, (p.have / p.all) * 100)}%"></i></div><b>${p.have} / ${p.all}</b></div>`).join('');
  let h = card(`${icon('star')} Sammlung <small>${Math.floor(C.pct * 100)} %</small>`, `<p class="dim">Das grosse Ziel: alles freischalten. Erfolge schalten Mechs, Welten, Lauf-Module, Lackierungen und Titel frei.</p>${bars}`, 'collect');
  const open = featOpen().length;
  if (open) h += `<div class="card claim"><p><b>${open}</b> ${open === 1 ? 'Erfolg ist' : 'Erfolge sind'} erreicht.</p><button class="buy" data-claimall="1">Alle abholen</button></div>`;
  const T = titlesOwned();
  if (T.length) h += card('Titel', `<div class="titles"><button data-title="" class="${save.title ? '' : 'on'}">Keiner</button>${T.map((t) => `<button data-title="${t.feat}" class="${save.title === t.feat ? 'on' : ''}">${t.name}</button>`).join('')}</div>`);
  for (const g of Object.keys(GROUPS) as FeatGroup[]) {
    const list = FEATS_SHOWN.filter((f) => f.group === g);
    const got = list.filter((f) => featGot(f.id)).length;
    h += `<h3 class="grp">${GROUPS[g]} <small>${got} / ${list.length}</small></h3>`;
    const order = [...list].sort((a, b) => Number(featGot(a.id)) - Number(featGot(b.id)) || Number(featDone(b)) - Number(featDone(a)));
    for (const q of order) {
      const got = featGot(q.id),
        done = featDone(q),
        v = Math.min(q.need, featProgress(q));
      const unlock = q.reward.mech || q.reward.world || q.reward.mod;
      h += `<div class="card quest ${got ? 'got' : done ? 'done' : ''} ${unlock ? 'unl' : ''}"><h2>${q.name}<small>${got ? 'erledigt' : `${fmt(v)} / ${fmt(q.need)}`}</small></h2><p class="dim">${q.info}</p>
      <div class="bar xp"><i style="width:${(v / q.need) * 100}%"></i></div>
      <div class="row"><span class="rw">${rewardText(q)}</span>${done && !got ? `<button class="buy" data-claim="${q.id}">Abholen</button>` : ''}</div></div>`;
    }
  }
  return h;
}

hBody.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b || b.disabled || (DEMO && spends(b))) return;
  const d = b.dataset;
  let ok = true;
  if (d.start) {
    startAt = Number(d.start);
    testRoom = 0;
    daily = false;
  } else if (d.oc) setOc(Number(d.oc));
  else if (d.chipbuy) ok = buyChip(d.chipbuy as ChipId);
  else if (d.chip) ok = setChip(d.chip as ChipId);
  else if (d.heat) {
    const [id, l] = d.heat.split(':');
    setHeat(id as HeatId, Number(l));
  }
  else if (d.daily) {
    daily = !daily;
    testRoom = 0;
  } else if (d.gift) {
    ok = giftOpen(d.gift as MechId);
    if (ok) {
      tab = 'mech';
      game.preview();
    }
  } else if (d.mech) {
    ok = buyMech(d.mech as MechId);
    if (ok) game.preview();
  } else if (d.buy) ok = buyWeapon(d.buy as WeaponId);
  else if (d.equip) {
    ok = equip(d.equip as WeaponId);
    if (ok) game.preview();
  } else if (d.mlvl) {
    ok = buyMechLvl(d.mlvl as MechId);
    if (ok) game.preview();
  }
  else if (d.up) ok = upgrade(d.up as WeaponId);
  else if (d.ammo) ok = buyAmmo(d.ammo as WeaponId);
  else if (d.aug) {
    const [id, k] = d.aug.split(':');
    ok = setAug(id as WeaponId, Number(k) as 1 | 2);
  } else if (d.skill) ok = skillUp(d.skill as SkillId);
  else if (d.cal) ok = calUp(d.cal as CalId);
  else if (d.comp) ok = buyComp(d.comp as CompId);
  else if (d.comp2) ok = buyComp2();
  else if (d.cslot) {
    const [id, k] = d.cslot.split(':');
    ok = setComp(id as CompId, Number(k) as 0 | 1);
  }
  else if (d.shop) ok = buyUp(d.shop as UpId);
  else if (d.claim) ok = claim(d.claim);
  else if (d.claimall) ok = claimAll() > 0;
  else if (d.title !== undefined) ok = setTitle(d.title);
  else if (d.paint) {
    ok = setPaint(d.paint);
    if (ok) applyPaint(d.paint);
  } else if (d.fps) {
    fpsCap = Number(d.fps);
    try {
      localStorage.setItem('a1x-fps', String(fpsCap));
    } catch {
      /* egal */
    }
  } else if (d.joy) {
    joyFixed = d.joy === 'fix';
    input.setFixed(joyFixed);
    try {
      localStorage.setItem('a1x-joy', joyFixed ? 'fix' : 'free');
    } catch {
      /* egal */
    }
  } else if (d.lang) {
    store();
    // vom Titel aus geöffnet: nach dem Neuladen wieder der Titel, sonst der Hangar
    if (!setOnly && d.lang !== lang) markBack();
    setLang(d.lang as Lang);
    return;
  } else if (d.reload) {
    store();
    markBack();
    reloadQuiet();
    return;
  } else if (d.code) {
    const v = $<HTMLInputElement>('code').value;
    if (v.trim()) void tryAdmin(v);
    return;
  } else if (d.admin === 'fill') adminFill();
  else if (d.give) {
    adminGive(d.give as AdminGive);
    game.preview();
  }
  else if (d.save === 'export') {
    const code = exportSave();
    void navigator.clipboard?.writeText(code).catch(() => prompt('Code kopieren:', code));
    if (!navigator.clipboard) prompt('Code kopieren:', code);
  } else if (d.save === 'import') {
    const code = prompt('Spielstand-Code einfügen');
    ok = !!code && importSave(code);
    if (ok) {
      applyPaint(save.paint);
      game.preview();
    } else if (code) alert('Der Code ist ungültig.');
  } else if (b.id === 'wipe') {
    if (!confirm('Wirklich alles löschen? Credits, Mechs, Waffen und Skills sind dann weg.')) return;
    wipe();
    applyPaint(save.paint);
    lastRun = null;
    tab = setOnly ? 'set' : 'mech';
  }
  if (ok) sfx.chime();
  else sfx.click();
  if (save.mechs.length && tab === 'mech' && d.mech && save.mechs.length === 1 && d.mech === save.mech) tab = 'run';
  renderHangar();
});
hBody.addEventListener('change', (e) => {
  const t = e.target as HTMLSelectElement;
  if (t.id === 'testRoom') {
    testRoom = Number(t.value);
    daily = false;
    renderHangar();
  }
});

// Start: der Titel; nach einem Neuladen aus dem Hangar gleich wieder der Hangar
let backTo = '';
try {
  backTo = sessionStorage.getItem(BACK) ?? '';
  sessionStorage.removeItem(BACK);
} catch {
  /* ohne Speicher */
}
if (backTo === 'hangar') openHangar(false);
else {
  game.preview();
  toTitle();
}
/** Ein Menü liegt über dem Spiel: Hangar, Titel oder Demo-Ende */
const menuUp = (): boolean => !hangar.hidden || titleUp();

// ---------- Debug: FPS, ein Tipp auf das Feld oben rechts ----------
const dbg = $('dbg');
$('dbgBtn').addEventListener('click', () => (dbg.hidden = !dbg.hidden));
let frames = 0,
  fpsT = 0,
  slow = 0,
  perfSent = false,
  playT = 0;

// Langsames Gerät (unter 75 % der Ziel-Bildrate): Auflösung stufenweise senken (2 → 1,75 → 1,5 → 1,25)
function adapt(fps: number): void {
  if (menuUp()) return;
  slow = fps < fpsCap * 0.75 ? slow + 1 : 0;
  if (slow >= 2 && renderer.scale > 1.3) {
    renderer.setScale(renderer.scale - 0.25);
    slow = 0;
  }
}

// Einmal je Aufruf: Leistung an den eigenen Worker melden (nur auf workers.dev)
function reportPerf(fps: number): void {
  if (perfSent || location.hostname.indexOf('workers.dev') < 0 || !navigator.sendBeacon) return;
  perfSent = true;
  const body = { k: 'perf', fps, scale: renderer.scale, buf: `${renderer.cols}x${renderer.rows}`, dpr: devicePixelRatio, ms: renderer.ms.map((v) => +v.toFixed(1)), room: game.room?.id, ua: navigator.userAgent, w: innerWidth, h: innerHeight };
  try {
    navigator.sendBeacon('./log', JSON.stringify(body));
  } catch {
    /* egal */
  }
}

let last = performance.now();
// Solange das Intro den Bildschirm deckt (#splash, bis es ausblendet), steht das Bild dahinter nach dem ersten Mal still:
// das Intro bekommt die Rechenzeit
const splash = document.getElementById('splash');
let drawn = false;
function loop(now: number): void {
  requestAnimationFrame(loop);
  if (drawn && splash?.isConnected && !splash.classList.contains('out')) {
    last = now;
    return;
  }
  // 30 FPS: jedes zweite Bild auslassen; hinter dem Hangar reichen 15 Bilder
  const minGap = menuUp() ? 1000 / 15 : fpsCap === 30 ? 1000 / 30 : 0;
  if (minGap && now - last < minGap - 4) return;
  const real = (now - last) / 1000;
  const dt = Math.min(0.05, real);
  last = now;
  const inp = input.poll((x, y) => renderer.toWorld(x, y, game.hz));
  if (!paused) game.update(dt, !menuUp() ? inp : { ...inp, fire: false, shield: false, dash: false, ult: false, comp: false, slot: -1, cycle: 0, mx: 0, my: 0 });
  if (game.room) {
    renderer.draw(game);
    drawn = true;
    if (!menuUp()) mini.draw(game);
  }
  hud();
  frames++;
  fpsT += real;
  if (!menuUp()) playT += real;
  if (fpsT >= 1) {
    const fps = Math.round(frames / fpsT);
    adapt(fps);
    if (playT > 12) reportPerf(fps);
    if (!dbg.hidden) dbg.textContent = `${fps} fps · ${renderer.cols}×${renderer.rows} · k ${renderer.scale} · ${game.room?.id}\nms ${renderer.ms.map((v) => v.toFixed(1)).join(' / ')}\nGegner ${game.foes.filter((f) => !f.dead).length} · Geschosse ${game.projs.length}`;
    frames = 0;
    fpsT = 0;
  }
}
requestAnimationFrame(loop);

// ---------- Offline-fähig als App ----------
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // In eingebetteten Ansichten sind Service Worker gesperrt: dann ohne Offline-Cache weiter
  try {
    void navigator.serviceWorker
      .register('./sw.js')
      .then(async () => {
        const reg = await navigator.serviceWorker.ready;
        const urls = performance.getEntriesByType('resource').map((r) => r.name);
        reg.active?.postMessage({ type: 'cache', urls: [location.href, ...urls] });
      })
      .catch(() => undefined);
  } catch {
    /* nicht erlaubt */
  }
}

// ---------- Neue Version: im Hangar von selbst laden ----------
// Vergleicht den Namen des Haupt-Skripts mit dem der Startseite auf dem Server.
const myJs = document.querySelector<HTMLScriptElement>('script[type="module"][src*="assets/"]')?.src.split('/').pop();
async function checkUpdate(): Promise<void> {
  if (!myJs || updateReady || document.visibilityState !== 'visible') return;
  try {
    const html = await (await fetch('./', { cache: 'no-store' })).text();
    const js = /assets\/(index-[\w-]+\.js)/.exec(html)?.[1];
    if (!js || js === myJs) return;
    updateReady = true;
    if (menuUp()) {
      store();
      if (!hangar.hidden && !setOnly) markBack();
      reloadQuiet();
    }
  } catch {
    /* offline: später wieder */
  }
}
document.addEventListener('visibilitychange', () => void checkUpdate());
setInterval(() => void checkUpdate(), 120000);

// Testen im Browser: window.a1x
(window as unknown as { a1x: unknown }).a1x = { game, save, renderer, maxSave };
