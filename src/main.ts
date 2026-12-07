import './style.css';
import { Game, PICK_NAME } from './game';
import { Input } from './input';
import { buildModels } from './models';
import { PixelRenderer } from './render2';
import { AUG_COST, EXT_LVL, FORMS, MAX_LVL, MECHS, SKILLS, WEAPONS, ammoPrice, formOf, upgradePrice, type MechId, type SkillId, type WeaponId } from './arsenal';
import { augOf, buyAmmo, buyMech, buyWeapon, pilot, save, setAug, skillUp, spFree, upgrade, wipe, wl } from './meta';
import { ANOMALY, bossKind } from './gen';
import { FOES } from './foes';
import { initAudio, sfx } from './sfx';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// Fehler sichtbar machen: auf dem Handy gibt es keine Konsole
const err = $('err');
const showErr = (m: string) => {
  err.hidden = false;
  err.textContent += m + '\n';
};
window.addEventListener('error', (e) => showErr(`${e.message} (${e.filename?.split('/').pop()}:${e.lineno})`));
window.addEventListener('unhandledrejection', (e) => showErr(`Promise: ${String(e.reason)}`));

const game = new Game(buildModels());
const cv = $<HTMLCanvasElement>('cv');
const renderer = new PixelRenderer(cv, 2);
renderer.fit();
new ResizeObserver(() => renderer.fit()).observe(cv);
const input = new Input($('joyzone'), cv, $('joy'), $('knob'), { fire: $('bFire'), shield: $('bShield'), dash: $('bDash') });

// ---------- Waffenleiste: 9 Slots in einer Linie ----------
const wbar = $('wbar');
const placeBoss = () => (renderer.bossTop = wbar.getBoundingClientRect().bottom);
addEventListener('resize', placeBoss);
const wbtn: HTMLButtonElement[] = [];
for (let i = 0; i < 9; i++) {
  const b = document.createElement('button');
  b.innerHTML = `<u>${i + 1}</u><i></i><small></small><em></em>`;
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
  set('roomName', r.boss ? r.name : `Raum ${game.roomIndex + 1}`);
  const an = ANOMALY[r.anomaly];
  set('path', r.boss ? `Raum ${game.roomIndex + 1} · Boss` : an.name ? `${an.name}` : r.name);
  set('life', `${Math.max(0, (h.hp / h.max) * 100)}%`, 'width');
  set('lifeN', `${Math.max(0, Math.ceil(h.hp))}`);
  const shMax = game.mech.shield + 0.3 * save.skills.shield;
  const shCd = Math.max(4, 12 - 0.6 * save.skills.shield) + shMax;
  set('shieldBar', `${h.shield > 0 ? (h.shield / shMax) * 100 : 100 - (h.shieldCD / shCd) * 100}%`, 'width');
  $('shieldBar').classList.toggle('on', h.shield > 0);
  $('bShield').classList.toggle('cd', h.shield <= 0 && h.shieldCD > 0);
  set('shieldCd', h.shield <= 0 && h.shieldCD > 0 ? String(Math.ceil(h.shieldCD)) : '');
  const id = game.weapon();
  $('heatWrap').hidden = id !== 'gatling';
  set('heat', `${game.heat * 100}%`, 'width');
  $('heat').classList.toggle('over', game.overheat);
  set('cr', `${fmt(save.credits)} ¢`);
  set('fr', `${save.frags} ◆`);
  set('fireIc', WEAPONS[id].icon);
  for (let i = 0; i < 9; i++) {
    const w = game.slots[i],
      L = wl(w),
      b = wbtn[i];
    const key = `${w}|${L}|${augOf(w)}|${game.ammo(w)}|${i === game.cur}|${game.cds[i] > 0}`;
    if (b.dataset.k === key) continue;
    b.dataset.k = key;
    b.querySelector('i')!.textContent = L ? WEAPONS[w].icon : '🔒';
    b.querySelector('small')!.textContent = L ? String(L) : '';
    const am = game.ammo(w);
    b.querySelector('em')!.textContent = L && am !== Infinity ? String(am) : '';
    b.className = `${i === game.cur ? 'cur' : ''} ${L ? '' : 'off'} f${formOf(L, augOf(w))} ${L && am === 0 ? 'empty' : ''}`;
  }
  const st: string[] = [];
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
let tab: 'run' | 'mech' | 'wpn' | 'skill' = 'run';
let startAt = 0;
let lastRun: typeof game.run | null = null;
let testRoom = 0;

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
  else html = skillTab();
  hBody.innerHTML = html;
}

function runTab(): string {
  let h = '';
  if (lastRun) {
    const r = lastRun;
    h += `<div class="card debrief"><h2>Letzter Einsatz</h2><div class="stats">
      <span>Räume<b>${r.rooms}</b></span><span>Zerstört<b>${r.kills}</b></span><span>Credits<b>+${r.cr}</b></span>
      <span>EXP<b>+${r.xp}</b></span><span>Fragmente<b>+${r.frags}</b></span><span>Skillpunkte<b>+${r.sp}</b></span></div>
      <p class="dim">Der Tod nimmt nichts weg. Alles Gesammelte bleibt.</p></div>`;
  }
  // Startpunkte: Raum 1 und der Anfang jedes Abschnitts, dessen Boss besiegt ist
  const starts: number[] = [0];
  for (let b = 5; b <= save.bossBest; b += 5) starts.push(b);
  if (!starts.includes(startAt)) startAt = 0;
  h += `<div class="card"><h2>Startpunkt</h2><div class="chips">${starts
    .map((s) => `<button data-start="${s}" class="${s === startAt && !testRoom ? 'on' : ''}">Raum ${s + 1}</button>`)
    .join('')}</div>
    <p class="dim">Besiege den Boss eines Abschnitts (jeder 5. Raum), dann kannst du danach starten.</p>
    <label class="test">Test: direkt in Raum <select id="testRoom"><option value="0">aus</option>${Array.from({ length: 60 }, (_, i) => `<option value="${i + 1}" ${testRoom === i + 1 ? 'selected' : ''}>${i + 1}${(i + 1) % 5 === 0 ? ` · ${FOES[bossKind(i)].name}` : ''}</option>`).join('')}</select></label></div>`;
  h += `<div class="card help"><h2>Steuerung</h2><p>Handy: links ziehen = fahren. 🔥-Knopf halten = feuern (zielt selbst), halten und ziehen = zielen. 🛡️ = 3 s Schild. 💨 = ausweichen. Leiste oben: Waffe 1–9 antippen.</p>
    <p>Rechner: WASD fahren, Maus zielen, linke Taste feuern, 1–9 Waffe, Q/E oder Mausrad wechseln, Leertaste Schild, Shift ausweichen.</p></div>`;
  h += `<button class="ghost small" id="wipe">Spielstand löschen</button>`;
  return h;
}

function mechTab(): string {
  const first = !save.mechs.length;
  let h = first ? `<div class="card"><h2>Wähle deinen ersten Mech</h2><p class="dim">Kostenlos. Die anderen schaltest du später mit Credits frei.</p></div>` : '';
  for (const id of Object.keys(MECHS) as MechId[]) {
    const m = MECHS[id],
      own = save.mechs.includes(id),
      cur = save.mech === id && own;
    const sp = [4, 6, 8].map((i) => `${WEAPONS[m.slots[i]].icon} ${WEAPONS[m.slots[i]].name}`).join('<br>');
    const btn = cur ? '<button disabled>Im Einsatz</button>' : own ? `<button data-mech="${id}">Wählen</button>` : first ? `<button data-mech="${id}">Diesen nehmen</button>` : `<button data-mech="${id}" ${save.credits < m.price ? 'disabled' : ''}>Kaufen ${m.price} ¢</button>`;
    h += `<div class="card mech ${cur ? 'cur' : ''}"><h2>${m.name} <small>${m.move}</small></h2><p>${m.info}</p>
      <div class="stats"><span>Leben<b>${m.hp}</b></span><span>Tempo<b>${m.speed}</b></span><span>Schild<b>${m.shield} s</b></span></div>
      <p class="dim">Eigene Waffen (Slot 5, 7, 9):<br>${sp}</p>${btn}</div>`;
  }
  return h;
}

function wpnTab(): string {
  const m = MECHS[save.mech];
  let h = `<p class="dim pad">${m.name}: Slot 1–4, 6, 8 haben alle Mechs. Slot 5, 7, 9 sind nur für diesen Mech. Ab Stufe ${EXT_LVL}: erweiterte Form. Auf Stufe ${MAX_LVL}: Augment wählen (${AUG_COST} ◆ Fragmente).</p>`;
  m.slots.forEach((id: WeaponId, i: number) => {
    const w = WEAPONS[id],
      L = wl(id),
      A = augOf(id),
      f = formOf(L, A),
      own = save.augOwn[id] ?? 0;
    const cls = !L ? 'off' : `f${f}`;
    let body = '';
    if (!L) body = `<p>${w.info}</p><button data-buy="${id}" ${save.credits < w.price ? 'disabled' : ''}>Freischalten ${w.price} ¢</button>`;
    else {
      const forms = [
        `<li class="${f === 0 ? 'on' : ''}"><b>Basis</b> ${w.info}</li>`,
        `<li class="${f >= 1 ? 'on' : 'lock'}"><b>Erweitert</b> ${L < EXT_LVL ? `(ab Stufe ${EXT_LVL}) ` : ''}${w.ext}</li>`,
        ...w.aug.map((a, k) => `<li class="${A === k + 1 ? 'on' : 'lock'}"><b>${a.name}</b> ${a.info}${L >= MAX_LVL ? `<button data-aug="${id}:${k + 1}" ${A === k + 1 ? 'disabled' : !(own & (k + 1)) && save.frags < AUG_COST ? 'disabled' : ''}>${A === k + 1 ? 'eingesetzt' : own & (k + 1) ? 'einsetzen' : `${AUG_COST} ◆`}</button>` : ''}</li>`),
      ].join('');
      const pr = upgradePrice(w, L);
      body = `<div class="lvl"><div class="pips">${Array.from({ length: MAX_LVL }, (_, k) => `<i class="${k < L ? 'on' : ''} ${k + 1 === EXT_LVL || k + 1 === MAX_LVL ? 'mile' : ''}"></i>`).join('')}</div>
        ${L < MAX_LVL ? `<button data-up="${id}" ${save.credits < pr ? 'disabled' : ''}>Stufe ${L + 1}: ${pr} ¢</button>` : '<span class="max">MAX</span>'}</div>
        <ul class="forms">${forms}</ul>
        ${w.pack ? `<div class="ammo">Munition <b>${save.ammo[id] ?? 0}</b><button data-ammo="${id}" ${save.credits < ammoPrice(w) ? 'disabled' : ''}>+${w.pack} für ${ammoPrice(w)} ¢</button></div>` : '<div class="ammo dim">unendlich Munition</div>'}`;
    }
    const tag = i === 4 || i === 6 || i === 8 ? '<em class="uniq">Mech</em>' : '';
    h += `<div class="card wpn ${cls}"><h2><u>${i + 1}</u> ${w.icon} ${w.name} ${tag}<small>${L ? `${FORMS[f]} · Stufe ${L}` : 'gesperrt'}</small></h2>${body}</div>`;
  });
  return h;
}

function skillTab(): string {
  const p = pilot();
  let h = `<div class="card"><h2>Pilot ${p.lvl}</h2><div class="bar xp"><i style="width:${(p.cur / p.need) * 100}%"></i></div><p class="dim">${p.cur} / ${p.need} EXP · jede Stufe gibt 1 Skillpunkt. Kisten geben manchmal einen extra.</p><p>Freie Skillpunkte: <b>${spFree()}</b></p></div>`;
  for (const id of Object.keys(SKILLS) as SkillId[]) {
    const s = SKILLS[id],
      v = save.skills[id];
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
  } else if (d.mech) {
    ok = buyMech(d.mech as MechId);
    if (ok) game.preview();
  } else if (d.buy) ok = buyWeapon(d.buy as WeaponId);
  else if (d.up) ok = upgrade(d.up as WeaponId);
  else if (d.ammo) ok = buyAmmo(d.ammo as WeaponId);
  else if (d.aug) {
    const [id, k] = d.aug.split(':');
    ok = setAug(id as WeaponId, Number(k) as 1 | 2);
  } else if (d.skill) ok = skillUp(d.skill as SkillId);
  else if (b.id === 'wipe') {
    if (!confirm('Wirklich alles löschen? Credits, Mechs, Waffen und Skills sind dann weg.')) return;
    wipe();
    lastRun = null;
    tab = 'mech';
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
    renderHangar();
  }
});

openHangar(false);

// ---------- Debug: FPS, ein Tipp auf das Feld oben rechts ----------
const dbg = $('dbg');
$('dbgBtn').addEventListener('click', () => (dbg.hidden = !dbg.hidden));
let frames = 0,
  fpsT = 0;

let last = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const inp = input.poll((x, y) => renderer.toWorld(x, y, game.hz));
  game.update(dt, hangar.hidden ? inp : { ...inp, fire: false, shield: false, dash: false, slot: -1, cycle: 0, mx: 0, my: 0 });
  if (game.room) renderer.draw(game);
  hud();
  frames++;
  fpsT += dt;
  if (fpsT >= 1) {
    if (!dbg.hidden) dbg.textContent = `${frames} fps · ${renderer.cols}×${renderer.rows} · ${game.room?.id}\nms ${renderer.ms.map((v) => v.toFixed(1)).join(' / ')}\nGegner ${game.foes.filter((f) => !f.dead).length} · Geschosse ${game.projs.length}`;
    frames = 0;
    fpsT = 0;
  }
  requestAnimationFrame(loop);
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

// Testen im Browser: window.a1x
(window as unknown as { a1x: unknown }).a1x = { game, save };
