import './style.css';
import { Game, PICK_NAME } from './game';
import { Input } from './input';
import { applyMechSkin, buildModels } from './models';
import { PixelRenderer, renderMechPreview } from './render2';
import { MiniMap } from './minimap';
import {
  AUG_COST,
  DEFAULT_SKIN,
  EXT_LVL,
  FORMS,
  MAX_LVL,
  MECHS,
  RELICS,
  SKILLS,
  SKINS,
  UPGRADES,
  WEAPONS,
  formOf,
  upgradeCost,
  upgradePrice,
  type MechId,
  type SkillId,
  type SkinId,
  type ThemeId,
  type UpgradeId,
  type WeaponId,
} from './arsenal';
import {
  augOf,
  buyMech,
  buyUpgrade,
  buyWeapon,
  comboMax,
  exportSave,
  getCombo,
  importSave,
  pilot,
  relicLvl,
  save,
  setAug,
  setSkin,
  skillUp,
  skinOf,
  spFree,
  store,
  toggleCombo,
  upgrade,
  wipe,
  wl,
} from './meta';
import { ANOMALY, bossKind } from './gen';
import { THEMES } from './themes';
import { FOES } from './foes';
import { initAudio, sfx } from './sfx';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

let fpsCap = 60;
try {
  if (localStorage.getItem('a1x-fps') === '30') fpsCap = 30;
} catch {
  /* ohne Speicher */
}
let joyFixed = true;
try {
  if (localStorage.getItem('a1x-joy') === 'free') joyFixed = false;
} catch {
  /* ohne Speicher */
}
let updateReady = false;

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
  if (!e.filename || e.message === 'Script error.') return;
  const at = `${e.filename.split('/').pop()}:${e.lineno}:${e.colno}`;
  const stack = e.error instanceof Error && e.error.stack ? '\n' + e.error.stack.split('\n').slice(0, 4).join('\n') : '';
  showErr(`${e.message} (${at})${stack}`);
});
window.addEventListener('unhandledrejection', (e) => showErr(`Promise: ${String(e.reason)}`));

const models = buildModels();
const game = new Game(models);
const cv = $<HTMLCanvasElement>('cv');
const renderer = new PixelRenderer(cv, 2);
renderer.fit();
new ResizeObserver(() => renderer.fit()).observe(cv);
const input = new Input($('joyzone'), cv, $('joy'), $('knob'), { fire: $('bFire'), shield: $('bShield'), dash: $('bDash'), ult: $('bUlt') });
input.setFixed(joyFixed);
const mini = new MiniMap($<HTMLCanvasElement>('mm'));

// Handy: langes Drücken, Doppeltipp und Zwei-Finger-Zoom sperren
const block = (e: Event) => {
  if (e.cancelable) e.preventDefault();
};
for (const ev of ['contextmenu', 'selectstart', 'dragstart', 'dblclick', 'gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(ev, block, { passive: false });
}
document.addEventListener('touchmove', (e) => e.touches.length > 1 && block(e), { passive: false });

// ---------- Waffenleiste: 9 Kombo-Slots + Slot 10 Verwandlung ----------
const wbar = $('wbar');
const placeBoss = () => (renderer.bossTop = wbar.getBoundingClientRect().bottom);
addEventListener('resize', placeBoss);
new ResizeObserver(placeBoss).observe(wbar);
const wbtn: HTMLButtonElement[] = [];
for (let i = 0; i < 10; i++) {
  const b = document.createElement('button');
  b.innerHTML = `<u>${i === 9 ? '0' : i + 1}</u><i></i><small></small><em></em>`;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    input.pick(i);
  });
  wbar.appendChild(b);
  wbtn.push(b);
}

// ---------- Anzeige im Spiel ----------
const shown: Record<string, string> = {};
function set(id: string, v: string, prop: 'text' | 'width' | 'html' = 'text'): void {
  if (shown[id + prop] === v) return;
  shown[id + prop] = v;
  if (prop === 'text') $(id).textContent = v;
  else if (prop === 'html') $(id).innerHTML = v;
  else $(id).style.width = v;
}
const fmt = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(1)}k` : String(Math.floor(n)));

function hud(): void {
  const h = game.hero,
    r = game.room;
  if (!r) return;
  set('roomName', r.boss ? r.name : `${game.th.icon} Raum ${game.roomIndex + 1}`);
  const an = ANOMALY[r.anomaly];
  set('path', r.boss ? `Raum ${game.roomIndex + 1} · Boss (${game.th.name})` : an.name ? `${game.th.name} · ${an.name}` : r.name);
  set('life', `${Math.max(0, (h.hp / h.max) * 100)}%`, 'width');
  set('lifeN', `${Math.max(0, Math.ceil(h.hp))}`);
  const shMax = game.mech.shield + 0.35 * save.skills.shield + 0.4 * relicLvl('orbital');
  const shCd = Math.max(4, 12 - 0.6 * save.skills.shield) + shMax;
  set('shieldBar', `${h.shield > 0 ? (h.shield / shMax) * 100 : 100 - (h.shieldCD / shCd) * 100}%`, 'width');
  $('shieldBar').classList.toggle('on', h.shield > 0);
  $('bShield').classList.toggle('cd', h.shield <= 0 && h.shieldCD > 0);
  set('shieldCd', h.shield <= 0 && h.shieldCD > 0 ? String(Math.ceil(h.shieldCD)) : '');

  // Verwandlung (Slot 10)
  const ultPct = h.ult > 0 ? (h.ult / h.ultMax) * 100 : h.ultCD > 0 ? 100 - (h.ultCD / h.ultCDMax) * 100 : 100;
  set('ultBar', `${Math.max(0, Math.min(100, ultPct))}%`, 'width');
  $('ultBar').classList.toggle('on', h.ult > 0);
  $('ultBar').classList.toggle('ready', h.ult <= 0 && h.ultCD <= 0);
  const bUlt = $('bUlt');
  bUlt.classList.toggle('on', h.ult > 0);
  bUlt.classList.toggle('ready', h.ult <= 0 && h.ultCD <= 0);
  bUlt.classList.toggle('cd', h.ult <= 0 && h.ultCD > 0);
  set('ultIc', game.mech.ult.icon);
  set('ultCd', h.ult > 0 ? `${Math.ceil(h.ult)}` : h.ultCD > 0 ? `${Math.ceil(h.ultCD)}` : '');

  const hasGat = game.activeSlots.some((s) => game.slots[s] === 'gatling');
  $('heatWrap').hidden = !hasGat;
  set('heat', `${game.heat * 100}%`, 'width');
  $('heat').classList.toggle('over', game.overheat);
  set('cr', `${fmt(save.credits)} ¢`);
  set('fr', `${save.frags} ◆`);
  const leftN = game.live().length;
  set('left', game.gateOpen ? 'SCHLEUSE OFFEN' : `${leftN} GEGNER`);
  $('left').classList.toggle('open', game.gateOpen);

  // Feuerknopf zeigt aktive Kombo-Waffen
  const primaryId = game.slots[game.activeSlots[0] ?? game.cur]!;
  set('fireIc', WEAPONS[primaryId].icon);
  set('comboTag', game.activeSlots.length > 1 ? `×${game.activeSlots.length}` : '');

  for (let i = 0; i < 9; i++) {
    const w = game.slots[i]!,
      L = wl(w),
      b = wbtn[i]!;
    const active = game.activeSlots.includes(i);
    const key = `${w}|${L}|${augOf(w)}|${active}|${game.cds[i]! > 0}`;
    if (b.dataset.k === key) continue;
    b.dataset.k = key;
    b.querySelector('i')!.textContent = L ? WEAPONS[w].icon : '🔒';
    b.querySelector('small')!.textContent = L ? String(L) : '';
    b.querySelector('em')!.textContent = active ? 'KOMBO' : '';
    b.className = `${active ? 'cur' : ''} ${L ? '' : 'off'} f${formOf(L, augOf(w))}`;
  }
  const uBtn = wbtn[9]!;
  const uKey = `${game.mech.ult.icon}|${h.ult > 0}|${h.ultCD > 0}|${h.ult > 0 ? Math.ceil(h.ult) : Math.ceil(h.ultCD)}`;
  if (uBtn.dataset.k !== uKey) {
    uBtn.dataset.k = uKey;
    uBtn.querySelector('i')!.textContent = game.mech.ult.icon;
    uBtn.querySelector('small')!.textContent = h.ult > 0 ? `${Math.ceil(h.ult)}s` : h.ultCD > 0 ? `${Math.ceil(h.ultCD)}` : 'GO!';
    uBtn.querySelector('em')!.textContent = 'ULT';
    uBtn.className = `ultBtn ${h.ult > 0 ? 'active' : h.ultCD <= 0 ? 'ready' : 'cd'}`;
  }

  const st: string[] = [];
  if (h.ult > 0) st.push(`${game.mech.ult.icon} VERWANDLUNG ${Math.ceil(h.ult)} s`);
  if (h.comboCount >= 2) st.push(`KOMBO ×${h.comboCount}`);
  if (h.over > 0) st.push(`${PICK_NAME.over} ${Math.ceil(h.over)} s`);
  if (h.turbo > 0) st.push(`${PICK_NAME.turbo} ${Math.ceil(h.turbo)} s`);
  if (h.slow > 0) st.push('Verlangsamt');
  if (h.burn > 0) st.push('Säure');
  set('boosts', st.join('  ·  '));
  set('msg', game.msg.text);
  $('msg').classList.toggle('on', game.msg.t > 0);
  $('dead').classList.toggle('on', game.phase === 'dead');
  if (game.phase === 'debrief' && hangar.hidden) openHangar(true);
}

// ---------- Hangar ----------
const hangar = $('hangar'),
  hBody = $('hBody');
let tab: 'run' | 'mech' | 'wpn' | 'upg' | 'skill' = 'run';
let startAt = 0;
let lastRun: typeof game.run | null = null;
let testRoom = 0;
let previewUlt = false;

function drawMechPreviews(): void {
  const list = hBody.querySelectorAll<HTMLCanvasElement>('.mPrev');
  if (!list.length) return;
  const t = game.time;
  list.forEach((cv) => {
    const id = cv.dataset.mprev as MechId;
    renderMechPreview(cv, models, id, skinOf(id), previewUlt, t * 1.15, t);
  });
  applyMechSkin(save.mech, skinOf(save.mech));
}

function openHangar(after: boolean): void {
  if (after) {
    lastRun = { ...game.run };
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
  initAudio();
  input.reset();
  hangar.hidden = true;
  $('game').classList.remove('hangar');
  game.startRun(testRoom > 0 ? testRoom - 1 : startAt);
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
    tab = b.dataset.tab as typeof tab;
    sfx.click();
    renderHangar();
  }),
);

function renderHangar(): void {
  const p = pilot();
  set('hCr', `${fmt(save.credits)} ¢`);
  set('hFr', `${save.frags} ◆`);
  set('hLv', `Pilot ${p.lvl}${spFree() > 0 ? ` · ${spFree()} SP` : ''}`);
  document.querySelectorAll<HTMLButtonElement>('#tabs button').forEach((b) => {
    b.classList.toggle('on', b.dataset.tab === tab);
    b.disabled = !save.mechs.length;
  });
  $<HTMLButtonElement>('go').disabled = !save.mechs.length;
  let html = '';
  if (tab === 'run') html = runTab();
  else if (tab === 'mech') html = mechTab();
  else if (tab === 'wpn') html = wpnTab();
  else if (tab === 'upg') html = upgTab();
  else html = skillTab();
  hBody.innerHTML = html;
  if (tab === 'mech') drawMechPreviews();
}

function runTab(): string {
  let h = '';
  if (updateReady) {
    h += `<div class="card"><div class="row"><span>Eine neue Version ist bereit.</span><button data-reload="1">Jetzt laden</button></div></div>`;
  }
  if (lastRun) {
    const r = lastRun;
    h += `<div class="card debrief"><h2>Letzter Einsatz</h2><div class="stats">
      <span>Räume<b>${r.rooms}</b></span><span>Zerstört<b>${r.kills}</b></span><span>Credits<b>+${r.cr}</b></span>
      <span>EXP<b>+${r.xp}</b></span><span>Fragmente<b>+${r.frags}</b></span><span>Upgrades/Relikte<b>+${r.ups}/${r.relics}</b></span></div>
      <p class="dim">Der Tod nimmt nichts weg. Alles Gesammelte bleibt.</p></div>`;
  }
  // Themenwelt-Auswahl
  h += `<div class="card"><h2>Themenwelt wählen</h2>
    <div class="chips worldChips">
      <button data-world="all" class="${save.world === 'all' ? 'on' : ''}">🌐 Alle Welten (Wechsel)</button>
      ${THEMES.map((t) => `<button data-world="${t.id}" class="${save.world === t.id ? 'on' : ''}">${t.icon} ${t.name}</button>`).join('')}
    </div>
    <p class="dim">${
      save.world === 'all'
        ? 'Alle 5 Räume wechselst du in die nächste Themenwelt mit eigenem Boss und Themen-Relikt.'
        : (() => {
            const t = THEMES.find((x) => x.id === save.world)!;
            const rel = RELICS[t.id];
            return `<b>${t.name}</b> · Boss: ${FOES[t.boss].name} · Relikt: ${rel.icon} ${rel.item} (Stufe ${relicLvl(t.id)})`;
          })()
    }</p></div>`;

  const starts: number[] = [0];
  for (let b = 5; b <= save.bossBest; b += 5) starts.push(b);
  if (!starts.includes(startAt)) startAt = 0;
  h += `<div class="card"><h2>Startpunkt</h2><div class="chips">${starts
    .map((s) => `<button data-start="${s}" class="${s === startAt && !testRoom ? 'on' : ''}">Raum ${s + 1}</button>`)
    .join('')}</div>
    <p class="dim">Besiege den Boss eines Abschnitts (jeder 5. Raum), dann kannst du danach starten.</p>
    <label class="test">Test: direkt in Raum <select id="testRoom"><option value="0">aus</option>${Array.from({ length: 60 }, (_, i) => `<option value="${i + 1}" ${testRoom === i + 1 ? 'selected' : ''}>${i + 1}${(i + 1) % 5 === 0 ? ` · ${FOES[bossKind(i, save.world)].name}` : ''}</option>`).join('')}</select></label></div>`;

  h += `<div class="card"><h2>Anzeige &amp; Steuerung</h2>
    <div class="chips">${[60, 30].map((v) => `<button data-fps="${v}" class="${fpsCap === v ? 'on' : ''}">${v} FPS</button>`).join('')}</div>
    <p class="dim">30 FPS spart Akku und hält das Handy kühler. Wird es zu langsam, senkt A1X die Pixelauflösung automatisch.</p>
    <div class="chips"><button data-joy="fix" class="${joyFixed ? 'on' : ''}">Joystick fest</button><button data-joy="free" class="${joyFixed ? '' : 'on'}">Joystick unter dem Daumen</button></div></div>`;

  h += `<div class="card help"><h2>Steuerung &amp; Mechaniken</h2>
    <p><b>Kombinator:</b> Tippe auf die Waffen 1–9 (oder wähle im Tab „Waffen“), um mehrere Waffen gleichzeitig zu koppeln und abzufeuern!</p>
    <p><b>Slot 10 Verwandlung:</b> Drücke ⚡ (Tasten <b>0 / R / F</b> oder Gamepad-<b>Y</b>) für den Spam-Modus + deine einzigartige Superwaffe.</p>
    <p><b>Ausgangs-Höhenmeter:</b> Der Pfeil zeigt über Treppen zum Ausgang: 🟢 Grün = Boden, 🟡 Gelb = Treppe, 🔴 Rot = Oben. Minimap oben rechts antippen zum Vergrössern.</p></div>`;

  h += `<div class="card"><h2>Spielstand</h2>
    <p class="dim">Als Code sichern und auf einem anderen Gerät wieder laden.</p>
    <div class="row"><button data-save="export">Code kopieren</button><button data-save="import">Code laden</button></div>
    <button class="ghost small" id="wipe">Spielstand löschen</button></div>`;
  return h;
}

function mechTab(): string {
  const first = !save.mechs.length;
  let h = first ? `<div class="card"><h2>Wähle deinen ersten Mech</h2><p class="dim">Kostenlos. Alle 6 Mechs haben eigene Spezialwaffen und eine eigene Slot-10-Verwandlung.</p></div>` : '';
  h += `<div class="card mechHead"><div><b>Mecha-Hangar · 3D-Inspektion</b><br><span class="dim">Dreh-Vorschau, Farb-Skins &amp; Baureihen</span></div><button class="ultTog ${previewUlt ? 'on' : ''}" data-ultprev="1">${previewUlt ? '⚡ Verwandlung aktiv' : '⚡ Verwandlung zeigen'}</button></div>`;
  const skinKeys = Object.keys(SKINS) as SkinId[];
  for (const id of Object.keys(MECHS) as MechId[]) {
    const m = MECHS[id],
      own = save.mechs.includes(id),
      cur = save.mech === id && own,
      sk = skinOf(id);
    const sp = [4, 6, 8].map((i) => `${WEAPONS[m.slots[i]!].icon} ${WEAPONS[m.slots[i]!].name}`).join(' · ');
    const sw = skinKeys
      .map((k) => {
        const s = SKINS[k];
        const col = k === 'default' ? DEFAULT_SKIN[id].glow : (s.glow ?? s.sw);
        const body = k === 'default' ? DEFAULT_SKIN[id].c1 : (s.c1 ?? s.sw);
        return `<button class="swatch ${sk === k ? 'on' : ''}" data-skin="${id}:${k}" title="${s.name}" style="--sw:${col};--sb:${body}"></button>`;
      })
      .join('');
    const hpW = Math.min(100, Math.round((m.hp / 220) * 100));
    const spW = Math.min(100, Math.round((m.speed / 70) * 100));
    const shW = Math.min(100, Math.round((m.shield / 3.6) * 100));
    const btn = cur
      ? '<button disabled>Im Einsatz</button>'
      : own
        ? `<button data-mech="${id}">Wählen</button>`
        : first
          ? `<button data-mech="${id}">Diesen nehmen</button>`
          : `<button data-mech="${id}" ${save.credits < m.price ? 'disabled' : ''}>Kaufen ${m.price} ¢</button>`;
    h += `<div class="card mech ${cur ? 'cur' : ''}">
      <div class="mechGrid">
        <div class="mStage ${previewUlt ? 'ult' : ''}">
          <canvas class="mPrev" data-mprev="${id}" width="126" height="126"></canvas>
          <span class="mCode">${m.code}</span>
        </div>
        <div class="mInfo">
          <h2>${m.name} <small>${m.move}</small></h2>
          <p>${m.info}</p>
          <div class="mBars">
            <div><span>HP <b>${m.hp}</b></span><i><b style="width:${hpW}%"></b></i></div>
            <div><span>TEMPO <b>${m.speed}</b></span><i><b style="width:${spW}%"></b></i></div>
            <div><span>SCHILD <b>${m.shield} s</b></span><i><b style="width:${shW}%"></b></i></div>
          </div>
          <p class="dim">Eigene Waffen (5/7/9): ${sp}</p>
          <div class="ultBox"><b>10 · ${m.ult.icon} ${m.ult.name}</b> (${m.ult.dur}s / ${m.ult.cd}s CD)<br><span class="dim">${m.ult.info}</span></div>
        </div>
      </div>
      <div class="skinBar"><span>Skin: <b>${SKINS[sk].name}</b></span><div class="swatches">${sw}</div></div>
      ${btn}</div>`;
  }
  return h;
}

function wpnTab(): string {
  const m = MECHS[save.mech];
  const combo = getCombo(save.mech);
  const maxC = comboMax();
  let h = `<div class="card comboCard"><h2>🔗 Waffen-Kombinator <small>${combo.length} / ${maxC} gleichzeitig</small></h2>
    <p class="dim">Alle gekoppelten Waffen feuern gleichzeitig! Erhöhe das Limit im Tab „Upgrades“.</p>
    <div class="chips">${m.slots
      .map((id, i) => (wl(id) > 0 ? `<button data-combo="${i}" class="${combo.includes(i) ? 'on' : ''}">${i + 1} ${WEAPONS[id].icon} ${WEAPONS[id].name}</button>` : ''))
      .join('')}</div></div>`;

  h += `<div class="card ultCard"><h2><u>10</u> ${m.ult.icon} ${m.ult.name} <small>Verwandlung · Superwaffe</small></h2>
    <p>${m.ult.info}</p>
    <p class="dim">Dauer: <b>${(m.ult.dur + 0.9 * (save.ups.ultCore ?? 0) + 0.5 * relicLvl('matrix')).toFixed(1)} s</b> · Cooldown: <b>${Math.max(10, m.ult.cd - 1.6 * (save.ups.ultCore ?? 0) - 0.8 * relicLvl('matrix')).toFixed(1)} s</b> (ohne Munitionskosten)</p></div>`;

  m.slots.forEach((id: WeaponId, i: number) => {
    const w = WEAPONS[id],
      L = wl(id),
      A = augOf(id),
      f = formOf(L, A),
      own = save.augOwn[id] ?? 0,
      coupled = combo.includes(i);
    const cls = !L ? 'off' : `f${f} ${coupled ? 'coupled' : ''}`;
    let body = '';
    if (!L) body = `<p>${w.info}</p><button data-buy="${id}" ${save.credits < w.price ? 'disabled' : ''}>Freischalten ${w.price} ¢</button>`;
    else {
      const bothOwned = (own & 3) === 3;
      const forms = [
        `<li class="${f === 0 ? 'on' : ''}"><b>Basis</b> ${w.info}</li>`,
        `<li class="${f >= 1 ? 'on' : 'lock'}"><b>Erweitert</b> ${L < EXT_LVL ? `(ab Stufe ${EXT_LVL}) ` : ''}${w.ext}</li>`,
        ...w.aug.map(
          (a, k) =>
            `<li class="${A === k + 1 || A === 3 ? 'on' : 'lock'}"><b>${a.name}</b> ${a.info}${
              L >= MAX_LVL
                ? `<button data-aug="${id}:${k + 1}" ${A === k + 1 ? 'disabled' : !(own & (k + 1)) && save.frags < AUG_COST ? 'disabled' : ''}>${A === k + 1 ? 'aktiv' : own & (k + 1) ? 'wählen' : `${AUG_COST} ◆`}</button>`
                : ''
            }</li>`,
        ),
        L >= MAX_LVL
          ? `<li class="fusion ${A === 3 ? 'on' : 'lock'}"><b>Meister-Fusion (A+B)</b> Beide Augmente gleichzeitig aktiv!<button data-aug="${id}:3" ${!bothOwned || A === 3 ? 'disabled' : ''}>${A === 3 ? 'aktiv' : bothOwned ? 'Fusion!' : 'beide Augmente nötig'}</button></li>`
          : '',
      ].join('');
      const pr = upgradePrice(w, L);
      body = `<div class="lvl"><div class="pips">${Array.from({ length: MAX_LVL }, (_, k) => `<i class="${k < L ? 'on' : ''} ${k + 1 === EXT_LVL || k + 1 === MAX_LVL ? 'mile' : ''}"></i>`).join('')}</div>
        ${L < MAX_LVL ? `<button data-up="${id}" ${save.credits < pr ? 'disabled' : ''}>Stufe ${L + 1}: ${pr} ¢</button>` : '<span class="max">MAX</span>'}</div>
        <ul class="forms">${forms}</ul>
        <div class="wpnFoot"><span class="dim">Unendlich Munition · CD ${w.cd}s</span><button data-combo="${i}" class="${coupled ? 'on' : ''}">${coupled ? '✓ Im Kombo' : '+ Koppeln'}</button></div>`;
    }
    const tag = i === 4 || i === 6 || i === 8 ? '<em class="uniq">Mech</em>' : '';
    h += `<div class="card wpn ${cls}"><h2><u>${i + 1}</u> ${w.icon} ${w.name} ${tag}<small>${L ? `${FORMS[f]} · Stufe ${L}` : 'gesperrt'}</small></h2>${body}</div>`;
  });
  return h;
}

function upgTab(): string {
  let h = `<p class="dim pad">Dauerhafte System-Upgrades für deinen Mech-Kern, Kombinator, Verwandlung und Beute-Jagd.</p>`;
  for (const id of Object.keys(UPGRADES) as UpgradeId[]) {
    const u = UPGRADES[id],
      cur = save.ups[id] ?? 0,
      cost = upgradeCost(id, cur);
    const max = cur >= u.max;
    const canBuy = !max && save.credits >= cost.cr && save.frags >= cost.frags;
    const priceStr = `${cost.cr} ¢${cost.frags > 0 ? ` + ${cost.frags} ◆` : ''}`;
    h += `<div class="card upgCard"><h2>${u.icon} ${u.name} <small>${cur} / ${u.max}</small></h2>
      <p class="dim">${u.info}</p>
      <div class="lvl"><div class="pips">${Array.from({ length: u.max }, (_, k) => `<i class="${k < cur ? 'on' : ''}"></i>`).join('')}</div>
      ${max ? '<span class="max">MAX</span>' : `<button data-upgrid="${id}" ${canBuy ? '' : 'disabled'}>Ausbauen: ${priceStr}</button>`}</div></div>`;
  }
  h += `<div class="card relicCard"><h2>✨ Thematische Welt-Relikte</h2><p class="dim">Droppt von Bossen & Tech-Tresoren der jeweiligen Themenwelt. Jeder Fund stärkt deinen Mech dauerhaft!</p>`;
  for (const thId of Object.keys(RELICS) as ThemeId[]) {
    const rel = RELICS[thId],
      lv = relicLvl(thId);
    h += `<div class="forms"><li class="${lv > 0 ? 'on' : ''}">${rel.icon} <b>${rel.item}</b> (${rel.name}) · <b>Stufe ${lv}/15</b><br><span class="dim">${rel.info}</span></li></div>`;
  }
  h += `</div>`;
  return h;
}

function skillTab(): string {
  const p = pilot();
  let h = `<div class="card"><h2>Pilot ${p.lvl}</h2><div class="bar xp"><i style="width:${(p.cur / p.need) * 100}%"></i></div><p class="dim">${p.cur} / ${p.need} EXP · jede Stufe gibt 1 Skillpunkt. Kisten geben manchmal einen extra.</p><p>Freie Skillpunkte: <b>${spFree()}</b></p></div>`;
  for (const id of Object.keys(SKILLS) as SkillId[]) {
    const s = SKILLS[id],
      v = save.skills[id] ?? 0;
    h += `<div class="card skill"><h2>${s.name} <small>${v} / ${s.max}</small></h2><p class="dim">${s.info}</p><button data-skill="${id}" ${spFree() < 1 || v >= s.max ? 'disabled' : ''}>+1</button></div>`;
  }
  return h;
}

hBody.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  let ok = true;
  if (d.start) {
    startAt = Number(d.start);
    testRoom = 0;
  } else if (d.world) {
    save.world = d.world as ThemeId | 'all';
    store();
    game.preview();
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
  } else if (d.reload) {
    store();
    location.reload();
    return;
  } else if (d.save === 'export') {
    const code = exportSave();
    navigator.clipboard?.writeText(code).catch(() => undefined);
    prompt('Spielstand-Code kopieren:', code);
  } else if (d.save === 'import') {
    const code = prompt('Spielstand-Code einfügen:');
    ok = !!code && importSave(code);
    if (ok) game.preview();
    else if (code) alert('Der Code ist ungültig.');
  } else if (d.ultprev) {
    previewUlt = !previewUlt;
  } else if (d.skin) {
    const [mId, sId] = d.skin.split(':') as [MechId, SkinId];
    setSkin(mId, sId);
    if (mId === save.mech) game.preview();
  } else if (d.mech) {
    ok = buyMech(d.mech as MechId);
    if (ok) game.preview();
  } else if (d.buy) ok = buyWeapon(d.buy as WeaponId);
  else if (d.up) ok = upgrade(d.up as WeaponId);
  else if (d.combo !== undefined) {
    toggleCombo(save.mech, Number(d.combo));
    game.activeSlots = getCombo(save.mech);
  } else if (d.upgrid) ok = buyUpgrade(d.upgrid as UpgradeId);
  else if (d.aug) {
    const [id, k] = d.aug.split(':');
    ok = setAug(id as WeaponId, Number(k) as 1 | 2 | 3);
  } else if (d.skill) ok = skillUp(d.skill as SkillId);
  else if (b.id === 'wipe') {
    if (!confirm('Wirklich alles löschen? Credits, Mechs, Upgrades, Relikte und Skills sind dann weg.')) return;
    wipe();
    lastRun = null;
    tab = 'mech';
  }
  if (ok) sfx.upgrade();
  else sfx.click();
  if (save.mechs.length && tab === 'mech' && d.mech && save.mechs.length === 1 && d.mech === save.mech) tab = 'run';
  renderHangar();
});
hBody.addEventListener('change', (e) => {
  const t = e.target as HTMLSelectElement;
  if (t.id === 'testRoom') {
    testRoom = Number(t.value);
    renderHangar();
  }
});

openHangar(false);

// ---------- Debug & Leistung ----------
const dbg = $('dbg');
$('dbgBtn').addEventListener('click', () => (dbg.hidden = !dbg.hidden));
let frames = 0,
  fpsT = 0,
  slow = 0,
  perfSent = false,
  playT = 0;

function adapt(fps: number): void {
  if (!hangar.hidden) return;
  slow = fps < fpsCap * 0.75 ? slow + 1 : 0;
  if (slow >= 2 && renderer.scale > 1.3) {
    renderer.setScale(renderer.scale - 0.25);
    slow = 0;
  }
}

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
function loop(now: number): void {
  requestAnimationFrame(loop);
  const minGap = !hangar.hidden ? (tab === 'mech' ? 1000 / 30 : 1000 / 15) : fpsCap === 30 ? 1000 / 30 : 0;
  if (minGap && now - last < minGap - 4) return;
  const real = (now - last) / 1000;
  const dt = Math.min(0.05, real);
  last = now;
  const inp = input.poll((x, y) => renderer.toWorld(x, y, game.hz));
  game.update(dt, hangar.hidden ? inp : { ...inp, fire: false, shield: false, dash: false, ult: false, slot: -1, cycle: 0, mx: 0, my: 0 });
  if (game.room) {
    renderer.draw(game);
    if (hangar.hidden) mini.draw(game);
  }
  if (!hangar.hidden && tab === 'mech') drawMechPreviews();
  hud();
  frames++;
  fpsT += real;
  if (hangar.hidden) playT += real;
  if (fpsT >= 1) {
    const fps = Math.round(frames / fpsT);
    adapt(fps);
    if (playT > 12) reportPerf(fps);
    if (!dbg.hidden)
      dbg.textContent = `${fps} fps · ${renderer.cols}×${renderer.rows} · k ${renderer.scale} · ${game.th.id}/${game.room?.id}\nms ${renderer.ms.map((v) => v.toFixed(1)).join(' / ')}\nGegner ${game.live().length} · Geschosse ${game.projs.length}`;
    frames = 0;
    fpsT = 0;
  }
}
requestAnimationFrame(loop);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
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

const myJs = document.querySelector<HTMLScriptElement>('script[type="module"][src*="assets/"]')?.src.split('/').pop();
async function checkUpdate(): Promise<void> {
  if (!myJs || updateReady || document.visibilityState !== 'visible') return;
  try {
    const html = await (await fetch('./', { cache: 'no-store' })).text();
    const js = /assets\/(index-[\w-]+\.js)/.exec(html)?.[1];
    if (!js || js === myJs) return;
    updateReady = true;
    if (!hangar.hidden) {
      store();
      location.reload();
    }
  } catch {
    /* offline */
  }
}
document.addEventListener('visibilitychange', () => void checkUpdate());
setInterval(() => void checkUpdate(), 120000);

(window as unknown as { a1x: unknown }).a1x = { game, save };
