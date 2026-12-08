// Wiki aus den Spieldaten: jede Seite als Markdown, dazu die Waffen-Icons und Lack-Muster als SVG.
// Reine Funktion ohne Dateizugriff. Schreiben übernimmt scripts/wiki.mjs (npm run wiki).
import { AUG_COST, BASE_IDS, BP, CAL, CLASSES, EVOS, EXT_LVL, STAR, FIRE_PACE, KILL_DMG, KILL_MAX, KILL_STEP, KILL_WINDOW, MAX_LVL, MECHS, MECH_LVL, OVER, PILOT, PLAYER, POOL, RARE, SHIELD, SKILLS, TWIN, ULT, UNIQ_RARE, UNIQ_UNLOCK, UNLOCK, WEAPONS, ammoPrice, formRare, lvlCap, lvlMul, rangeK, rareOf, tierOf, upgradePrice, calVal, type CalId, type MechDef, type MechId, type Ref, type Unlock, type WeaponId } from '../src/arsenal';
import { AFFIXES, AI_INFO, CORE, DEBUFF, DIRECTOR, ELITE, FOE_DMG, FOE_HP, FOES, PACK, SCALE, SHOT_INFO, SMART, crMul, dmgMul, eliteChance, hpMul, xpMul, type FoeKind } from '../src/foes';
import { ANOM, ANOMALY, BOSSES, BOSS_TIP, MINIS, MINI_TIP, PLANS } from '../src/gen';
import { BOSS_SP, COMPS, COMP_COST, COMP_IDS, COMP_MAX, COMP_SLOT2, compCd } from '../src/companions';
import { icon } from '../src/icons';
import { CHIPS, CHIP_IDS } from '../src/chips';
import { MANA, MODES, MODE_NAME, OPUS, ORB_FIND, ORB_IDS, ORB_START, ORBS, REACT_T, REACTS, orbCost } from '../src/orbs';
import { RIVAL } from '../src/rivals';
import { CRATES, CRATE_LOOT, FOE_LOOT, PICK_INFO, PICK_NAME, bossFrags, crateOdds, type Drop, type PickKind } from '../src/loot';
import { MODS, MOD_IDS, MOD_W, RARITY, type ModDef } from '../src/mods';
import { PAINTS } from '../src/paints';
import { HEAT, HEAT_IDS, HEAT_K, HEAT_MAX } from '../src/heat';
import { BLESS, BLESS_IDS, EVENT, EVENTS, EVENT_IDS, WARES, WARE_IDS } from '../src/events';
import { MAST_PERK, MASTERY, mastReward } from '../src/mastery';
import { FEATS, GROUPS, featFor, type FeatGroup, type Reward } from '../src/feats';
import { PRODUCTS } from '../src/store';
import { C } from '../src/terrain';
import { RELIC_MAX, THEMES } from '../src/themes';
import { OC_MAX, UPGRADES, UP_IDS, ocDmg, ocElite, ocHp, ocLoot, upPrice } from '../src/workshop';

// ---------- Format ----------
const NB = ' ';
/** Zahl mit Leerzeichen als Tausender-Trenner und Komma */
const n = (v: number, d = 0): string => {
  const [i, f] = v.toFixed(d).split('.');
  const ii = i!.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  return f ? `${ii},${f}` : ii;
};
/** unter 10 mit einer Nachkommastelle, sonst ganz */
const r1 = (v: number): string => (Math.abs(v) < 10 && Math.round(v * 10) % 10 !== 0 ? n(v, 1) : n(v));
/** ohne Nullen am Ende: 1,50 wird 1,5, 2,0 wird 2 */
const trim = (s: string): string => s.replace(/,(\d*?)0+$/, (_, k: string) => (k ? `,${k}` : ''));
const pct = (v: number, d = 0): string => `${trim(n(v * 100, d))}${NB}%`;
const x = (v: number): string => `×${trim(n(v, 2))}`;
const cr = (v: number): string => `${n(v)}${NB}Cr`;
const sek = (v: number): string => `${trim(n(v, 2))}${NB}s`;
const perS = (v: number): string => n(v, 1);
const plural = (k: number, one: string, many: string): string => `${k} ${k === 1 ? one : many}`;

const table = (head: string[], rows: (string | number)[][], right: number[] = []): string =>
  [
    `| ${head.join(' | ')} |`,
    `|${head.map((_, i) => (right.includes(i) ? '---:' : '---')).join('|')}|`,
    ...rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, '\\|')).join(' | ')} |`),
  ].join('\n');

/** Anker wie GitHub: klein, ohne Satzzeichen, Leerzeichen zu Bindestrich */
const slug = (s: string): string =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
const link = (page: string, head: string, text = head): string => `[${text}](${page}.md#${slug(head)})`;

const PAGES: [string, string, string][] = [
  ['mechs', 'Mechs', 'alle Mechs, Werte, Mech-Stufen, Verwandlung'],
  ['waffen', 'Waffen', 'Klassen, Varianten, eigene Waffen, Formen, Freischaltung, Ranglisten'],
  ['werkstatt', 'Werkstatt', 'dauerhafte Upgrades und Übertaktung'],
  ['module', 'Module', 'Lauf-Module nach Seltenheit'],
  ['pilot', 'Pilot', 'Pilot-Stufen, Skills, Begleiter, Freischalt-Reihenfolge'],
  ['gegner', 'Gegner', 'Gegner, Elite, Bosse, Wächter, Rivalen-Duelle, Raum-Lagen, Härte mit der Tiefe'],
  ['beute', 'Beute', 'Kisten, Beutetabellen, Fundstücke'],
  ['welten', 'Welten', 'Themenwelten und Relikte'],
  ['laeufe', 'Läufe', 'Sterne, Verschmelzungen, Härtegrade, Chips, Ereignisse, Mech-Meisterschaft'],
  ['erfolge', 'Erfolge', 'Erfolge, Freischaltungen, Sammlung und Lackierungen'],
  ['kampf', 'Kampfregeln', 'Formeln für Schaden, Feuertempo, Reichweite, Leben'],
];
const nav = (here: string): string =>
  `[Start](README.md) · ${PAGES.map(([f, t]) => (f === here ? `**${t}**` : `[${t}](${f}.md)`)).join(' · ')}`;
const HEAD = '<!-- Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki -->';
const page = (id: string, title: string, intro: string, body: string[]): string => [HEAD, `# ${title}`, nav(id), intro, ...body].join('\n\n') + '\n';

const wIcon = (id: WeaponId, s = 20): string => `<img src="img/w-${id}.svg" width="${s}" height="${s}" alt="">`;
/** Seltenheit als farbiges Schild (Bild, weil GitHub keine Textfarben kennt) */
const rBadge = (k: number): string => `<img src="img/rar-${k}.svg" height="16" alt="${RARE[k]!.name}">`;
const rBadgeW = (k: number): number => Math.round(RARE[k]!.name.length * 6.6 + 12);

// ---------- Waffen: Einordnung, Werte, Freischaltung ----------
const W_IDS: WeaponId[] = BASE_IDS;
const M_IDS = Object.keys(MECHS) as MechId[];
const ownerOf = (id: WeaponId): MechDef | undefined => M_IDS.map((m) => MECHS[m]).find((m) => m.uniq.includes(id));
const classOfW = (id: WeaponId) => {
  const i = CLASSES.findIndex((c) => c.list.includes(id));
  return i < 0 ? null : { c: CLASSES[i]!, slot: i + 1, base: CLASSES[i]!.list[0] === id };
};
/** Slot, Gruppe, Kurzform für Tabellen */
const placeOf = (id: WeaponId): { slot: number; group: string; order: number } => {
  const k = classOfW(id);
  if (k) return { slot: k.slot, group: `${k.c.name}, ${k.base ? 'Startwaffe' : 'Variante'}`, order: k.slot * 10 + k.c.list.indexOf(id) };
  const m = ownerOf(id)!;
  const pos = m.uniq.indexOf(id);
  return { slot: 7 + pos, group: `${m.name}${m.admin ? ' (Unikat)' : ''}`, order: 100 + M_IDS.indexOf(m.id) * 10 + pos };
};
const dmgAt = (id: WeaponId, L: number): number => WEAPONS[id].dmg * PLAYER.dmg * lvlMul(L);
const rate = (id: WeaponId): number => FIRE_PACE / WEAPONS[id].cd;
const rangeAt = (id: WeaponId, L: number): number => WEAPONS[id].range * rangeK(L);
const fields = (u: number): string => `${r1(u / C)} Felder`;
const refName = (ref: Ref, m?: MechDef): string => (typeof ref === 'number' ? (m ? WEAPONS[m.uniq[ref]].name : `eigene Waffe Slot ${7 + ref}`) : WEAPONS[ref].name);
const needParts = (u: Unlock, m?: MechDef): string[] => {
  const out = u.need.map(([ref, l]) => `${refName(ref, m)} Stufe ${l}`);
  if (u.pilot > 1) out.push(`Pilot ${u.pilot}`);
  if (u.bosses) out.push(plural(u.bosses, 'Boss-Sieg', 'Boss-Siege'));
  return out;
};
const unlockOf = (id: WeaponId): string => {
  const w = WEAPONS[id];
  const m = ownerOf(id);
  const u = m ? UNIQ_UNLOCK[m.uniq.indexOf(id)] : UNLOCK[id];
  if (!w.price && !u) return 'von Anfang an';
  const parts = [...(m ? [`${m.name} besitzen`] : []), ...(u ? needParts(u, m) : []), cr(w.price)];
  return parts.join(', ');
};
const ammoOf = (id: WeaponId): string => (WEAPONS[id].pack ? `${WEAPONS[id].pack} Schuss je Paket, ${cr(ammoPrice(WEAPONS[id]))}` : 'unendlich');
const lvlPrices = (id: WeaponId): number[] => Array.from({ length: MAX_LVL - 1 }, (_, i) => upgradePrice(WEAPONS[id], i + 1));
const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
const byPlace = [...W_IDS].sort((a, b) => placeOf(a).order - placeOf(b).order);
const wLink = (id: WeaponId): string => link('waffen', WEAPONS[id].name);

// ---------- Startseite ----------
function start(): string {
  const body = [
    '![Spielszene](img/spiel.png)',
    'A1X ist ein Mech-Shooter ohne Ende. Du räumst Raum um Raum, sammelst Credits und Fragmente und rüstest im Hangar auf. Dieses Wiki zeigt, wie alles funktioniert, mit den echten Werten aus dem Spiel.',
    '## Nach Bereich',
    table(
      ['Bereich', 'Inhalt'],
      PAGES.map(([f, t, info]) => [`[${t}](${f}.md)`, info]),
    ),
    '## So läuft ein Einsatz',
    [
      '1. Im Hangar wählst du Mech und Waffen. Den ersten Mech bekommst du geschenkt, die Pistole hast du von Anfang an.',
      '2. Im Raum zerstörst du alle Gegner. Dann öffnet sich die Schleuse zum nächsten Raum.',
      '3. Nach jedem gesäuberten Raum bekommst du sofort ein [Modul](module.md), nur für diesen Einsatz.',
      `4. Jeder 5. Raum ist ein [Boss](gegner.md#bosse). Ein Boss-Sieg hebt die höchste Waffenstufe um 2 und lässt ein [Relikt](welten.md) fallen.`,
      '5. Wird dein Mech zerstört, geht es zurück in den Hangar. Credits, Fragmente und EXP bleiben, die Module sind weg.',
      '6. Im Hangar rüstest du Waffen, Mechs und die [Werkstatt](werkstatt.md) auf und startest den nächsten Einsatz.',
    ].join('\n'),
    '## Währungen',
    table(
      ['Währung', 'Woher', 'Wofür'],
      [
        ['Credits', 'Gegner, Kisten, Bosse, Erfolge', 'Waffen, Waffenstufen, Munition, Mechs, Mech-Stufen, Werkstatt'],
        ['Fragmente', 'Elite-Gegner, Kisten, Tresore, Erfolge', `Augmente: ${AUG_COST} Fragmente je Augment auf Stufe ${MAX_LVL}`],
        ['EXP und Skillpunkte', 'jeder Abschuss gibt EXP, Kisten manchmal einen Skillpunkt, Bosse und Wächter beim ersten Sieg', `Pilot-Stufen, [Pilot-Skills](pilot.md#skills), [Begleiter](pilot.md#begleiter), danach ohne Ende die [Kalibrierung](pilot.md#kalibrierung)`],
        ['Baupläne', `nur Siege: ${BP.boss} je Boss beim ersten Mal, ${BP.duel} je [Duell](gegner.md#rivalen-duelle) (beim ersten Mal ${BP.duel + BP.first}), ${BP.core} für den Leitkern`, '[Mechs](mechs.md) und [Chips](laeufe.md#chips)'],
      ],
    ),
    'Nichts davon kann man mit echtem Geld kaufen. Käufe sind nur für Optik und neue Inhalte vorgesehen (`docs/MONETARISIERUNG.md`).',
    '## Wie dieses Wiki entsteht',
    'Die Seiten erzeugt `scripts/wiki.ts` direkt aus den Daten in `src/`. Nach einer Änderung an Waffen, Mechs, Upgrades oder Gegnern: `npm run wiki`. Die CI prüft, dass das Wiki zum Code passt. Die Bilder der Mechs und die Spielszene macht `npm run wiki:img` (braucht `npm run build` und `npx vite preview --port 4173`).',
  ];
  return [HEAD, '# A1X Wiki', nav(''), ...body].join('\n\n') + '\n';
}

// ---------- Mechs ----------
function mechs(): string {
  const list = M_IDS.map((m) => MECHS[m]);
  const hpAt = (m: MechDef, L: number): number => m.hp * PLAYER.hp * (1 + MECH_LVL.hp * (L - 1));
  const spAt = (m: MechDef, L: number): number => m.speed * (1 + MECH_LVL.speed * (L - 1));
  const traits = (m: MechDef): string[] => {
    const t: string[] = [];
    if (m.hover) t.push('schwebt über Abgründe');
    if (m.acidProof) t.push('Säure und Brand am Boden schaden nicht');
    if (m.armor) t.push(`nimmt ${pct(1 - m.armor)} weniger Schaden`);
    if (m.special === 'pool') t.push('Pfütze statt Schild');
    if (m.admin) t.push('Unikat, nur mit Admin-Freischaltung');
    return t;
  };
  const body: string[] = [
    '## Vergleich',
    table(
      ['', 'Mech', 'Bewegung', 'Leben (Stufe 1 → 10)', 'Tempo (1 → 10)', 'Schild', 'Ausweichen', 'Preis', 'Eigene Waffen'],
      list.map((m) => [
        `<img src="img/mech-${m.id}-1.png" width="56" alt="">`,
        link('mechs', m.name),
        m.move,
        `${r1(hpAt(m, 1))} → ${r1(hpAt(m, MECH_LVL.max))}`,
        `${r1(spAt(m, 1))} → ${r1(spAt(m, MECH_LVL.max))}`,
        m.special === 'pool' ? 'Pfütze' : sek(m.shield),
        `alle ${sek(m.dashCD)}`,
        m.admin ? 'Unikat' : `${m.bp} Baupläne${featFor('mech', m.id) ? `, nach dem Erfolg [${featFor('mech', m.id)!.name}](erfolge.md)` : ''}`,
        m.uniq.map((w) => wLink(w)).join(', '),
      ]),
      [3, 4, 5, 7],
    ),
    `Den ersten Mech bekommst du geschenkt, jeder weitere kostet den Preis. Leben ist schon mit dem Spieler-Faktor ${x(PLAYER.hp)} gerechnet (siehe [Kampfregeln](kampf.md)).`,
    '## Mech-Stufen',
    `Jeder Mech hat eigene Stufen 1 bis ${MECH_LVL.max}. Jede Stufe gibt ${pct(MECH_LVL.hp)} Leben und ${pct(MECH_LVL.speed, 1)} Tempo. Ab Stufe 4 trägt der Mech erste Panzerteile, ab Stufe 8 die volle Panzerung.`,
    table(
      ['Stufe', 'Leben', 'Tempo', 'Preis dieser Stufe', 'Summe', 'Aussehen'],
      Array.from({ length: MECH_LVL.max }, (_, i) => {
        const L = i + 1;
        const total = sum(Array.from({ length: L - 1 }, (_, k) => MECH_LVL.price(k + 1)));
        return [L, `+${pct(MECH_LVL.hp * (L - 1))}`, `+${pct(MECH_LVL.speed * (L - 1), 1)}`, L === 1 ? '–' : cr(MECH_LVL.price(L - 1)), L === 1 ? '–' : cr(total), ['schlank', 'erste Panzerteile', 'volle Panzerung'][tierOf(L)]!];
      }),
      [0, 1, 2, 3, 4],
    ),
  ];
  for (const m of list) {
    body.push(`## ${m.name}`);
    body.push(table(['Stufe 1', 'Stufe 4', 'Stufe 8', `Verwandlung: ${m.ult.name}`], [[1, 4, 8, 'u'].map((t) => `<img src="img/mech-${m.id}-${t}.png" width="150" alt="">`)]));
    body.push(`${m.info[0]!.toUpperCase()}${m.info.slice(1)}.${traits(m).length ? ` Besonderheiten: ${traits(m).join(', ')}.` : ''}`);
    body.push(
      table(
        ['Wert', ''],
        [
          ['Leben', `${r1(hpAt(m, 1))} auf Stufe 1, ${r1(hpAt(m, MECH_LVL.max))} auf Stufe ${MECH_LVL.max}`],
          ['Tempo', `${r1(spAt(m, 1))} auf Stufe 1, ${r1(spAt(m, MECH_LVL.max))} auf Stufe ${MECH_LVL.max}`],
          ['Wenden', m.turn === Infinity ? 'sofort' : `${r1(m.turn)} rad/s`],
          ['Haftung', m.grip >= 1 ? 'voll' : `${pct(m.grip)} (gleitet)`],
          [m.special === 'pool' ? 'Spezial' : 'Schild', m.special === 'pool' ? 'Pfütze, siehe unten' : sek(m.shield)],
          ['Ausweichen', `${sek(m.dash)} lang, alle ${sek(m.dashCD)}`],
          ['Preis', m.admin ? 'Unikat' : `${m.bp} Baupläne`],
          ...(featFor('mech', m.id) ? [['Freischalten', `Erfolg [${featFor('mech', m.id)!.name}](erfolge.md): ${featFor('mech', m.id)!.info}`]] : []),
        ],
      ),
    );
    body.push(`**Eigene Waffen:** ${m.uniq.map((w, k) => `Slot ${7 + k} ${wIcon(w, 16)} ${wLink(w)}`).join(' · ')}`);
    body.push(`**Verwandlung ${m.ult.name}:** ${m.ult.info}. Dauer ${sek(m.ult.dur)}, danach ${sek(m.ult.cd)} Abklingzeit, Dauerattacke alle ${sek(m.ult.tick)}. Dazu feuert die zuvor gewählte Waffe mit, siehe [Kampfregeln](kampf.md#verwandlung).`);
    if (m.special === 'pool') {
      body.push('**Pfütze:** Der Mech wird zur Pfütze, ist unverwundbar, schadet allen Gegnern im Radius und repariert sich dabei. Am Ende brechen Eisendornen hervor.');
      body.push(
        table(
          ['Wert', 'Grundwert', 'Stufen', 'Preise je Stufe'],
          [
            ['Dauer', sek(POOL.dur(0)), `bis ${sek(POOL.dur(POOL.durMax))}`, Array.from({ length: POOL.durMax }, (_, l) => cr(POOL.price('dur', l))).join(' · ')],
            ['Radius', n(POOL.rad(0)), `bis ${n(POOL.rad(POOL.radMax))}`, Array.from({ length: POOL.radMax }, (_, l) => cr(POOL.price('rad', l))).join(' · ')],
            ['Eisendornen', `${POOL.spikeDmg} Schaden`, `bis ${x(POOL.spike(POOL.spikeMax))}`, Array.from({ length: POOL.spikeMax }, (_, l) => cr(POOL.price('spike', l))).join(' · ')],
            ['Schaden in der Pfütze', `${POOL.dps}/s`, '', ''],
            ['Reparatur', `${pct(POOL.heal)} des Schadens`, '', ''],
            ['Abklingzeit', sek(POOL.cd), '', ''],
          ],
        ),
      );
    }
    if (m.id === 'liquid') {
      body.push(
        `**Zauberkugeln:** Silver zaubert mit Mana statt mit Munition, als einziger Mech. Mana: ${MANA.max} plus ${MANA.lvl} je Mech-Stufe, lädt ${MANA.regen} je Sekunde nach, ${MANA.kill} je Abschuss, ${MANA.pick} je Munitionsfund. Gewählt wird im Ringmenü (Handy: runder Knopf oben links, Rechner: V oder rechte Maustaste, offen wählen 1 bis 8 die Kugel). Jede Kugel wirkt auf drei Arten: auf einen ${MODE_NAME.foe}, auf dich ${MODE_NAME.self}, auf die ${MODE_NAME.area} rundum. Kosten steigen je Stufe um ${pct(MANA.lvCost)}. Jede gefundene Stufe bleibt wählbar (Ringmenü, Stufen-Knopf unter dem Ring oder Taste X): tiefere Stufen kosten weniger Mana.`,
        `Am Anfang hat Silver ${ORB_START.map((o) => ORBS[o].name).join(', ')}. Bosse, Wächter und Rivalen bringen der Reihe nach ${ORB_FIND.map((o) => ORBS[o].name).join(', ')}, danach Stufen. ${ORBS.light.name} kommt zuletzt, wenn alle anderen auf Stufe 3 sind.`,
        table(
          ['Kugel', 'Stufen', ...MODES.map((md) => `${MODE_NAME[md]} (Mana auf Stufe 1)`)],
          ORB_IDS.map((o) => [`**${ORBS[o].name}**`, String(ORBS[o].max), ...MODES.map((md) => `${ORBS[o][md]} (${orbCost(o, md, 1)})`)]),
        ),
        '**Stufen:** Jede Stufe bringt eine neue Wendung je Wirkweise.',
        table(
          ['Kugel', 'Wirkweise', 'Stufe 2', 'Stufe 3'],
          ORB_IDS.flatMap((o) => (ORBS[o].up ? MODES.map((md) => [`**${ORBS[o].name}**`, MODE_NAME[md], ORBS[o].up![md][0], ORBS[o].up![md][1]]) : [])),
        ),
        `**Reaktionen:** Ein Zauber markiert sein Ziel ${sek(REACT_T)} lang mit seiner Kugel. Trifft eine andere Kugel dasselbe Ziel, entsteht eine Reaktion. ${ORBS.time.name}, ${ORBS.heal.name} und ${ORBS.light.name} reagieren mit jeder Kugel.`,
        table(
          ['Reaktion', 'Kugeln', 'Wirkung'],
          REACTS.map((r) => [`**${r.name}**`, `${ORBS[r.a].name} + ${r.b === '*' ? 'jede' : ORBS[r.b].name}`, r.info]),
        ),
        `**${OPUS.name}:** Sind alle acht Kugeln gefunden, wird die Verwandlung zum ${OPUS.name}: alle Kugeln kreisen um Silver, Zaubern kostet nichts, alle ${sek(OPUS.cd)} ein Zauber, die Kugeln wechseln sich ab und wirken auch von selbst auf den nächsten Gegner. Jeder Zauber füllt das Werk um ${OPUS.cast}, jede Reaktion um ${OPUS.react}, jeder Abschuss um ${OPUS.kill} (bis ${OPUS.need}), in drei Stufen: ${OPUS.stages.map((x) => x.name).join(', ')}. Voll vollendet es sich zum **Grossen Werk**: alle acht Kugeln treffen nacheinander jeden Gegner im Umkreis von ${OPUS.r} mit je ${OPUS.dmg} Schaden. Wer daran stirbt oder danach unter ${pct(OPUS.gold)} Leben hat, wird zu Silber und gibt ${x(OPUS.cr)} Credits. Bosse und Rivalen verlieren ${pct(OPUS.boss)} ihres Lebens. Danach beginnt das Werk von vorn.`,
      );
    }
  }
  return page('mechs', 'Mechs', 'Jeder Mech bewegt sich anders, hat 3 eigene Waffen (Slot 7, 8, 9) und eine eigene Verwandlung. Die Waffen auf Slot 1 bis 6 teilen sich alle Mechs.', body);
}

// ---------- Waffen ----------
function weapons(): string {
  const body: string[] = [
    '## So funktionieren Waffen',
    [
      `- **Eine Waffe zugleich.** Es feuert immer nur die gewählte Waffe. Zwei zugleich nur in der Verwandlung oder mit dem [${UPGRADES.arm.name}](werkstatt.md) aus der Werkstatt.`,
      '- **Slot 1 bis 6** sind Waffenklassen für alle Mechs. Je Klasse rüstest du eine Waffe aus: die Startwaffe oder eine spätere Variante.',
      `- **Slot 7 bis 9** sind die eigenen Waffen deines Mechs, siehe [Mechs](mechs.md).`,
      `- **Stufen 1 bis ${MAX_LVL}.** Jede Stufe gibt +${pct(lvlMul(2) - 1)} Schaden. Die Reichweite wächst von ${pct(rangeK(1))} auf ${pct(rangeK(MAX_LVL))}.`,
      `- **Drei Formen.** Basis bis Stufe ${EXT_LVL - 1}, Erweitert ab Stufe ${EXT_LVL}, auf Stufe ${MAX_LVL} eines von 2 Augmenten (${AUG_COST} Fragmente, ein gekauftes Augment kannst du jederzeit wieder einsetzen).`,
      `- **Seltenheit.** Jede Waffe hat eine Grundseltenheit, die erweiterte Form hebt sie um eine Stufe, ein Augment um zwei (siehe [unten](#seltenheit)).`,
      `- **Stufen-Grenze.** Ohne Boss-Sieg geht es bis Stufe ${lvlCap(0)}, jeder Boss-Sieg hebt die Grenze um 2 (siehe [Pilot](pilot.md#stufen-grenze)).`,
      '- **Munition.** Manche Waffen brauchen Munition. Pakete kaufst du im Hangar, Kisten und Gegner lassen welche fallen.',
    ].join('\n'),
    `Alle Schadenswerte sind mit dem Spieler-Faktor ${x(PLAYER.dmg)} gerechnet, ohne Skills und Module. „Grundwert/s“ ist Schaden je Treffer mal Schüsse je Sekunde. Fächer, Salven, Flächen, Brand und Gift kommen noch dazu, die Formen beschreiben sie.`,
    '## Seltenheit',
    `Die Farbe zeigt, wie weit eine Waffe ist: im Hangar am Rahmen der Karte, in der Waffenleiste am Rahmen des Slots. Die Grundseltenheit hängt an der Freischalt-Stufe, eigene Mech-Waffen nach Slot (7: ${RARE[UNIQ_RARE[0]!]!.name}, 8: ${RARE[UNIQ_RARE[1]!]!.name}, 9: ${RARE[UNIQ_RARE[2]!]!.name}). Standard, Selten und Episch haben dieselben Farben wie bei den [Modulen](module.md).`,
    table(
      ['', 'Seltenheit', 'Farbe', 'Grundseltenheit von', 'so viele Waffen erweitert', 'so viele mit Augment'],
      RARE.map((r, k) => [
        rBadge(k),
        `**${r.name}**`,
        `\`${r.c}\``,
        byPlace.filter((id) => rareOf(id) === k).map((id) => wLink(id)).join(', ') || '–',
        byPlace.filter((id) => k > 0 && formRare(id, 1) === k).length || '–',
        byPlace.filter((id) => k > 0 && formRare(id, 2) === k).length || '–',
      ]),
      [4, 5],
    ),
    '## Nach Klasse',
    table(
      ['Slot', 'Klasse', 'Startwaffe', 'Varianten'],
      CLASSES.map((c, i) => [i + 1, c.name, `${wIcon(c.list[0]!, 16)} ${wLink(c.list[0]!)}`, c.list.slice(1).map((w) => `${wIcon(w, 16)} ${wLink(w)}`).join(', ') || '–']),
      [0],
    ),
    '## Nach Mech',
    table(
      ['Mech', 'Slot 7', 'Slot 8', 'Slot 9'],
      M_IDS.map((m) => [link('mechs', MECHS[m].name), ...MECHS[m].uniq.map((w) => `${wIcon(w, 16)} ${wLink(w)}`)]),
    ),
    '## Alle Waffen',
    table(
      ['', 'Waffe', 'Seltenheit', 'Slot', 'Gruppe', 'Schaden je Treffer (1 → 10)', 'Schüsse/s', 'Grundwert/s (10)', 'Reichweite (1 → 10)', 'Munition', 'Preis'],
      byPlace.map((id) => {
        const p = placeOf(id);
        return [wIcon(id), wLink(id), rBadge(rareOf(id)), p.slot, p.group, `${r1(dmgAt(id, 1))} → ${r1(dmgAt(id, MAX_LVL))}`, perS(rate(id)), r1(dmgAt(id, MAX_LVL) * rate(id)), `${n(rangeAt(id, 1))} → ${n(rangeAt(id, MAX_LVL))}`, WEAPONS[id].pack ? n(WEAPONS[id].pack) : '∞', WEAPONS[id].price ? cr(WEAPONS[id].price) : 'frei'];
      }),
      [3, 5, 6, 7, 8, 9, 10],
    ),
    '## Ranglisten',
    'Dieselben Waffen, anders sortiert. Werte auf Stufe 10.',
  ];
  const rank = (title: string, val: (id: WeaponId) => number, fmt: (v: number) => string, asc = false): string[] => {
    const s = [...W_IDS].sort((a, b) => (asc ? val(a) - val(b) : val(b) - val(a)) || placeOf(a).order - placeOf(b).order);
    return [`### ${title}`, table(['#', '', 'Waffe', 'Gruppe', title.replace(/^Nach /, '')], s.map((id, i) => [i + 1, wIcon(id, 16), wLink(id), placeOf(id).group, fmt(val(id))]), [0, 4])];
  };
  body.push(...rank('Nach Schaden je Treffer', (id) => dmgAt(id, MAX_LVL), r1));
  body.push(...rank('Nach Grundwert pro Sekunde', (id) => dmgAt(id, MAX_LVL) * rate(id), r1));
  body.push(...rank('Nach Reichweite', (id) => rangeAt(id, MAX_LVL), (v) => `${n(v)} (${fields(v)})`));
  body.push(...rank('Nach Preis', (id) => WEAPONS[id].price, (v) => (v ? cr(v) : 'frei'), true));
  body.push('## Im Detail');
  for (const id of byPlace) {
    const w = WEAPONS[id];
    const p = placeOf(id);
    const prices = lvlPrices(id);
    body.push(`### ${w.name}`);
    body.push(`${wIcon(id, 40)} **Slot ${p.slot}** · ${p.group} · ${rBadge(rareOf(id))}`);
    body.push(
      table(
        ['Wert', 'Stufe 1', `Stufe ${EXT_LVL}`, `Stufe ${MAX_LVL}`],
        [
          ['Schaden je Treffer', r1(dmgAt(id, 1)), r1(dmgAt(id, EXT_LVL)), r1(dmgAt(id, MAX_LVL))],
          ['Reichweite', `${n(rangeAt(id, 1))} (${fields(rangeAt(id, 1))})`, n(rangeAt(id, EXT_LVL)), `${n(rangeAt(id, MAX_LVL))} (${fields(rangeAt(id, MAX_LVL))})`],
          ['Schüsse je Sekunde', perS(rate(id)), '', ''],
          ['Grundwert/s', r1(dmgAt(id, 1) * rate(id)), r1(dmgAt(id, EXT_LVL) * rate(id)), r1(dmgAt(id, MAX_LVL) * rate(id))],
        ],
        [1, 2, 3],
      ),
    );
    body.push(
      [
        `- **Basis** ${rBadge(formRare(id, 0))} ${w.info}`,
        `- **Erweitert** (ab Stufe ${EXT_LVL}) ${rBadge(formRare(id, 1))} ${w.ext}`,
        ...w.aug.map((a, k) => `- **Augment ${k + 1}, ${a.name}** ${rBadge(formRare(id, 2))} ${a.info}`),
        `- **Munition:** ${ammoOf(id)}`,
        `- **Freischalten:** ${unlockOf(id)}`,
        `- **Stufen 2 bis ${MAX_LVL}:** ${prices.map((v) => n(v)).join(' · ')} Credits, zusammen ${cr(sum(prices))}`,
      ].join('\n'),
    );
  }
  return page('waffen', 'Waffen', `${W_IDS.length} Waffen: 6 Klassen mit Varianten für alle Mechs und je 3 eigene Waffen pro Mech.`, body);
}

// ---------- Werkstatt ----------
function workshop(): string {
  const body = [
    '## Upgrades',
    table(
      ['Upgrade', 'Wirkung', 'Stufen', 'Preis je Stufe', 'Zusammen', 'Bedingung'],
      UP_IDS.map((id) => {
        const u = UPGRADES[id];
        const ps = Array.from({ length: u.max }, (_, l) => upPrice(id, l));
        return [`**${u.name}**`, u.info, u.max, ps.map((v) => n(v)).join(' · '), cr(sum(ps)), u.bosses ? `ab ${plural(u.bosses, 'Boss-Sieg', 'Boss-Siegen')}` : '–'];
      }),
      [2, 4],
    ),
    `Alle Werkstatt-Upgrades zusammen kosten ${cr(sum(UP_IDS.flatMap((id) => Array.from({ length: UPGRADES[id].max }, (_, l) => upPrice(id, l)))))}.`,
    '## Übertaktung',
    `Freiwillig schwerer, dafür mehr Beute. Stufe 0 bis ${OC_MAX}. Die nächste Stufe schaltet ein Boss-Sieg auf der aktuellen frei.`,
    table(
      ['Stufe', 'Gegner-Leben', 'Gegner-Schaden', 'Beute', 'Elite-Chance'],
      Array.from({ length: OC_MAX + 1 }, (_, oc) => [oc, x(ocHp(oc)), x(ocDmg(oc)), x(ocLoot(oc)), `+${pct(ocElite(oc))}`]),
      [0, 1, 2, 3, 4],
    ),
  ];
  return page('werkstatt', 'Werkstatt', 'Dauerhafte Verbesserungen für alle Mechs, bezahlt mit Credits. Jede Stufe kostet mehr als die vorige. Nichts davon wird je für echtes Geld verkauft.', body);
}

// ---------- Module ----------
function modules(): string {
  const open = (boss: boolean): ModDef[] => MOD_IDS.map((id) => MODS[id]).filter((m) => boss || !m.boss);
  const share = (boss: boolean, luck: number): number[] => {
    const w = (m: ModDef) => (boss ? MOD_W.boss : MOD_W.room)[m.rare]! * (m.rare > 0 ? 1 + MOD_W.luck * luck : 1);
    const all = open(boss);
    const tot = sum(all.map(w));
    return RARITY.map((_, r) => sum(all.filter((m) => m.rare === r).map(w)) / tot);
  };
  const LUCK = UPGRADES.luck.max;
  const body = [
    '## Seltenheit',
    `Nach Bossen und aus Tresoren kommen öfter seltene Module. Das [${UPGRADES.luck.name}](werkstatt.md) hebt die Chance auf Seltene und Epische um ${pct(MOD_W.luck)} je Stufe. Die Werte gelten, solange noch kein Modul voll ist.`,
    table(
      ['Seltenheit', 'nach einem Raum', `mit ${UPGRADES.luck.name} ${LUCK}`, 'nach einem Boss'],
      RARITY.map((name, r) => [name, pct(share(false, 0)[r]!), pct(share(false, LUCK)[r]!), pct(share(true, 0)[r]!)]),
      [1, 2, 3],
    ),
  ];
  RARITY.forEach((name, r) => {
    body.push(`## ${name}`);
    body.push(rBadge(RARE.findIndex((q) => q.name === name)));
    body.push(
      table(
        ['Modul', 'Wirkung je Stufe', 'Höchststufe', 'Hinweis'],
        MOD_IDS.map((id) => MODS[id])
          .filter((m) => m.rare === r)
          .map((m) => {
            const f = featFor('mod', m.id);
            return [`**${m.name}**`, m.info, m.max, [m.boss ? 'nur nach Bossen und aus Tresoren' : '', f ? `erst nach dem Erfolg [${f.name}](erfolge.md)` : ''].filter(Boolean).join(', ')];
          }),
        [2],
      ),
    );
  });
  return page('module', 'Module', 'Nach jedem gesäuberten Raum bekommst du sofort ein zufälliges Modul, ohne Pause und ohne Wahl. Module gelten nur für diesen Einsatz. Dasselbe Modul kann mehrmals kommen und steigt dann eine Stufe.', body);
}

// ---------- Pilot ----------
function pilot(): string {
  const levels: [number, number, number][] = [];
  let need = PILOT.first,
    tot = 0;
  for (let l = 1; l <= 30; l++) {
    tot += need;
    levels.push([l, need, tot]);
    need = Math.round(need * PILOT.mul);
  }
  type Row = { pilot: number; bosses: number; what: string; need: string; price: string };
  const rows: Row[] = [];
  for (const id of Object.keys(UNLOCK) as WeaponId[]) {
    const u = UNLOCK[id]!;
    rows.push({ pilot: u.pilot, bosses: u.bosses, what: `${wIcon(id, 16)} ${wLink(id)}`, need: u.need.map(([r, l]) => `${refName(r)} ${l}`).join(', ') || '–', price: cr(WEAPONS[id].price) });
  }
  UNIQ_UNLOCK.forEach((u, k) => {
    const prices = [...new Set(M_IDS.filter((m) => !MECHS[m].admin).map((m) => WEAPONS[MECHS[m].uniq[k]].price))];
    rows.push({ pilot: u.pilot, bosses: u.bosses, what: `eigene Waffe Slot ${7 + k} (je Mech)`, need: u.need.map(([r, l]) => `${refName(r)} ${l}`).join(', '), price: prices.map(cr).join(' / ') });
  });
  rows.sort((a, b) => a.pilot - b.pilot || a.bosses - b.bosses);
  const body = [
    '## Pilot-Stufen',
    `Jeder Abschuss gibt EXP. Die erste Stufe braucht ${PILOT.first} EXP, jede weitere ${pct(PILOT.mul - 1)} mehr. Jede Stufe gibt 1 Skillpunkt, Kisten geben manchmal einen dazu.`,
    table(['Stufe', 'EXP für diese Stufe', 'EXP gesamt'], levels.map(([l, a, b]) => [l, n(a), n(b)]), [0, 1, 2]),
    '## Skills',
    'Skillpunkte verteilst du im Hangar unter „Pilot“. Sie gelten für alle Mechs.',
    table(['Skill', 'Wirkung', 'Höchststufe'], (Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((id) => [`**${SKILLS[id].name}**`, SKILLS[id].info, SKILLS[id].max]), [2]),
    '## Kalibrierung',
    `Sobald alle Pilot-Skills voll sind, nimmt die Kalibrierung jeden weiteren Skillpunkt, ohne Obergrenze. Jeder Punkt bringt etwas weniger als der vorige: Wert nach n Punkten = Grenze × (1 − (1 − k)^n). Die Grenze wird nie ganz erreicht.`,
    table(
      ['Kalibrierung', 'wirkt auf', '1. Punkt', 'nach 10', 'nach 50', 'nach 100', 'Grenze'],
      (Object.keys(CAL) as CalId[]).map((id) => {
        const c = CAL[id],
          sg = id === 'cd' ? '−' : '+';
        return [`**${c.name}**`, c.what, ...[1, 10, 50, 100].map((k) => sg + pct(calVal(id, k), 1)), sg + pct(c.cap)];
      }),
      [2, 3, 4, 5, 6],
    ),
    '## Begleiter',
    `Kleine Helfer-Bots fliegen neben deinem Mech. Jeder hat eine Daueraktion und eine Fähigkeit. Kauf und Stufen kosten Skillpunkte aus demselben Topf wie die Skills: Kauf ${COMP_COST[0]}, dann ${COMP_COST.slice(1).join(', ')} für Stufe 2 bis ${COMP_MAX}. Jede Stufe senkt die Abklingzeit um 5 %. Platz 1 löst du mit dem Begleiter-Knopf aus (Taste F oder C, Gamepad X). Platz 2 gibt es ab Pilot ${COMP_SLOT2.pilot} für ${COMP_SLOT2.sp} Skillpunkte, er löst von selbst aus. Jeder Boss und jeder Wächter gibt beim ersten Sieg je Raum-Nummer ${BOSS_SP} Skillpunkt.`,
    table(
      ['Begleiter', 'Dauernd (Stufe 1 / 5)', 'Fähigkeit (Stufe 1 / 5)', 'Abklingzeit', 'Auf Platz 2'],
      COMP_IDS.map((id) => {
        const c = COMPS[id];
        return [`**${c.name}**`, `${c.passive(1)} / ${c.passive(COMP_MAX)}`, `**${c.act}**: ${c.active(1)} / ${c.active(COMP_MAX)}`, `${Math.round(compCd(id, 1))} / ${Math.round(compCd(id, COMP_MAX))} s`, c.auto];
      }),
    ),
    '## Stufen-Grenze',
    'Wie weit du Waffen aufrüsten kannst, hängt von den Boss-Siegen ab.',
    table(['Boss-Siege', 'höchste Waffenstufe'], [0, 1, 2, 3].map((b) => [b === 3 ? '3 oder mehr' : b, lvlCap(b)]), [1]),
    '## Freischalt-Reihenfolge',
    'Neue Waffen brauchen eine Vorgänger-Waffe auf Mindeststufe, eine Pilot-Stufe und Boss-Siege. Erst dann kannst du sie kaufen.',
    table(['Pilot', 'Boss-Siege', 'Freischaltung', 'braucht', 'Preis'], rows.map((r) => [r.pilot, r.bosses, r.what, r.need, r.price]), [0, 1, 4]),
  ];
  return page('pilot', 'Pilot', 'Der Pilot steigt mit jedem Einsatz auf. Seine Stufe schaltet Waffen frei und gibt Skillpunkte.', body);
}

// ---------- Gegner ----------
function foes(): string {
  const normal = (Object.keys(FOES) as FoeKind[]).filter((k) => !FOES[k].loot && FOES[k].ai !== 'boss');
  const ROOMS = [1, 5, 10, 15, 20, 30, 50];
  const extra = (k: FoeKind): string => {
    const f = FOES[k];
    return [f.shot ? `Plasma ${SHOT_INFO[f.shot]}` : '', f.shield ? 'Energieschild vorne, Geschosse prallen ab' : '', f.brood ? `zerfällt beim Tod in ${f.brood} ${FOES.mite.name}e` : '', f.ward ? `gibt Verbündeten eine Barriere (${pct(f.ward)} ihres Lebens, Bosse ein Zehntel)` : '', f.float ? 'schwebt' : '', k === 'pylon' ? `wächst nur beim ${FOES.quartz.name} und schirmt es ab` : ''].filter(Boolean).join(', ');
  };
  const body = [
    '## Gegner',
    `Werte im ersten Raum. Leben ${x(FOE_HP)} und Schaden ${x(FOE_DMG)} sind schon eingerechnet.`,
    table(
      ['Gegner', 'Verhalten', 'Leben', 'Schaden', 'Tempo', 'Credits', 'EXP', 'Besonderes'],
      normal.map((k) => {
        const f = FOES[k];
        return [`**${f.name}**`, AI_INFO[f.ai], r1(f.hp * FOE_HP), f.dmg ? r1(f.dmg * FOE_DMG) : '–', f.speed || '–', f.cr, f.xp, extra(k)];
      }),
      [2, 3, 4, 5, 6],
    ),
    '## Härte mit der Tiefe',
    'Je tiefer der Raum, desto zäher die Gegner. Credits steigen mit.',
    table(
      ['Raum', 'Leben', 'Schaden', 'Credits', 'EXP', 'Elite-Chance'],
      ROOMS.map((r) => [r, x(hpMul(r - 1) * FOE_HP), x(dmgMul(r - 1) * FOE_DMG), x(crMul(r - 1)), x(xpMul(r - 1)), pct(eliteChance(r - 1, 0, false))]),
      [0, 1, 2, 3, 4, 5],
    ),
    '## Elite',
    `Jeder Gegner kann Elite sein. Die Chance beginnt bei ${pct(ELITE.base)}, steigt je Raum um ${pct(ELITE.step, 1)} bis ${pct(ELITE.cap)}, die [Übertaktung](werkstatt.md#übertaktung) kommt dazu. Im Elite-Trupp ist sie ${x(ELITE.room)}, höchstens ${pct(ELITE.max)}. Elite geben Credits ${x(SCALE.eliteCr)} und EXP ${x(SCALE.eliteXp)}, öfter Beute und mit ${pct(FOE_LOOT.eliteFrag)} ein Fragment (im Elite-Trupp ${pct(FOE_LOOT.eliteFragAnom)}). Spätestens nach ${FOE_LOOT.fragPity} Elite ohne Fragment kommt sicher eins.`,
    table(
      ['Eigenschaft', 'Wirkung'],
      Object.values(AFFIXES).map((a) => [`**${a.name}**`, a.info]),
    ),
    '## Störungen',
    'Jede Störung hat eine Vorwarnung. Wer rechtzeitig ausweicht oder den Schild an hat, bleibt verschont. Wer den Gegner beim Ausholen betäubt oder zerstört, bricht den Angriff ab.',
    table(
      ['Störung', 'Wer', 'Ab Raum', 'Vorwarnung', 'Wirkung'],
      [
        ['**Betäubung**', `${FOES.heavy.name}: jeder ${DEBUFF.stomp.every}. Angriff ein Stampfer`, DEBUFF.stomp.from + 1, `gelber Ring, ${DEBUFF.stomp.warn} s`, `${DEBUFF.stomp.stun} s nicht bewegen, nicht feuern, ${pct(DEBUFF.stomp.dmg)} Schaden. Danach ${DEBUFF.stomp.stun + DEBUFF.stunImm} s keine neue Betäubung.`],
        ['**Betäubung**', `${FOES.titan.name}: der erste Einschlag der Salve`, DEBUFF.bossStun.from + 1, 'roter Ring', `${DEBUFF.bossStun.t} s`],
        ['**Gestört**', FOES.jammer.name, '10', `cyan Ring um ihn, ${DEBUFF.jam.warn} s`, `${DEBUFF.jam.t} s laden die Waffen mit ${pct(DEBUFF.jam.rate)} Tempo nach. Schild und Verwandlung gehen.`],
        ['**Netz**', `${FOES.spider.name}: spuckt alle ${DEBUFF.web.cd} bis ${DEBUFF.web.cd + 2} s`, DEBUFF.web.from + 1, `Ring am Boden, ${DEBUFF.web.warn} s`, `bremst auf ${pct(DEBUFF.web.slow)}, hält ${DEBUFF.web.life} s. Ausweichen reisst durch, schwebende Mechs merken nichts.`],
        ['**Gift**', `${FOES.sapper.name} und Elite „${AFFIXES.toxic.name}“`, `${DEBUFF.gas.from + 1} (Elite immer)`, 'grüne Wolke', `Säure, solange du drin stehst, ${DEBUFF.gas.life} s lang. Schild schützt.`],
      ],
    ),
    '## Klügere Gegner',
    `Ab Raum ${SMART.dodgeFrom + 1} springen Fernkämpfer zur Seite, wenn du auf sie zielst (Chance ${pct(SMART.dodge)}, mit Druck bis ${pct(SMART.dodge + 0.3)}). Nahkämpfer kommen von der Seite statt in einer Reihe. Ab Raum ${SMART.leadFrom + 1} halten Schützen ${pct(SMART.lead)} vor, mit Druck bis 100 %: Wer geradeaus läuft, wird getroffen.`,
    '## Spielleiter',
    `Der Spielleiter misst, wie viel Leben du in einem Raum verlierst. Unter ${pct(DIRECTOR.easy)} steigt der Druck um ${DIRECTOR.up}, über ${pct(DIRECTOR.hard)} (oder Leben unter ${pct(DIRECTOR.low)}) sinkt er um ${DIRECTOR.down}. Jeder Raum über deinem Rekord bringt ${DIRECTOR.record} Druck dazu, höchstens ${DIRECTOR.recMax}. Höchster Druck: ${DIRECTOR.max}. Die Stufe (je 0,5 eine) steht neben dem Raumnamen.`,
    table(
      ['Druck', 'Elite-Chance', 'Angriffe', 'Vorhalten', 'Rudel'],
      [0, 0.5, 1, 1.5].map((p) => [p, `+${pct(DIRECTOR.elite * p)}`, `${pct(1 + DIRECTOR.cd * p)} so oft`, pct(Math.min(1, SMART.lead + DIRECTOR.lead * Math.min(1, p))), p >= DIRECTOR.packFrom ? `nach ${DIRECTOR.calm} s ohne Treffer, ${Math.round(DIRECTOR.pack[0] + (DIRECTOR.pack[1] - DIRECTOR.pack[0]) * Math.min(1, p / DIRECTOR.max))} Gegner, höchstens ${DIRECTOR.packs} je Raum` : '–']),
      [0, 1, 2, 3],
    ),
    `Ein Rudel besteht aus ${[...new Set(PACK)].map((k) => FOES[k].name).join(', ')}, etwas schneller als sonst, und kommt durch die Schleuse (oder vom Start, wenn du an der Schleuse stehst).`,
    '## Bosse',
    `Jeder 5. Raum ist ein Boss-Raum. Die Bosse kommen in fester Reihenfolge, danach geht es von vorn los, mit mehr Leben. Bosse haben ${x(SCALE.boss)} des Lebens, das ihnen die Tiefe gäbe. Ein Boss lässt Fragmente (${bossFrags(4)}, je 10 Räume Tiefe eins mehr), eine Reparatur, Munition und das Relikt der Welt fallen. Danach gibt es ein Modul mit Boss-Chancen und beim ersten Sieg je Raum ${BOSS_SP} Skillpunkt.`,
    table(
      ['Raum', 'Boss', 'Leben', 'Schaden', 'Credits', 'EXP', 'Fragmente'],
      BOSSES.map((k, j) => {
        const i = 5 * (j + 1) - 1;
        const f = FOES[k];
        return [i + 1, link('gegner', f.name), n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), r1(f.dmg * dmgMul(i) * FOE_DMG), n(f.cr * crMul(i)), n(f.xp * xpMul(i)), bossFrags(i)];
      }),
      [0, 2, 3, 4, 5, 6],
    ),
  ];
  for (const k of BOSSES) {
    body.push(`### ${FOES[k].name}`);
    body.push(BOSS_TIP[k] ?? '');
  }
  body.push('## Wächter');
  body.push(
    `In Raum 3, 13, 23, … wartet ein Wächter: ein Zwischenboss mit Lebensbalken, der aufwacht, wenn du nah kommst oder ihn triffst. Dazwischen, in Raum 8, 18, 28, …, kommt stattdessen ein [Rivale](#rivalen-duelle). Im Raum sind dafür weniger andere Gegner, und es gibt keine Raum-Lage. Ein Wächter lässt Fragmente (1, je 10 Räume Tiefe eins mehr), eine Reparatur, einen Waffenfund und einen Stern fallen. Danach gibt es ein Modul mit Boss-Chancen und beim ersten Sieg je Raum ${BOSS_SP} Skillpunkt.`,
  );
  body.push(
    table(
      ['Raum', 'Wächter', 'Leben', 'Schaden', 'Credits', 'EXP'],
      MINIS.map((k, j) => {
        const i = 10 * j + 2;
        const f = FOES[k];
        return [i + 1, f.name, n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), r1(f.dmg * dmgMul(i) * FOE_DMG), n(f.cr * crMul(i)), n(f.xp * xpMul(i))];
      }),
      [0, 2, 3, 4, 5],
    ),
  );
  for (const k of MINIS) {
    body.push(`### ${FOES[k].name}`);
    body.push(MINI_TIP[k] ?? '');
  }
  body.push('## Rivalen-Duelle');
  body.push(
    `In Raum 8, 18, 28, … fordert dich ein Rivale heraus: ein anderer Mech mit vollem Arsenal, 1 gegen 1 in einer offenen Arena. Rivalen sind Mechs, die du noch nicht hast, sonst einer deiner anderen. Er trägt seine 3 eigenen Waffen und eine Klassenwaffe, die mit der Tiefe wechselt, und nutzt wie du Schild, Ausweichen und Verwandlung: Schild, wenn er unter ${pct(RIVAL.shieldAt)} Leben getroffen wird (alle ${sek(RIVAL.shieldCd)}), Ausweichschritt gegen Schüsse (alle ${sek(RIVAL.dashCd)}), Verwandlung bei ${pct(RIVAL.ultAt)} Leben für ${sek(RIVAL.ultT)} mit ${x(RIVAL.ultDmg)} Schaden. Sein Leben hängt vom Mech ab: ${pct(RIVAL.hpBase)} Grundwert plus der Rest nach dem Leben seines Mechs. Ein Sieg gibt ${plural(BP.duel, 'Bauplan', 'Baupläne')} (beim ersten Mal je Raum ${BP.duel + BP.first}), Fragmente, eine Reparatur, einen Stern und ein Modul mit Boss-Chancen.`,
  );
  {
    const f = FOES.rival;
    body.push(
      table(
        ['Raum', 'Leben (Grundwert)', 'Schaden', 'Credits', 'EXP'],
        [7, 17, 27, 37].map((i) => [i + 1, n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), r1(f.dmg * dmgMul(i) * FOE_DMG), n(f.cr * crMul(i)), n(f.xp * xpMul(i))]),
        [0, 1, 2, 3, 4],
      ),
    );
  }
  {
    const i = CORE.every - 1,
      f = FOES.core;
    body.push(`### ${f.name} (End-Boss)`);
    body.push(
      `Jeder ${CORE.every}. Raum ist statt des normalen Bosses der ${f.name}. In Raum ${CORE.every}: Leben ${n(f.hp * hpMul(i) * FOE_HP * SCALE.boss)}, Schaden ${r1(f.dmg * dmgMul(i) * FOE_DMG)}, ${n(f.cr * crMul(i))} Credits. ${BOSS_TIP.core ?? ''} Phase 1 kämpft wie der Koloss, Phase 2 dazu wie der Belagerer, Phase 3 wie Belagerer, Königin und Abgrund-Titan, Phase 4 mit allem. Bei jedem Wechsel (75, 50 und 25 % Leben) ein Störimpuls mit Radius ${CORE.emp} und ${CORE.adds} oder mehr Drohnen. Nach dem Klauenschlag liegt sein Kern offen. Danach geht der Einsatz endlos weiter.`,
    );
  }
  body.push('## Raum-Lagen');
  body.push(`Ab Raum ${ANOM.from + 1} hat jeder Raum mit ${pct(ANOM.p)} Chance eine Sonderregel. Im Schwarm haben die Gegner ${x(SCALE.swarm)} Leben.`);
  body.push(
    table(
      ['Lage', 'Wirkung'],
      Object.values(ANOMALY)
        .filter((a) => a.name)
        .map((a) => [`**${a.name}**`, a.info]),
    ),
  );
  return page('gegner', 'Gegner', 'Alle Gegner, Elite-Eigenschaften, Bosse und Raum-Lagen.', body);
}

// ---------- Beute ----------
function loot(): string {
  const DROP: Record<Drop, string> = { none: 'nichts', repair: 'Reparatur', boost: 'Boost', ammo: 'Munition', frag: 'Fragment', sp: 'Skillpunkt', core: 'Modul-Kern' };
  const crateRows = CRATES.map((k) => {
    const L = CRATE_LOOT[k];
    const tot = sum(L.table.map(([v]) => v));
    return [`**${FOES[k].name}**`, r1(FOES[k].hp), `${L.cr[0]} bis ${L.cr[1]}`, L.rolls, L.always.map((d) => DROP[d]).join(', ') || '–', L.table.map(([v, d]) => `${DROP[d]} ${pct(v / tot)}`).join(', ')];
  });
  const ROOMS = [1, 5, 10, 20, 40];
  const body = [
    '## Kisten',
    'Kisten stehen in jedem Raum und zählen nicht zum Räumen. Sie leuchten nach ihrem wichtigsten Inhalt: grün Reparatur, rot Boost, blau Munition, violett Fragmente.',
    table(['Kiste', 'Leben', 'Credits', 'Würfe', 'immer dabei', 'Tabelle je Wurf'], crateRows, [1, 3]),
    `Leben im ersten Raum, je Raum ${pct(SCALE.crate)} mehr. Credits wachsen mit der Tiefe wie bei den Gegnern. Das [${UPGRADES.luck.name}](werkstatt.md) senkt die Chance auf „nichts“. Ein **${FOES.tnt.name}** explodiert beim Zerstören (Radius ${FOES.tnt.blast}) und trifft alle, auch dich.`,
    '### Welche Kiste?',
    table(
      ['Raum', 'Tresor', 'Verstärkte Kiste', 'Kiste', 'Tresor im Lager'],
      ROOMS.map((r) => {
        const o = crateOdds(r - 1, 0, false);
        return [r, pct(o.vault, 1), pct(o.crate2), pct(1 - o.vault - o.crate2), pct(crateOdds(r - 1, 0, true).vault, 1)];
      }),
      [0, 1, 2, 3, 4],
    ),
    '## Beute von Gegnern',
    table(
      ['Gegner', 'Reparatur', 'Boost', 'Munition'],
      [
        ['normal', pct(FOE_LOOT.normal.repair), pct(FOE_LOOT.normal.boost), pct(FOE_LOOT.normal.ammo)],
        ['Elite', pct(FOE_LOOT.elite.repair), pct(FOE_LOOT.elite.boost), pct(FOE_LOOT.elite.ammo)],
      ],
      [1, 2, 3],
    ),
    `Elite geben Credits ${x(SCALE.eliteCr)}. Was Bosse fallen lassen, steht bei den [Bossen](gegner.md#bosse).`,
    '## Fundstücke',
    'Ein Boost ist zufällig Overdrive, Turbo oder Nanoschild.',
    table(
      ['Fundstück', 'Wirkung'],
      (Object.keys(PICK_NAME) as PickKind[]).map((k) => [`**${PICK_NAME[k]}**`, PICK_INFO[k]]),
    ),
  ];
  return page('beute', 'Beute', 'Kisten, was in ihnen steckt und was Gegner fallen lassen.', body);
}

// ---------- Welten ----------
const PLAN_INFO: Record<keyof typeof PLANS, string> = {
  halle: 'offen, mit Plateaus, Senken und Schächten',
  saeulen: 'Raster aus Säulen, Deckung zum Umrunden',
  zwei: 'zwei Hallen, getrennt durch eine Mauer mit 2 bis 3 Durchgängen',
  schlucht: 'ein Graben quer durch die Halle, 1 bis 2 Brücken',
  schacht: 'ein grosser Schacht in der Mitte, gekämpft wird rundherum',
  lang: 'schmal und tief, die Schleuse weit oben',
  breit: 'breit und flach, Gegner auf ganzer Breite',
  winkel: 'eine obere Ecke ist zu, der Weg führt ums Eck',
};
function worlds(): string {
  const body = [
    table(
      ['Welt', 'Orte', 'Relikt', 'Wirkung', 'Freischalten'],
      THEMES.map((t) => {
        const f = featFor('world', t.id);
        return [`**${t.world}**`, t.places.join(', '), t.relic ? t.relic.name : '–', t.relic ? t.relic.info : 'Boss-Arenen', f ? `Erfolg [${f.name}](erfolge.md): ${f.info}` : '–'];
      },
      ),
    ),
    `Jeder Abschnitt aus 5 Räumen spielt in einer Welt. Jeder Einsatz mischt die Reihenfolge der Welten neu, der Tageslauf hat für alle dieselbe. Der Boss am Ende lässt das Relikt dieser Welt fallen. Relikte sind dauerhaft und steigen bis Stufe ${RELIC_MAX}.`,
    '## Grundrisse',
    'Jeder normale Raum bekommt einen Grundriss. Raum 1 ist immer eine offene Halle. Der Start liegt unten, mal in der Mitte, mal links, mal rechts. Die Schleuse liegt in der oberen Wand.',
    table(
      ['Grundriss', 'Grösse (Zellen)', 'Häufigkeit', 'Form'],
      (Object.keys(PLANS) as (keyof typeof PLANS)[]).map((k) => {
        const P = PLANS[k],
          sum = Object.values(PLANS).reduce((a, q) => a + q.p, 0);
        return [`**${P.name}**`, `${P.w[0]}–${P.w[1]} × ${P.h[0]}–${P.h[1]}`, pct(P.p / sum), PLAN_INFO[k]];
      }),
      [2],
    ),
  ];
  return page('welten', 'Welten', 'Die Welten wechseln alle 5 Räume. Jede hat eigene Farben, eigenes Licht und ein eigenes Relikt.', body);
}

// ---------- Läufe: was jeden Einsatz anders macht ----------
function runs(): string {
  const mastRows: (string | number)[][] = [];
  for (let l = 2; l <= MASTERY.max; l++) {
    const r = mastReward(l);
    const what = [r.paint ? 'Meisterlack' : '', r.title ? 'Titel „(Mech)-Meister“' : '', r.perk ? MAST_PERK[r.perk].info : '', r.cr ? cr(r.cr) : '', r.frags ? plural(r.frags, 'Fragment', 'Fragmente') : ''].filter(Boolean).join(', ');
    mastRows.push([l, n(MASTERY.need(l)), what]);
  }
  const body = [
    '## Sterne',
    `Jede Waffe sammelt im Lauf Sterne, bis ${STAR.max}. Abschüsse mit ihr bringen sie hoch (${STAR.kills.join(', ')} Abschüsse), ein Waffenkern gibt sofort einen. Je Stern +${pct(STAR.dmg)} Schaden und +${pct(STAR.rate)} Feuertempo. Sterne gelten nur in diesem Lauf.`,
    '## Waffenfunde',
    `Gegner und Kisten lassen manchmal eine Waffe für diesen Lauf fallen. ${PICK_INFO.gun}.`,
    '## Verschmelzungen',
    `Hat eine Waffe ${STAR.max} Sterne und ihre Zutat mindestens ${STAR.need}, verschmilzt sie beim Räumen des Raums zu einer neuen Waffe. Sie gilt nur in diesem Lauf, braucht keine Munition und wächst mit der Stufe der ersten Waffe. Jede entdeckte Verschmelzung zählt zur Sammlung.`,
    table(
      ['', 'Verschmelzung', 'Aus', 'Zutat', 'Wirkung', 'Schaden', 'Nachladen', 'Reichweite'],
      EVOS.map((e) => [wIcon(e.a, 16), `**${e.name}**`, wLink(e.a), wLink(e.b), e.info, n(e.dmg * PLAYER.dmg, 1), sek(e.cd), fields(e.range)]),
      [5, 6, 7],
    ),
    '## Härtegrade',
    `Vor dem Lauf wählbar, sobald der passende Erfolg erreicht ist. Jeder Härte-Punkt gibt +${pct(HEAT_K.loot)} Credits und EXP. Höchstens ${HEAT_MAX} Punkte. Im Tageslauf gelten sie nicht.`,
    table(
      ['Härtegrad', 'Wirkung je Stufe', 'Stufen', 'Punkte je Stufe', 'Freischalten'],
      HEAT_IDS.map((id) => {
        const f = featFor('heat', id);
        return [`**${HEAT[id].name}**`, HEAT[id].info, HEAT[id].max, HEAT[id].pts, f ? `Erfolg [${f.name}](erfolge.md)` : 'von Anfang an'];
      }),
      [2, 3],
    ),
    '## Chips',
    `Ein Chip ist eine Regel für den ganzen Lauf: ein Vorteil mit einem Haken. Du baust Chips mit [Bauplänen](README.md#währungen) und setzt einen davon vor dem Lauf im Einsatz-Reiter ein. Wechseln kostet nichts. Im Tageslauf gelten sie nicht.`,
    table(['Chip', 'Vorteil', 'Haken', 'Baupläne'], CHIP_IDS.map((id) => [`**${CHIPS[id].name}**`, CHIPS[id].up, CHIPS[id].down, CHIPS[id].bp]), [3]),
    '## Ereignisse',
    `Ab Raum ${EVENT.from + 1} hat jeder normale Raum mit ${pct(EVENT.chance)} Chance ein Ereignis. Kurz in den Ring stellen (${sek(EVENT.hold)}) löst es aus, es gibt keine Pause.`,
    table(['Ereignis', 'Wirkung', 'Anteil'], EVENT_IDS.map((k) => [`**${EVENTS[k].name}**`, EVENTS[k].info, pct(EVENTS[k].w / EVENT_IDS.reduce((a, q) => a + EVENTS[q].w, 0))]), [2]),
    '### Segen des Kraftschreins',
    table(['Segen', 'Wirkung'], BLESS_IDS.map((b) => [`**${BLESS[b].name}**`, BLESS[b].info])),
    '### Waren der Händler-Drohne',
    `Preise steigen je Raum um ${pct(EVENT.trader.rise)}.`,
    table(['Ware', 'Grundpreis'], WARE_IDS.map((w) => [`**${WARES[w].name}**`, cr(WARES[w].price)]), [1]),
    '## Mech-Meisterschaft',
    `Jeder Mech sammelt eigene Meister-Erfahrung, Stufe 1 bis ${MASTERY.max}: ${MASTERY.kill} je Abschuss, ${MASTERY.elite} je Elite, ${MASTERY.room} je geräumtem Raum, ${MASTERY.boss} je Boss. Gutgeschrieben wird nach jedem geräumten Raum und am Ende des Laufs.`,
    table(['Stufe', 'Erfahrung gesamt', 'Belohnung'], mastRows, [0, 1]),
  ];
  return page('laeufe', 'Läufe', 'Was jeden Einsatz anders macht: Sterne und Verschmelzungen im Lauf, Härtegrade und Chips davor, Ereignisse unterwegs und die Meisterschaft je Mech.', body);
}

// ---------- Erfolge und Lackierungen ----------
function feats(): string {
  const reward = (r: Reward): string =>
    [
      r.mech ? `**Mech ${MECHS[r.mech].name} baubar**` : '',
      r.world ? `**Welt ${THEMES.find((t) => t.id === r.world)?.world ?? r.world}**` : '',
      r.mod ? `**Modul ${MODS[r.mod as keyof typeof MODS]?.name ?? r.mod}**` : '',
      r.paint ? `Lackierung ${PAINTS.find((p) => p.id === r.paint)?.name ?? r.paint}` : '',
      r.title ? `Titel „${r.title}“` : '',
      r.cr ? cr(r.cr) : '',
      r.frags ? `${r.frags} Fragmente` : '',
    ]
      .filter(Boolean)
      .join(', ');
  const from = (f: (typeof PAINTS)[number]['from']): string =>
    'free' in f ? 'von Anfang an' : 'feat' in f ? `Erfolg ${FEATS.find((q) => q.id === f.feat)?.name ?? f.feat}` : 'mastery' in f ? `Meisterschaft 5 mit ${MECHS[f.mastery].name}` : `${PRODUCTS.find((p) => p.id === f.product)?.name ?? f.product} (später, reine Optik)`;
  const body = [
    `${FEATS.length} Erfolge über viele Einsätze. Nichts läuft ab, nichts kostet Geld. Ein Erfolg, der etwas freischaltet (Mech, Welt, Modul), wirkt schon, sobald er erreicht ist. Credits, Fragmente, Lackierung und Titel gibt es beim Abholen im Hangar.`,
    '## Sammlung',
    'Das grosse Ziel: 100 %. Die Sammlung ist der Durchschnitt aus sieben Bereichen: Erfolge, Mechs, Waffen, Augmente, Lackierungen, Verschmelzungen und Relikt-Stufen. Das Unikat zählt nicht mit.',
  ];
  for (const g of Object.keys(GROUPS) as FeatGroup[]) {
    body.push(`## ${GROUPS[g]}`);
    body.push(table(['Erfolg', 'Ziel', 'Belohnung'], FEATS.filter((q) => q.group === g).map((q) => [`**${q.name}**`, q.info, reward(q.reward)])));
  }
  body.push('## Lackierungen', 'Reine Optik, kein Vorteil. Eine Lackierung gilt für alle Mechs.', table(['', 'Lackierung', 'Woher'], PAINTS.map((p) => [`<img src="img/lack-${p.id}.svg" width="60" height="20" alt="">`, `**${p.name}**`, from(p.from)])));
  return page('erfolge', 'Erfolge', 'Ziele mit Freischaltungen, die Sammlung und alle Lackierungen.', body);
}

// ---------- Kampfregeln ----------
function combat(): string {
  const body = [
    '## Schaden',
    `Schaden je Treffer = Grundschaden der Waffe × ${n(PLAYER.dmg, 1)} × Stufen-Faktor × Skill Waffenkern × Modul Kampfkern × Kill-Kombo, dazu Overdrive und Verwandlung.`,
    table(
      ['Faktor', 'Wert'],
      [
        ['Spieler-Faktor', x(PLAYER.dmg)],
        ['Waffenstufe', `+${pct(lvlMul(2) - 1)} je Stufe über 1 (Stufe ${MAX_LVL}: ${x(lvlMul(MAX_LVL))})`],
        [`Skill ${SKILLS.power.name}`, SKILLS.power.info],
        [`Modul ${MODS.dmg.name}`, `${MODS.dmg.info} je Stufe`],
        ['Overdrive', `${x(OVER.dmg)} für ${sek(OVER.t)}`],
        ['Verwandlung', x(ULT.dmg)],
      ],
    ),
    '## Feuertempo',
    `Jede Waffe hat eine Nachladezeit. Das Grundtempo aller Waffen ist ${x(FIRE_PACE)}. Die Verwandlung feuert ${x(ULT.rate)} so schnell, Overdrive ${x(OVER.rate)}. Turbo kürzt die Nachladezeit, das Modul ${MODS.rate.name} ebenso (${MODS.rate.info} je Stufe). Mit dem ${UPGRADES.arm.name} feuern zwei Waffen, beide ${pct(TWIN.slow)} langsamer.`,
    '## Reichweite',
    `Reichweite = Grundreichweite × (${n(rangeK(1), 2)} + 0,25 × (Stufe − 1) / 9). Auf Stufe 1 also ${pct(rangeK(1))}, auf Stufe ${MAX_LVL} ${pct(rangeK(MAX_LVL))}. Ein Bodenfeld ist ${C} Einheiten breit.`,
    '## Leben',
    `Leben = Grundleben des Mechs × ${n(PLAYER.hp, 1)} (Spieler-Faktor) + 10 je Stufe des Relikts Presskolben, dann × Mech-Stufe (+${pct(MECH_LVL.hp)} je Stufe), × Skill ${SKILLS.armor.name} (${SKILLS.armor.info}), × Modul ${MODS.hp.name} (${MODS.hp.info}).`,
    '## Schild',
    `Das Schild hält je nach Mech einige Sekunden und blockt jeden Treffer. Ab dem Einschalten ist es nach Schilddauer plus ${sek(SHIELD.cd)} wieder bereit, je Punkt im Skill ${SKILLS.shield.name} ${sek(SHIELD.skill)} früher, mindestens nach Schilddauer plus ${sek(SHIELD.min)}. Das Modul ${MODS.shield.name} kürzt die Wartezeit weiter (${MODS.shield.info} je Stufe).`,
    '## Verwandlung',
    `Slot 10: eine kurze Überladung mit eigenem Modell. Feuertempo ${x(ULT.rate)}, Schaden ${x(ULT.dmg)}, erlittener Schaden ${x(ULT.taken)}, Tempo ${x(ULT.speed)}. Dazu feuert die zuvor gewählte Waffe mit, und jede Verwandlung hat eine eigene Dauerattacke (siehe [Mechs](mechs.md)).`,
    '## Overdrive',
    `Fundstück aus der Beute: ${sek(OVER.t)} lang Schaden ${x(OVER.dmg)} und Feuertempo ${x(OVER.rate)}.`,
    '## Kill-Kombo',
    `Abschüsse kurz hintereinander (höchstens ${sek(KILL_WINDOW)} Abstand) zählen als Kombo. Je ${KILL_STEP} Abschüsse +${pct(KILL_DMG)} Schaden, höchstens +${pct(KILL_DMG * KILL_MAX)}.`,
  ];
  return page('kampf', 'Kampfregeln', 'Wie Schaden, Feuertempo, Reichweite, Leben und die Überladungen zusammenspielen.', body);
}

// ---------- Bilder als SVG ----------
function svgFiles(): Record<string, string> {
  const out: Record<string, string> = {};
  // Icons in der Farbe der Grundseltenheit
  for (const id of W_IDS) out[`img/w-${id}.svg`] = icon(id).replace('<svg class="ic "', '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"').replaceAll('currentColor', RARE[rareOf(id)]!.c) + '\n';
  RARE.forEach((r, k) => {
    const w = rBadgeW(k);
    out[`img/rar-${k}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="16" viewBox="0 0 ${w} 16"><rect x="0.5" y="0.5" width="${w - 1}" height="15" fill="#0b0f16" stroke="${r.c}"/><text x="${w / 2}" y="11.5" fill="${r.c}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="10" font-weight="700" letter-spacing="0.5" text-anchor="middle">${r.name.toUpperCase()}</text></svg>\n`;
  });
  for (const p of PAINTS)
    out[`img/lack-${p.id}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="20" viewBox="0 0 60 20"><rect width="30" height="20" fill="${p.a}"/><rect x="30" width="20" height="20" fill="${p.b}"/><rect x="50" width="10" height="20" fill="${p.glow}"/></svg>\n`;
  return out;
}

/** Alle Dateien des Wikis, Pfad relativ zu wiki/ */
export function wiki(): Record<string, string> {
  return {
    'README.md': start(),
    'mechs.md': mechs(),
    'waffen.md': weapons(),
    'werkstatt.md': workshop(),
    'module.md': modules(),
    'pilot.md': pilot(),
    'gegner.md': foes(),
    'beute.md': loot(),
    'welten.md': worlds(),
    'laeufe.md': runs(),
    'erfolge.md': feats(),
    'kampf.md': combat(),
    ...svgFiles(),
  };
}
