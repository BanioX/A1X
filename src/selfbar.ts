// Silver: Zauberbuch und Wirkstufe in der Anzeige.
// Zauberbuch: Tafel über Schild und Ausweichen (quer links daneben), ein runder Knopf je gefundener Kugel. Antippen wirkt sofort den
// Selbst-Zauber auf der gewählten Wirkstufe; ein Bogen zeigt die Restzeit, die Zahl darunter die Kosten, zu wenig Mana macht den Knopf grau.
// Eine Platte hinter Schild und Ausweichen schliesst an die Tafel an: Abwehr ist eine Gruppe, Feuer und Verwandlung stehen frei.
// Wirkstufe: oben links, wo die anderen Mechs ihre Waffen haben, Stufe 1 bis 3 der Kugel auf dem Feuerknopf mit Manakosten je Stufe.
import type { Game } from './game';
import { t } from './i18n';
import { icon } from './icons';
import { orbLv, spellLv, spellLvSet } from './meta';
import { MODE_NAME, ORBS, ORB_IDS, orbCost, type CastMode, type OrbId } from './orbs';
import { sfx } from './sfx';

interface Cell {
  el: HTMLButtonElement;
  cost: HTMLElement;
  /** zuletzt gezeigt: Kosten und Mana-Mangel, Restzeit in Hundertsteln */
  k: number;
  q: number;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, id = '', cls = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (id) e.id = id;
  if (cls) e.className = cls;
  return e;
};
const oc = (o: OrbId) => `--oc:${ORBS[o].c.join(',')}`;
const MI: Record<CastMode, number> = { foe: 0, self: 1, area: 2 };

export class SelfBar {
  private book = el('div', 'sbook');
  private grid = el('div', '', 'sgrid');
  private tab = el('em', '', 'stab');
  private tabName = el('span');
  private tabMana = el('span', '', 'smn');
  /** Platte hinter Schild und Ausweichen (nur Bild, nimmt keine Berührung) */
  private guard = el('div', 'sguard');
  private lv = el('div', 'slv');
  private seg = el('div', '', 'sseg');
  private cap = el('em', '', 'scap');
  private cells = new Map<OrbId, Cell>();
  /** Merker, damit jedes Bild nur schreibt, was sich geändert hat */
  private ownK = -1;
  private opK = -1;
  private lvK = -1;
  private manaK = -1;

  constructor(
    private game: Game,
    private host: HTMLElement,
    btns: HTMLElement,
  ) {
    this.book.hidden = this.lv.hidden = this.guard.hidden = true;
    this.tab.append(this.tabName, this.tabMana);
    this.book.append(this.tab, this.grid);
    this.lv.append(this.seg, this.cap);
    host.append(this.book, this.lv);
    btns.prepend(this.guard);
    // Selbst-Zauber: wirkt beim Aufsetzen, gedrückt bis zum Loslassen
    this.grid.addEventListener('pointerdown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      e.preventDefault();
      e.stopPropagation();
      if (!b) return;
      const o = b.dataset.s as OrbId;
      b.classList.add('prs');
      // zu wenig Mana: kurz rütteln (die Meldung kommt aus dem Spiel)
      if (!this.game.opus() && this.game.mana < orbCost(o, 'self', spellLv(o))) {
        b.classList.remove('deny');
        void b.offsetWidth;
        b.classList.add('deny');
      }
      this.game.castSelf(o);
    });
    const up = (e: PointerEvent) => (e.target as HTMLElement).closest('button')?.classList.remove('prs');
    for (const ev of ['pointerup', 'pointercancel', 'pointerout'] as const) this.grid.addEventListener(ev, up);
    // Wirkstufe: gefundene Stufen antippbar
    this.seg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      const sp = this.game.spell;
      if (!b || !sp || this.game.opus()) return;
      const L = Number(b.dataset.lv);
      if (L > orbLv(sp.o) || L === spellLv(sp.o)) return;
      spellLvSet(sp.o, L);
      sfx.click();
    });
  }

  /** jedes Bild aus der Anzeige */
  update(): void {
    const g = this.game,
      on = g.silver() && g.phase === 'play';
    this.book.hidden = this.guard.hidden = !on;
    if (!on) {
      this.lv.hidden = true;
      return;
    }
    const op = g.opus();
    const mn = op ? -2 : Math.floor(g.mana);
    if (mn !== this.manaK) {
      this.manaK = mn;
      this.tabMana.textContent = op ? '' : `${mn} Mana`;
    }
    let mask = 0;
    for (let i = 0; i < ORB_IDS.length; i++) if (orbLv(ORB_IDS[i]!) > 0) mask |= 1 << i;
    if (mask !== this.ownK) {
      this.ownK = mask;
      this.build(ORB_IDS.filter((o) => orbLv(o) > 0));
    }
    if (+op !== this.opK) {
      this.opK = +op;
      this.book.classList.toggle('opus', op);
      this.tabName.textContent = op ? `${t('Fläche')} · ${t('frei')}` : t('Selbst');
    }
    for (const [o, c] of this.cells) {
      const cost = op ? 0 : orbCost(o, 'self', spellLv(o)),
        low = g.mana < cost;
      const k = op ? -1 : cost * 2 + (low ? 1 : 0);
      if (k !== c.k) {
        c.k = k;
        c.cost.textContent = op ? '' : String(cost);
        c.el.classList.toggle('low', low);
      }
      const q = op ? 0 : Math.round(g.selfLeft(o) * 100);
      if (q !== c.q) {
        c.q = q;
        c.el.style.setProperty('--q', String(q / 100));
        c.el.classList.toggle('act', q > 0);
      }
    }
    this.level(op);
  }

  /** Tafel neu legen: immer volle Reihen zu vier, jede Kugel behält ihren Platz, leere Fassungen zeigen, was noch zu finden ist */
  private build(own: OrbId[]): void {
    this.grid.textContent = '';
    this.cells.clear();
    const rows = own.length > 4 ? 2 : 1;
    for (let i = 0; i < rows * 4; i++) {
      const o = own[i];
      if (!o) {
        this.grid.append(el('span', '', 'sx'));
        continue;
      }
      const b = el('button', '', 'sc');
      b.dataset.s = o;
      b.setAttribute('style', oc(o));
      b.setAttribute('aria-label', `${t(ORBS[o].name)}: ${t(ORBS[o].self.split(':')[0]!)}`);
      b.innerHTML = `<i data-o="${o}"></i><b></b>`;
      this.grid.append(b);
      this.cells.set(o, { el: b, cost: b.querySelector('b')!, k: -2, q: -1 });
    }
    this.host.classList.toggle('sb2', rows > 1);
  }

  /** Wirkstufe der Kugel auf dem Feuerknopf mit Kosten in ihrer Wirkweise; im Opus und bei Licht (eine Stufe) nur Wirkweise und Kosten */
  private level(op: boolean): void {
    const sp = this.game.spell;
    this.lv.hidden = !sp;
    if (!sp) return;
    const max = ORBS[sp.o].max,
      have = orbLv(sp.o),
      L = spellLv(sp.o);
    const k = ((((ORB_IDS.indexOf(sp.o) * 3 + MI[sp.m]) * 4 + have) * 4 + L) * 2 + +op) | 0;
    if (k === this.lvK) return;
    this.lvK = k;
    const show = !op && max > 1;
    this.seg.hidden = !show;
    this.lv.setAttribute('style', oc(sp.o));
    // nur Stufe 1 gefunden: gezeigt, aber gedämpft (2 und 3 kommen noch)
    this.lv.classList.toggle('one', show && have < 2);
    if (show)
      this.seg.innerHTML = Array.from({ length: max }, (_, i) => {
        const n = i + 1,
          got = n <= have;
        return `<button data-lv="${n}" class="${n === L ? 'on' : got ? '' : 'off'}" aria-label="${t('Wirkstufe')} ${n}"><b>${n}</b><small>${got ? orbCost(sp.o, sp.m, n) : icon('lock')}</small></button>`;
      }).join('');
    const one = !op && max < 2 ? ` · ${orbCost(sp.o, sp.m, L)}` : '';
    this.cap.innerHTML = `<b>${t(MODE_NAME[sp.m])}${one}</b><small>${op ? t('frei') : max > 1 ? t('Wirkstufe') : 'Mana'}</small>`;
  }
}
