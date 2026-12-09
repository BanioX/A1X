// Wiki aus den Spieldaten: jede Seite als Markdown, dazu die Waffen-Icons und Lack-Muster als SVG.
// Reine Funktion ohne Dateizugriff. Schreiben übernimmt scripts/wiki.mjs (npm run wiki).
// Zwei Sprachen: Deutsch ist der Quelltext, jeder Text läuft über tx(). Englisch schlägt erst in scripts/wiki-en.ts nach
// (Wiki-Texte), dann in src/lang/en.ts (Spieldaten). Die Datenobjekte bleiben unverändert.
import { AUG_COST, BASE_IDS, BP, CAL, EVOS, FAMS, MAIN_IDS, EXT_LVL, STAR, FIRE_PACE, KILL_DMG, KILL_MAX, KILL_STEP, KILL_WINDOW, MAX_LVL, MECHS, MECH_LVL, OVER, PILOT, PLAYER, RARE, SHIELD, SKILLS, SYS, ULT, UNIQ_RARE, UNIQ_UNLOCK, UNLOCK, WEAPONS, famOf, formRare, lvlCap, lvlMul, rangeK, rareOf, tierOf, upgradePrice, calVal, type CalId, type MechDef, type MechId, type Ref, type Unlock, type WeaponId } from '../src/arsenal';
import { AFFIXES, AI_INFO, CORE, DEBUFF, DIRECTOR, ELITE, FOE_DMG, FOE_HP, FOES, PACK, SCALE, SHOT_INFO, SMART, crMul, dmgMul, eliteChance, hpMul, xpMul, type FoeKind } from '../src/foes';
import { ANOM, ANOMALY, BOSSES, BOSS_TIP, FIELDS, MINIS, MINI_TIP, type Field } from '../src/gen';
import { SWARM, at, firstOf, swarmOf } from '../src/swarm';
import { BOSS_SP, COMPS, COMP_COST, COMP_IDS, COMP_MAX, COMP_SLOT2, compCd } from '../src/companions';
import { icon } from '../src/icons';
import { CHIPS, CHIP_IDS } from '../src/chips';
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
import { RELIC_MAX, THEMES, theme } from '../src/themes';
import { BODIES, DISCOVER, ELEMS, HOME, KIND_NAME, discoverCr, discoverFrags, type Body } from '../src/cosmos';
import { EN_COSMOS, EN_ELEMS, EN_KIND } from '../src/lang/en-cosmos';
import { OC_MAX, UPGRADES, UP_IDS, ocDmg, ocElite, ocHp, ocLoot, upPrice } from '../src/workshop';
import { EN } from '../src/lang/en';
import { EN_DATA } from '../src/lang/en-data';
import { WIKI_EN } from './wiki-en';

// ---------- Sprache ----------
export type WikiLang = 'de' | 'en';
/** Sprache des laufenden wiki()-Aufrufs */
let LANG: WikiLang = 'de';
/** englische Texte, die beim letzten englischen Lauf gefehlt haben (Schlüssel = deutscher Text) */
const MISSING = new Set<string>();

/** Text in der Wiki-Sprache, {name} wird aus vars ersetzt. Fehlt das Englische, bleibt der deutsche Text und der Schlüssel wird gemerkt. */
const tx = (de: string, vars?: Record<string, string | number>): string => {
  let s = de;
  if (LANG === 'en' && de) {
    const e = WIKI_EN[de] ?? EN[de] ?? EN_DATA[de];
    if (e === undefined) MISSING.add(de);
    else s = e;
  }
  return vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => val(vars[k])) : s;
};
/** Platzhalter-Wert: Kommazahlen im Format der Sprache (0,7 / 0.7), ganze Zahlen und Texte unverändert */
const val = (v: string | number | undefined): string => (typeof v === 'number' && !Number.isInteger(v) ? trim(n(v, 3)) : String(v ?? ''));
/**
 * Derselbe deutsche Text mit anderem Englisch je Stelle: Schlüssel „Ort|Text“ (z. B. 'Mech|Stufe' → „Tier“, sonst „Level“).
 * Deutsch zeigt nur den Text nach dem Strich. Fehlt der Schlüssel in scripts/wiki-en.ts, wird er gemerkt und das Englisch von „Text“ genommen.
 */
const txc = (key: string, vars?: Record<string, string | number>): string => {
  const cut = key.indexOf('|');
  if (cut < 0) return tx(key, vars);
  if (LANG === 'en' && WIKI_EN[key] !== undefined) return tx(key, vars);
  if (LANG === 'en') MISSING.add(key);
  return tx(key.slice(cut + 1), vars);
};
/** Tabellenkopf: jede Spalte übersetzt, auch mit „Ort|Text“ */
const H = (...head: string[]): string[] => head.map((h) => txc(h));
/** erster Buchstabe gross (Zelle, die mit einem klein geschriebenen Listenteil beginnt), auch hinter ** */
const cap = (s: string): string => s.replace(/^(\**)(\p{Ll})/u, (_, a: string, b: string) => a + b.toUpperCase());

// ---------- Format ----------
const NB = '\u00a0';
/** Deutsch: Leerzeichen als Tausender-Trenner und Komma. Englisch: Komma als Tausender-Trenner und Punkt */
const n = (v: number, d = 0): string => {
  const [i, f] = v.toFixed(d).split('.');
  const ii = i!.replace(/\B(?=(\d{3})+(?!\d))/g, LANG === 'de' ? NB : ',');
  return f ? `${ii}${LANG === 'de' ? ',' : '.'}${f}` : ii;
};
/** unter 10 mit einer Nachkommastelle, sonst ganz */
const r1 = (v: number): string => (Math.abs(v) < 10 && Math.round(v * 10) % 10 !== 0 ? n(v, 1) : n(v));
/** ohne Nullen am Ende: 1,50 wird 1,5, 2,0 wird 2 */
const trim = (s: string): string => (LANG === 'de' ? s.replace(/,(\d*?)0+$/, (_, k: string) => (k ? `,${k}` : '')) : s.replace(/\.(\d*?)0+$/, (_, k: string) => (k ? `.${k}` : '')));
/** Prozent: Deutsch mit Leerzeichen („15 %“), Englisch ohne („15%“) */
const pct = (v: number, d = 0): string => `${trim(n(v * 100, d))}${LANG === 'de' ? NB : ''}%`;
const x = (v: number): string => `×${trim(n(v, 2))}`;
const cr = (v: number): string => `${n(v)}${NB}Cr`;
const sek = (v: number): string => `${trim(n(v, 2))}${NB}s`;
const perS = (v: number): string => n(v, 1);
/** Einzahl oder Mehrzahl, beide Texte mit {n} */
const plural = (k: number, one: string, many: string): string => tx(k === 1 ? one : many, { n: k });

const table = (head: string[], rows: (string | number)[][], right: number[] = []): string =>
  [
    `| ${head.join(' | ')} |`,
    `|${head.map((_, i) => (right.includes(i) ? '---:' : '---')).join('|')}|`,
    ...rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, '\\|')).join(' | ')} |`),
  ].join('\n');

/** Anker wie GitHub (github-slugger): klein, nur Buchstaben, Zeichen-Marks, Ziffern, _, Leerzeichen und -; Leerzeichen zu Bindestrich. Geschütztes Leerzeichen fällt weg. */
const slug = (s: string): string =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{Nd}\p{Nl}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');

// ---------- Seiten, Links, Navigation ----------
/** Seiten: ID (= deutscher Dateiname), Titel, Inhalt */
const PAGES: [string, string, string][] = [
  ['karte', 'Sternenkarte', 'das Ziel des Spiels: alle Reiseziele mit echten Daten, Etappen, Abstecher'],
  ['mechs', 'Schiffe', 'alle Schiffe, Werte, Schiffsstufen, Verwandlung'],
  ['waffen', 'Waffen', 'Bordgeschütze, Systeme, Durchbrüche, Formen, Freischaltung, Ranglisten'],
  ['werkstatt', 'Werkstatt', 'dauerhafte Upgrades und Übertaktung'],
  ['module', 'Module', 'Lauf-Module nach Seltenheit'],
  ['pilot', 'Pilot', 'Pilot-Stufen, Skills, Begleiter, Freischalt-Reihenfolge'],
  ['gegner', 'Gegner', 'Gegner, Elite, Bosse, Wächter, Rivalen-Duelle, Sektor-Lagen, Härte mit der Tiefe'],
  ['beute', 'Beute', 'Asteroiden, Beutetabellen, Fundstücke'],
  ['welten', 'Welten', 'Farbwelten der Reiseziele, Relikte, Felder'],
  ['laeufe', 'Läufe', 'Sterne, Durchbrüche, Härtegrade, Chips, Ereignisse, Schiffs-Meisterschaft'],
  ['erfolge', 'Erfolge', 'Erfolge, Freischaltungen, Sammlung und Lackierungen'],
  ['kampf', 'Kampfregeln', 'Formeln für Schaden, Feuertempo, Reichweite, Leben'],
];
/** englische Dateinamen je Seiten-ID ('' = Startseite) */
const EN_FILE: Record<string, string> = { '': 'README', karte: 'starmap', mechs: 'mechs', waffen: 'weapons', werkstatt: 'workshop', module: 'modules', pilot: 'pilot', gegner: 'enemies', beute: 'loot', welten: 'worlds', laeufe: 'runs', erfolge: 'feats', kampf: 'combat' };
const file = (id: string, l: WikiLang = LANG): string => `${l === 'de' ? id || 'README' : EN_FILE[id]}.md`;
/** Ziel eines Links: Seite und Anker aus der (übersetzten) Überschrift */
const to = (id: string, head?: string): string => `${file(id)}${head ? `#${slug(head)}` : ''}`;
const link = (id: string, head: string, text = head): string => `[${text}](${to(id, head)})`;
/** Anker auf derselben Seite */
const here = (head: string): string => `#${slug(head)}`;

const nav = (id: string): string =>
  [
    `[${tx('Start')}](${file('')})`,
    ...PAGES.map(([f, t]) => (f === id ? `**${tx(t)}**` : `[${tx(t)}](${file(f)})`)),
    LANG === 'de' ? `[English](en/${file(id, 'en')})` : `[Deutsch](../${file(id, 'de')})`,
  ].join(' · ');
const head = (): string => `<!-- ${tx('Erzeugt von scripts/wiki.ts aus den Spieldaten. Nicht von Hand ändern, sondern: npm run wiki')} -->`;
const page = (id: string, title: string, intro: string, body: string[]): string => [head(), `# ${title}`, nav(id), intro, ...body].join('\n\n') + '\n';

/** Bilder liegen nur in wiki/img/, die englischen Seiten eine Ebene tiefer */
const img = (f: string): string => `${LANG === 'de' ? '' : '../'}img/${f}`;
const wIcon = (id: WeaponId, s = 20): string => `<img src="${img(`w-${id}.svg`)}" width="${s}" height="${s}" alt="">`;
/** Schild der Seltenheit: der Name steht im Bild, darum je Sprache eine eigene Datei */
const rarFile = (k: number): string => `rar-${k}${LANG === 'de' ? '' : '-en'}.svg`;
/** Seltenheit als farbiges Schild (Bild, weil GitHub keine Textfarben kennt) */
const rBadge = (k: number): string => `<img src="${img(rarFile(k))}" height="16" alt="${tx(RARE[k]!.name)}">`;
const rBadgeW = (k: number): number => Math.round(tx(RARE[k]!.name).length * 6.6 + 12);

// ---------- Waffen: Einordnung, Werte, Freischaltung ----------
const W_IDS: WeaponId[] = BASE_IDS;
const M_IDS = Object.keys(MECHS) as MechId[];
const ownerOf = (id: WeaponId): MechDef | undefined => M_IDS.map((m) => MECHS[m]).find((m) => m.uniq.includes(id));
/** Gruppe und Reihenfolge für Tabellen: erst die Bordgeschütze, dann die Systeme je Schiff */
const placeOf = (id: WeaponId): { group: string; order: number } => {
  const i = (MAIN_IDS as WeaponId[]).indexOf(id);
  if (i >= 0) return { group: tx('Bordgeschütz'), order: i };
  const m = ownerOf(id)!;
  const pos = m.uniq.indexOf(id);
  return { group: tx('{mech}, System {n}', { mech: tx(m.name), n: pos + 1 }), order: 100 + M_IDS.indexOf(m.id) * 10 + pos };
};
/** Werte, wie sie im Einsatz gelten: Systeme mit ihrem Faktor */
const sysK = (id: WeaponId): { cd: number; dmg: number } => (ownerOf(id) ? SYS : { cd: 1, dmg: 1 });
const dmgAt = (id: WeaponId, L: number): number => WEAPONS[id].dmg * PLAYER.dmg * lvlMul(L) * sysK(id).dmg;
const rate = (id: WeaponId): number => FIRE_PACE / (WEAPONS[id].cd * sysK(id).cd);
/** Das erste System kommt mit dem Schiff */
const priceOf = (id: WeaponId): number => (ownerOf(id)?.uniq[0] === id ? 0 : WEAPONS[id].price);
const rangeAt = (id: WeaponId, L: number): number => WEAPONS[id].range * rangeK(L);
const fields = (u: number): string => tx('{n} Felder', { n: r1(u / C) });
const refName = (ref: Ref, m?: MechDef): string => (typeof ref === 'number' ? (m ? tx(WEAPONS[m.uniq[ref]].name) : tx('System {n}', { n: 1 + ref })) : tx(WEAPONS[ref].name));
const needParts = (u: Unlock, m?: MechDef): string[] => {
  const out = u.need.map(([ref, l]) => tx('{weapon} Stufe {lvl}', { weapon: refName(ref, m), lvl: l }));
  if (u.pilot > 1) out.push(tx('Pilot {n}', { n: u.pilot }));
  if (u.bosses) out.push(plural(u.bosses, '{n} Boss-Sieg', '{n} Boss-Siege'));
  return out;
};
const unlockOf = (id: WeaponId): string => {
  const w = WEAPONS[id];
  const m = ownerOf(id);
  if (m && m.uniq[0] === id) return tx('kommt mit {mech}', { mech: tx(m.name) });
  const u = m ? UNIQ_UNLOCK[m.uniq.indexOf(id)] : UNLOCK[id];
  if (!w.price && !u) return tx('von Anfang an');
  const parts = [...(m ? [tx('{mech} besitzen', { mech: tx(m.name) })] : []), ...(u ? needParts(u, m) : []), cr(w.price)];
  return parts.join(', ');
};
const lvlPrices = (id: WeaponId): number[] => Array.from({ length: MAX_LVL - 1 }, (_, i) => upgradePrice(WEAPONS[id], i + 1));
const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
const byPlace = [...W_IDS].sort((a, b) => placeOf(a).order - placeOf(b).order);
const wLink = (id: WeaponId): string => link('waffen', tx(WEAPONS[id].name));
/** Link auf einen Erfolg (Name aus den Daten) */
const featLink = (name: string): string => `[${tx(name)}](${to('erfolge')})`;

// ---------- Startseite ----------
function start(): string {
  const body = [
    `![${tx('Spielszene')}](${img('spiel.png')})`,
    tx('Space Explorer X ist ein Weltraum-Shooter ohne Ende. Du fliegst Sektor um Sektor zu echten Zielen im All, sammelst Credits und Fragmente und rüstest im Hangar auf. Dieses Wiki zeigt, wie alles funktioniert, mit den echten Werten aus dem Spiel.'),
    ...(LANG === 'de' ? [tx('Dieses Wiki gibt es auch auf Englisch: [Space Explorer X Wiki in English]({url})', { url: `en/${file('', 'en')}` })] : []),
    `## ${tx('Nach Bereich')}`,
    table(
      H('Bereich', 'Inhalt'),
      PAGES.map(([f, t, info]) => [`[${tx(t)}](${file(f)})`, tx(info)]),
    ),
    `## ${tx('So läuft ein Einsatz')}`,
    [
      tx('Im Hangar wählst du dein Schiff. Das erste bekommst du geschenkt. Jedes Schiff bringt sein Bordgeschütz und sein erstes System mit.'),
      tx('Jeder Sektor schickt eine feste Zahl Sonden, die [Quote]({url}). Ist sie zerstört, reisst das Wurmloch zum nächsten Sektor auf.', { url: to('gegner', tx('Schwarm')) }),
      tx('Nach jedem gesäuberten Sektor bekommst du sofort ein [Modul]({url}), nur für diesen Einsatz.', { url: to('module') }),
      tx('Jeder 5. Sektor ist ein [Boss]({boss}). Ein Boss-Sieg hebt die höchste Waffenstufe um 2 und lässt ein [Relikt]({relic}) fallen.', { boss: to('gegner', tx('Bosse')), relic: to('welten') }),
      tx('Wird dein Schiff zerstört, geht es zurück in den Hangar. Credits, Fragmente und EXP bleiben, die Module sind weg.'),
      tx('Im Hangar rüstest du Waffen, Schiffe und die [Werkstatt]({url}) auf und startest den nächsten Einsatz.', { url: to('werkstatt') }),
    ]
      .map((s, i) => `${i + 1}. ${s}`)
      .join('\n'),
    `## ${tx('Währungen')}`,
    table(
      H('Währung', 'Woher', 'Wofür'),
      [
        [tx('Credits'), tx('Gegner, Asteroiden, Bosse, Erfolge'), tx('Waffen, Waffenstufen, Schiffe, Schiffsstufen, Werkstatt')],
        [tx('Fragmente'), tx('Elite-Gegner, Asteroiden, Geoden, Erfolge'), tx('Augmente: {n} Fragmente je Augment auf Stufe {lvl}', { n: AUG_COST, lvl: MAX_LVL })],
        [
          tx('EXP und Skillpunkte'),
          tx('jeder Abschuss gibt EXP, Asteroiden manchmal einen Skillpunkt, Bosse und Wächter beim ersten Sieg'),
          tx('Pilot-Stufen, [Pilot-Skills]({skills}), [Begleiter]({comps}), danach ohne Ende die [Kalibrierung]({cal})', { skills: to('pilot', tx('Skills')), comps: to('pilot', tx('Begleiter')), cal: to('pilot', tx('Kalibrierung')) }),
        ],
        [
          tx('Baupläne'),
          tx('nur Siege: {boss} je Boss beim ersten Mal, {duel} je [Duell]({url}) (beim ersten Mal {first}), {core} für den Leitkern', { boss: BP.boss, duel: BP.duel, url: to('gegner', tx('Rivalen-Duelle')), first: BP.duel + BP.first, core: BP.core }),
          tx('[Schiffe]({mechs}) und [Chips]({chips})', { mechs: to('mechs'), chips: to('laeufe', tx('Chips')) }),
        ],
      ],
    ),
    tx('Nichts davon kann man mit echtem Geld kaufen. Käufe sind nur für Optik und neue Inhalte vorgesehen (`docs/MONETARISIERUNG.md`).'),
    `## ${tx('Wie dieses Wiki entsteht')}`,
    tx('Die Seiten erzeugt `scripts/wiki.ts` direkt aus den Daten in `src/`. Nach einer Änderung an Waffen, Schiffen, Upgrades oder Gegnern: `npm run wiki`. Die CI prüft, dass das Wiki zum Code passt. Die Bilder der Schiffe und die Spielszene macht `npm run wiki:img` (braucht `npm run build` und `npx vite preview --port 4173`).'),
  ];
  return [head(), '# Space Explorer X Wiki', nav(''), ...body].join('\n\n') + '\n';
}

// ---------- Schiffe ----------
function mechs(): string {
  const list = M_IDS.map((m) => MECHS[m]);
  const hpAt = (m: MechDef, L: number): number => m.hp * PLAYER.hp * (1 + MECH_LVL.hp * (L - 1));
  const spAt = (m: MechDef, L: number): number => m.speed * (1 + MECH_LVL.speed * (L - 1));
  const traits = (m: MechDef): string[] => {
    const t: string[] = [];
    if (m.acidProof) t.push(tx('Säure und Brand am Boden schaden nicht'));
    if (m.armor) t.push(tx('nimmt {p} weniger Schaden', { p: pct(1 - m.armor) }));
    return t;
  };
  /** Preis in Bauplänen, dazu der Erfolg, der das Schiff baubar macht */
  const price = (m: MechDef): string => {
    const f = featFor('mech', m.id);
    return f ? tx('{n} Baupläne, nach dem Erfolg {feat}', { n: m.bp, feat: featLink(f.name) }) : tx('{n} Baupläne', { n: m.bp });
  };
  const body: string[] = [
    `## ${tx('Vergleich')}`,
    table(
      H('', 'Schiff', 'Bewegung', 'Leben (Stufe 1 → 10)', 'Tempo (1 → 10)', 'Schild', 'Ausweichen', 'Preis', 'Bordgeschütz', 'Systeme'),
      list.map((m) => [
        `<img src="${img(`mech-${m.id}-1.png`)}" width="56" alt="">`,
        link('mechs', tx(m.name)),
        tx(m.move),
        `${r1(hpAt(m, 1))} → ${r1(hpAt(m, MECH_LVL.max))}`,
        `${r1(spAt(m, 1))} → ${r1(spAt(m, MECH_LVL.max))}`,
        sek(m.shield),
        tx('alle {s}', { s: sek(m.dashCD) }),
        price(m),
        wLink(m.main),
        m.uniq.map((w) => wLink(w)).join(', '),
      ]),
      [3, 4, 5, 7],
    ),
    tx('Das erste Schiff bekommst du geschenkt, jedes weitere kostet den Preis. Leben ist schon mit dem Spieler-Faktor {k} gerechnet (siehe [Kampfregeln]({url})).', { k: x(PLAYER.hp), url: to('kampf') }),
    `## ${tx('Schiffsstufen')}`,
    tx('Jedes Schiff hat eigene Stufen 1 bis {max}. Jede Stufe gibt {hp} Leben und {speed} Tempo. Ab Stufe 4 trägt das Schiff erste Panzerteile, ab Stufe 8 die volle Panzerung.', { max: MECH_LVL.max, hp: pct(MECH_LVL.hp), speed: pct(MECH_LVL.speed, 1) }),
    table(
      H('Mech|Stufe', 'Leben', 'Tempo', 'Preis dieser Stufe', 'Summe', 'Aussehen'),
      Array.from({ length: MECH_LVL.max }, (_, i) => {
        const L = i + 1;
        const total = sum(Array.from({ length: L - 1 }, (_, k) => MECH_LVL.price(k + 1)));
        return [L, `+${pct(MECH_LVL.hp * (L - 1))}`, `+${pct(MECH_LVL.speed * (L - 1), 1)}`, L === 1 ? '–' : cr(MECH_LVL.price(L - 1)), L === 1 ? '–' : cr(total), tx(['schlank', 'erste Panzerteile', 'volle Panzerung'][tierOf(L)]!)];
      }),
      [0, 1, 2, 3, 4],
    ),
  ];
  for (const m of list) {
    const name = tx(m.name);
    const info = tx(m.info);
    const tr = traits(m);
    const f = featFor('mech', m.id);
    body.push(`## ${name}`);
    body.push(table([txc('Mech|Stufe {n}', { n: 1 }), txc('Mech|Stufe {n}', { n: 4 }), txc('Mech|Stufe {n}', { n: 8 }), tx('Verwandlung: {name}', { name: tx(m.ult.name) })], [[1, 4, 8, 'u'].map((t) => `<img src="${img(`mech-${m.id}-${t}.png`)}" width="150" alt="">`)]));
    body.push(`${info[0]!.toUpperCase()}${info.slice(1).replace(/\.$/, '')}.${tr.length ? ` ${tx('Besonderheiten: {list}.', { list: tr.join(', ') })}` : ''}`);
    body.push(
      table(
        [tx('Wert'), ''],
        [
          [tx('Leben'), tx('{a} auf Stufe 1, {b} auf Stufe {max}', { a: r1(hpAt(m, 1)), b: r1(hpAt(m, MECH_LVL.max)), max: MECH_LVL.max })],
          [tx('Tempo'), tx('{a} auf Stufe 1, {b} auf Stufe {max}', { a: r1(spAt(m, 1)), b: r1(spAt(m, MECH_LVL.max)), max: MECH_LVL.max })],
          [tx('Wenden'), m.turn === Infinity ? tx('sofort') : `${r1(m.turn)} rad/s`],
          [tx('Haftung'), m.grip >= 1 ? tx('voll') : tx('{p} (gleitet)', { p: pct(m.grip) })],
          [tx('Schild'), sek(m.shield)],
          [tx('Ausweichen'), tx('{t} lang, alle {cd}', { t: sek(m.dash), cd: sek(m.dashCD) })],
          [tx('Preis'), tx('{n} Baupläne', { n: m.bp })],
          ...(f ? [[tx('Freischalten'), tx('Erfolg {feat}: {info}', { feat: featLink(f.name), info: tx(f.info) })]] : []),
        ],
      ),
    );
    body.push(`**${tx('Bordgeschütz ab Werft')}:** ${wIcon(m.main, 16)} ${wLink(m.main)}`);
    body.push(`**${tx('Systeme')}:** ${m.uniq.map((w) => `${wIcon(w, 16)} ${wLink(w)}`).join(' · ')}`);
    const ult = { name: tx(m.ult.name), info: tx(m.ult.info), dur: sek(m.ult.dur), cd: sek(m.ult.cd) };
    body.push(tx('**Verwandlung {name}:** {info}. Dauer {dur}, danach {cd} Abklingzeit, Dauerattacke alle {tick}. Bordgeschütz und Systeme feuern dabei schneller, siehe [Kampfregeln]({url}).', { ...ult, tick: sek(m.ult.tick), url: to('kampf', tx('Verwandlung')) }));
  }
  return page('mechs', tx('Schiffe'), tx('Jedes Schiff fliegt anders, bringt sein eigenes Bordgeschütz mit, hat 3 eigene Systeme, die von selbst feuern, und eine eigene Verwandlung. Das Bordgeschütz tauschst du im Hangar je Schiff gegen ein anderes, das du freigeschaltet hast.'), body);
}

// ---------- Waffen ----------
function weapons(): string {
  const F_IDS = Object.keys(FAMS) as (keyof typeof FAMS)[];
  const fam = (id: WeaponId): string => tx(FAMS[famOf(id)].name);
  const evoBy = (id: WeaponId) => EVOS.find((e) => e.a === id);
  /** Schaden, Schüsse/s, Grundwert/s, Reichweite */
  const vals = (id: WeaponId): string[] => [`${r1(dmgAt(id, 1))} → ${r1(dmgAt(id, MAX_LVL))}`, perS(rate(id)), r1(dmgAt(id, MAX_LVL) * rate(id)), `${n(rangeAt(id, 1))} → ${n(rangeAt(id, MAX_LVL))}`];
  const body: string[] = [
    `## ${tx('So funktionieren Waffen')}`,
    [
      tx('**Ein Bordgeschütz.** Auf dem Feuerknopf liegt eine Waffe, sie zielt selbst. Du wählst sie im Hangar aus {n} Waffen für alle Schiffe.', { n: MAIN_IDS.length }),
      tx('**Drei Systeme.** Die drei eigenen Waffen deines Schiffs feuern von selbst, sobald eine Sonde in Reichweite ist. Ihre Nachladezeit ist {cd} so lang, ihr Schaden {dmg}. Das erste System gehört zum Schiff, siehe [Schiffe]({url}).', { cd: x(SYS.cd), dmg: x(SYS.dmg), url: to('mechs') }),
      tx('**Stufen 1 bis {max}.** Jede Stufe gibt +{dmg} Schaden. Die Reichweite wächst von {from} auf {to}.', { max: MAX_LVL, dmg: pct(lvlMul(2) - 1), from: pct(rangeK(1)), to: pct(rangeK(MAX_LVL)) }),
      tx('**Drei Formen.** Basis bis Stufe {base}, Erweitert ab Stufe {ext}, auf Stufe {max} eines von 2 Augmenten ({cost} Fragmente, ein gekauftes Augment kannst du jederzeit wieder einsetzen).', { base: EXT_LVL - 1, ext: EXT_LVL, max: MAX_LVL, cost: AUG_COST }),
      tx('**Seltenheit.** Jede Waffe hat eine Grundseltenheit, die erweiterte Form hebt sie um eine Stufe, ein Augment um zwei (siehe [unten]({url})).', { url: here(tx('Seltenheit')) }),
      tx('**Stufen-Grenze.** Ohne Boss-Sieg geht es bis Stufe {cap}, jeder Boss-Sieg hebt die Grenze um 2 (siehe [Pilot]({url})).', { cap: lvlCap(0), url: to('pilot', tx('Stufen-Grenze')) }),
      tx('**Vier Familien.** Jede Waffe gehört zu Licht, Plasma, Masse oder Feld (siehe [unten]({url})).', { url: here(tx('Familien')) }),
      tx('**Keine Munition.** Keine Waffe braucht Munition, und im Lauf wechselst du keine Waffen.'),
    ]
      .map((s) => `- ${s}`)
      .join('\n'),
    tx('Alle Schadenswerte sind mit dem Spieler-Faktor {k} gerechnet, ohne Skills und Module. „Grundwert/s“ ist Schaden je Treffer mal Schüsse je Sekunde. Fächer, Salven, Flächen, Brand und Gift kommen noch dazu, die Formen beschreiben sie.', { k: x(PLAYER.dmg) }),
    tx('Systeme stehen mit ihren Werten als System in den Tabellen: Nachladezeit {cd}, Schaden {dmg}.', { cd: x(SYS.cd), dmg: x(SYS.dmg) }),
    `## ${tx('Familien')}`,
    tx('An der Farbe der Schüsse erkennst du die Familie einer Waffe.'),
    table(
      H('Familie', 'Farbe', 'Stärke', 'Bordgeschütze', 'Systeme'),
      F_IDS.map((f) => [`**${tx(FAMS[f].name)}**`, `\`${FAMS[f].c}\``, tx(FAMS[f].info), MAIN_IDS.filter((id) => famOf(id) === f).map(wLink).join(', ') || '–', W_IDS.filter((id) => ownerOf(id) && famOf(id) === f).length]),
      [4],
    ),
    `## ${tx('Seltenheit')}`,
    tx('Die Farbe zeigt, wie weit eine Waffe ist: im Hangar am Rahmen der Karte. Die Grundseltenheit hängt an der Freischalt-Stufe, bei Systemen am Platz (1: {r7}, 2: {r8}, 3: {r9}). Standard, Selten und Episch haben dieselben Farben wie bei den [Modulen]({url}).', {
      r7: tx(RARE[UNIQ_RARE[0]!]!.name),
      r8: tx(RARE[UNIQ_RARE[1]!]!.name),
      r9: tx(RARE[UNIQ_RARE[2]!]!.name),
      url: to('module'),
    }),
    table(
      H('', 'Seltenheit', 'Farbe', 'Grundseltenheit von', 'so viele Waffen erweitert', 'so viele mit Augment'),
      RARE.map((r, k) => [
        rBadge(k),
        `**${tx(r.name)}**`,
        `\`${r.c}\``,
        byPlace.filter((id) => rareOf(id) === k).map((id) => wLink(id)).join(', ') || '–',
        byPlace.filter((id) => k > 0 && formRare(id, 1) === k).length || '–',
        byPlace.filter((id) => k > 0 && formRare(id, 2) === k).length || '–',
      ]),
      [4, 5],
    ),
    `## ${tx('Bordgeschütze')}`,
    tx('Eins davon liegt auf dem Feuerknopf. Du wählst es im Hangar, ein Waffenfund im Lauf ersetzt es bis zum Ende des Laufs.'),
    table(
      H('', 'Waffe', 'Familie', 'Seltenheit', 'Schaden je Treffer (1 → 10)', 'Schüsse/s', 'Grundwert/s (10)', 'Reichweite (1 → 10)', 'Durchbruch', 'Preis'),
      MAIN_IDS.map((id) => [wIcon(id), wLink(id), fam(id), rBadge(rareOf(id)), ...vals(id), evoBy(id) ? tx(evoBy(id)!.name) : '–', priceOf(id) ? cr(priceOf(id)) : tx('frei')]),
      [4, 5, 6, 7, 9],
    ),
    `## ${tx('Systeme')}`,
    tx('Jedes Schiff hat drei eigene Systeme. Sie feuern von selbst auf die nächste Sonde in Reichweite. System 1 kommt mit dem Schiff, System 2 und 3 schaltest du frei (siehe [Pilot]({url})).', { url: to('pilot') }),
    table(
      [tx('Schiff'), ...[1, 2, 3].map((k) => tx('System {n}', { n: k }))],
      M_IDS.map((m) => [link('mechs', tx(MECHS[m].name)), ...MECHS[m].uniq.map((w) => `${wIcon(w, 16)} ${wLink(w)}`)]),
    ),
    `## ${tx('Durchbrüche')}`,
    tx('{n} Durchbrüche: einer für jedes Bordgeschütz und einer für das erste System jedes Schiffs. Wie sie entstehen, steht bei den [Läufen]({url}).', { n: EVOS.length, url: to('laeufe', tx('Durchbrüche')) }),
    table(
      H('', 'Durchbruch', 'Aus', 'Familie', 'Wirkung', 'Schaden', 'Nachladen', 'Reichweite'),
      EVOS.map((e) => [wIcon(e.a, 16), `**${tx(e.name)}**`, wLink(e.a), fam(e.a), tx(e.info), n(e.dmg * PLAYER.dmg * sysK(e.a).dmg, 1), sek(e.cd * sysK(e.a).cd), fields(e.range)]),
      [5, 6, 7],
    ),
    `## ${tx('Alle Waffen')}`,
    table(
      H('', 'Waffe', 'Familie', 'Seltenheit', 'Gruppe', 'Schaden je Treffer (1 → 10)', 'Schüsse/s', 'Grundwert/s (10)', 'Reichweite (1 → 10)', 'Preis'),
      byPlace.map((id) => [wIcon(id), wLink(id), fam(id), rBadge(rareOf(id)), placeOf(id).group, ...vals(id), priceOf(id) ? cr(priceOf(id)) : tx('frei')]),
      [5, 6, 7, 8, 9],
    ),
    `## ${tx('Ranglisten')}`,
    tx('Dieselben Waffen, anders sortiert. Werte auf Stufe 10.'),
  ];
  const rank = (title: string, col: string, val: (id: WeaponId) => number, fmt: (v: number) => string, asc = false): string[] => {
    const s = [...W_IDS].sort((a, b) => (asc ? val(a) - val(b) : val(b) - val(a)) || placeOf(a).order - placeOf(b).order);
    return [`### ${title}`, table(['#', '', tx('Waffe'), tx('Gruppe'), col], s.map((id, i) => [i + 1, wIcon(id, 16), wLink(id), placeOf(id).group, fmt(val(id))]), [0, 4])];
  };
  body.push(...rank(tx('Nach Schaden je Treffer'), tx('Schaden je Treffer'), (id) => dmgAt(id, MAX_LVL), r1));
  body.push(...rank(tx('Nach Grundwert pro Sekunde'), tx('Grundwert pro Sekunde'), (id) => dmgAt(id, MAX_LVL) * rate(id), r1));
  body.push(...rank(tx('Nach Reichweite'), tx('Reichweite'), (id) => rangeAt(id, MAX_LVL), (v) => `${n(v)} (${fields(v)})`));
  body.push(...rank(tx('Nach Preis'), tx('Preis'), priceOf, (v) => (v ? cr(v) : tx('frei')), true));
  body.push(`## ${tx('Im Detail')}`);
  for (const id of byPlace) {
    const w = WEAPONS[id];
    const e = evoBy(id);
    const prices = lvlPrices(id);
    body.push(`### ${tx(w.name)}`);
    body.push(`${wIcon(id, 40)} **${placeOf(id).group}** · ${fam(id)} · ${rBadge(rareOf(id))}`);
    body.push(
      table(
        [tx('Wert'), tx('Stufe {n}', { n: 1 }), tx('Stufe {n}', { n: EXT_LVL }), tx('Stufe {n}', { n: MAX_LVL })],
        [
          [tx('Schaden je Treffer'), r1(dmgAt(id, 1)), r1(dmgAt(id, EXT_LVL)), r1(dmgAt(id, MAX_LVL))],
          [tx('Reichweite'), `${n(rangeAt(id, 1))} (${fields(rangeAt(id, 1))})`, n(rangeAt(id, EXT_LVL)), `${n(rangeAt(id, MAX_LVL))} (${fields(rangeAt(id, MAX_LVL))})`],
          [tx('Schüsse je Sekunde'), perS(rate(id)), '', ''],
          [tx('Grundwert/s'), r1(dmgAt(id, 1) * rate(id)), r1(dmgAt(id, EXT_LVL) * rate(id)), r1(dmgAt(id, MAX_LVL) * rate(id))],
        ],
        [1, 2, 3],
      ),
    );
    body.push(
      [
        `- **${tx('Basis')}** ${rBadge(formRare(id, 0))} ${tx(w.info)}`,
        `- **${tx('Erweitert')}** ${tx('(ab Stufe {n})', { n: EXT_LVL })} ${rBadge(formRare(id, 1))} ${tx(w.ext)}`,
        ...w.aug.map((a, k) => `- **${tx('Augment {n}, {name}', { n: k + 1, name: tx(a.name) })}** ${rBadge(formRare(id, 2))} ${tx(a.info)}`),
        ...(e ? [`- **${tx('Durchbruch')}:** ${tx(e.name)}, ${tx(e.info)}`] : []),
        `- **${tx('Freischalten')}:** ${unlockOf(id)}`,
        `- **${tx('Stufen 2 bis {max}', { max: MAX_LVL })}:** ${tx('{list} Credits, zusammen {sum}', { list: prices.map((v) => n(v)).join(' · '), sum: cr(sum(prices)) })}`,
      ].join('\n'),
    );
  }
  return page('waffen', tx('Waffen'), tx('{n} Waffen: {m} Bordgeschütze für alle Schiffe und je 3 Systeme pro Schiff. Dazu {e} Durchbrüche im Lauf.', { n: W_IDS.length, m: MAIN_IDS.length, e: EVOS.length }), body);
}

// ---------- Werkstatt ----------
function workshop(): string {
  const body = [
    `## ${tx('Upgrades')}`,
    table(
      H('Upgrade', 'Wirkung', 'Stufen', 'Preis je Stufe', 'Zusammen', 'Bedingung'),
      UP_IDS.map((id) => {
        const u = UPGRADES[id];
        const ps = Array.from({ length: u.max }, (_, l) => upPrice(id, l));
        return [`**${tx(u.name)}**`, tx(u.info), u.max, ps.map((v) => n(v)).join(' · '), cr(sum(ps)), u.bosses ? plural(u.bosses, 'ab {n} Boss-Sieg', 'ab {n} Boss-Siegen') : '–'];
      }),
      [2, 4],
    ),
    tx('Alle Werkstatt-Upgrades zusammen kosten {price}.', { price: cr(sum(UP_IDS.flatMap((id) => Array.from({ length: UPGRADES[id].max }, (_, l) => upPrice(id, l))))) }),
    `## ${tx('Übertaktung')}`,
    tx('Freiwillig schwerer, dafür mehr Beute. Stufe 0 bis {max}. Die nächste Stufe schaltet ein Boss-Sieg auf der aktuellen frei.', { max: OC_MAX }),
    table(
      H('Stufe', 'Gegner-Leben', 'Gegner-Schaden', 'Beute', 'Elite-Chance'),
      Array.from({ length: OC_MAX + 1 }, (_, oc) => [oc, x(ocHp(oc)), x(ocDmg(oc)), x(ocLoot(oc)), `+${pct(ocElite(oc))}`]),
      [0, 1, 2, 3, 4],
    ),
  ];
  return page('werkstatt', tx('Werkstatt'), tx('Dauerhafte Verbesserungen für alle Schiffe, bezahlt mit Credits. Jede Stufe kostet mehr als die vorige. Nichts davon wird je für echtes Geld verkauft.'), body);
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
  const luck = tx(UPGRADES.luck.name);
  const body = [
    `## ${tx('Seltenheit')}`,
    tx('Nach Bossen und aus Geoden kommen öfter seltene Module. Das {luck} hebt die Chance auf Seltene und Epische um {p} je Stufe. Die Werte gelten, solange noch kein Modul voll ist.', { luck: `[${luck}](${to('werkstatt')})`, p: pct(MOD_W.luck) }),
    table(
      [tx('Seltenheit'), tx('nach einem Sektor'), tx('mit {name} {n}', { name: luck, n: LUCK }), tx('nach einem Boss')],
      RARITY.map((name, r) => [tx(name), pct(share(false, 0)[r]!), pct(share(false, LUCK)[r]!), pct(share(true, 0)[r]!)]),
      [1, 2, 3],
    ),
  ];
  RARITY.forEach((name, r) => {
    body.push(`## ${tx(name)}`);
    body.push(rBadge(RARE.findIndex((q) => q.name === name)));
    body.push(
      table(
        H('Modul', 'Wirkung je Stufe', 'Höchststufe', 'Hinweis'),
        MOD_IDS.map((id) => MODS[id])
          .filter((m) => m.rare === r)
          .map((m) => {
            const f = featFor('mod', m.id);
            return [`**${tx(m.name)}**`, tx(m.info), m.max, [m.boss ? tx('nur nach Bossen und aus Geoden') : '', f ? tx('erst nach dem Erfolg {feat}', { feat: featLink(f.name) }) : ''].filter(Boolean).join(', ')];
          }),
        [2],
      ),
    );
  });
  return page('module', tx('Module'), tx('Nach jedem gesäuberten Sektor bekommst du sofort ein zufälliges Modul, ohne Pause und ohne Wahl. Module gelten nur für diesen Einsatz. Dasselbe Modul kann mehrmals kommen und steigt dann eine Stufe.'), body);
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
    // System 1 kommt mit dem Schiff
    if (!k) return;
    const prices = [...new Set(M_IDS.map((m) => WEAPONS[MECHS[m].uniq[k]].price))];
    rows.push({ pilot: u.pilot, bosses: u.bosses, what: tx('System {n} (je Schiff)', { n: 1 + k }), need: u.need.map(([r, l]) => `${refName(r)} ${l}`).join(', '), price: prices.map(cr).join(' / ') });
  });
  rows.sort((a, b) => a.pilot - b.pilot || a.bosses - b.bosses);
  const body = [
    `## ${tx('Pilot-Stufen')}`,
    tx('Jeder Abschuss gibt EXP. Die erste Stufe braucht {first} EXP, jede weitere {p} mehr. Jede Stufe gibt 1 Skillpunkt, Asteroiden geben manchmal einen dazu.', { first: PILOT.first, p: pct(PILOT.mul - 1) }),
    table(H('Stufe', 'EXP für diese Stufe', 'EXP gesamt'), levels.map(([l, a, b]) => [l, n(a), n(b)]), [0, 1, 2]),
    `## ${tx('Skills')}`,
    tx('Skillpunkte verteilst du im Hangar unter „Pilot“. Sie gelten für alle Schiffe.'),
    table(H('Skill', 'Wirkung', 'Höchststufe'), (Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((id) => [`**${tx(SKILLS[id].name)}**`, tx(SKILLS[id].info), SKILLS[id].max]), [2]),
    `## ${tx('Kalibrierung')}`,
    tx('Sobald alle Pilot-Skills voll sind, nimmt die Kalibrierung jeden weiteren Skillpunkt, ohne Obergrenze. Jeder Punkt bringt etwas weniger als der vorige: Wert nach n Punkten = Grenze × (1 − (1 − k)^n). Die Grenze wird nie ganz erreicht.'),
    table(
      H('Kalibrierung', 'wirkt auf', '1. Punkt', 'nach 10', 'nach 50', 'nach 100', 'Grenze'),
      (Object.keys(CAL) as CalId[]).map((id) => {
        const c = CAL[id],
          sg = id === 'cd' ? '−' : '+';
        return [`**${tx(c.name)}**`, tx(c.what), ...[1, 10, 50, 100].map((k) => sg + pct(calVal(id, k), 1)), sg + pct(c.cap)];
      }),
      [2, 3, 4, 5, 6],
    ),
    `## ${tx('Begleiter')}`,
    tx('Kleine Helfer-Bots fliegen neben deinem Schiff. Jeder hat eine Daueraktion und eine Fähigkeit. Kauf und Stufen kosten Skillpunkte aus demselben Topf wie die Skills: Kauf {buy}, dann {more} für Stufe 2 bis {max}. Jede Stufe senkt die Abklingzeit um 5 %. Platz 1 löst du mit dem Begleiter-Knopf aus (Taste F oder C, Gamepad X). Platz 2 gibt es ab Pilot {pilot} für {sp} Skillpunkte, er löst von selbst aus. Jeder Boss und jeder Wächter gibt beim ersten Sieg je Sektor-Nummer {boss} Skillpunkt.', {
      buy: COMP_COST[0]!,
      more: COMP_COST.slice(1).join(', '),
      max: COMP_MAX,
      pilot: COMP_SLOT2.pilot,
      sp: COMP_SLOT2.sp,
      boss: BOSS_SP,
    }),
    table(
      H('Begleiter', 'Dauernd (Stufe 1 / 5)', 'Fähigkeit (Stufe 1 / 5)', 'Abklingzeit', 'Auf Platz 2'),
      COMP_IDS.map((id) => {
        const c = COMPS[id];
        return [`**${tx(c.name)}**`, `${tx(c.passive(1))} / ${tx(c.passive(COMP_MAX))}`, `**${tx(c.act)}**: ${tx(c.active(1))} / ${tx(c.active(COMP_MAX))}`, `${Math.round(compCd(id, 1))} / ${Math.round(compCd(id, COMP_MAX))} s`, tx(c.auto)];
      }),
    ),
    `## ${tx('Stufen-Grenze')}`,
    tx('Wie weit du Waffen aufrüsten kannst, hängt von den Boss-Siegen ab.'),
    table(H('Boss-Siege', 'höchste Waffenstufe'), [0, 1, 2, 3].map((b) => [b === 3 ? tx('3 oder mehr') : b, lvlCap(b)]), [1]),
    `## ${tx('Freischalt-Reihenfolge')}`,
    tx('Ein Bordgeschütz kaufst du, sobald Pilot-Stufe und Boss-Siege reichen. Es kommt auch ohne Kauf mit dem Schiff, das es ab Werft trägt. Die Systeme 2 und 3 eines Schiffs brauchen dazu ihren Vorgänger auf Mindeststufe.'),
    table(H('Pilot', 'Boss-Siege', 'Freischaltung', 'braucht', 'Preis'), rows.map((r) => [r.pilot, r.bosses, r.what, r.need, r.price]), [0, 1, 4]),
  ];
  return page('pilot', tx('Pilot'), tx('Der Pilot steigt mit jedem Einsatz auf. Seine Stufe schaltet Waffen frei und gibt Skillpunkte.'), body);
}

// ---------- Gegner ----------
function foes(): string {
  const normal = (Object.keys(FOES) as FoeKind[]).filter((k) => !FOES[k].loot && FOES[k].ai !== 'boss');
  const ROOMS = [1, 5, 10, 15, 20, 30, 50];
  const name = (k: FoeKind): string => tx(FOES[k].name);
  const extra = (k: FoeKind): string => {
    const f = FOES[k];
    return [
      f.shot ? tx('Plasma {info}', { info: tx(SHOT_INFO[f.shot]) }) : '',
      f.shield ? tx('Energieschild vorne, Geschosse prallen ab') : '',
      f.brood ? tx('zerfällt beim Tod in {n} {name}e', { n: f.brood, name: name('mite') }) : '',
      f.ward ? tx('gibt Verbündeten eine Barriere ({p} ihres Lebens, Bosse ein Zehntel)', { p: pct(f.ward) }) : '',
      f.float ? tx('schwebt') : '',
      k === 'pylon' ? tx('wächst nur beim {name} und schirmt es ab', { name: name('quartz') }) : '',
    ]
      .filter(Boolean)
      .join(', ');
  };
  const body = [
    `## ${tx('Gegner')}`,
    tx('Werte im ersten Sektor, als Sonde im Schwarm: Leben {hp}, Schaden {dmg}, Credits {cr} und EXP {xp} gegenüber den Grundwerten sind schon eingerechnet.', { hp: x(FOE_HP * at(SWARM.hp, 0)), dmg: x(FOE_DMG * at(SWARM.dmg, 0)), cr: x(at(SWARM.worth.cr, 0)), xp: x(at(SWARM.worth.xp, 0)) }),
    table(
      H('Spalte|Gegner', 'Verhalten', 'Leben', 'Schaden', 'Tempo', 'Credits', 'EXP', 'Besonderes'),
      normal.map((k) => {
        const f = FOES[k];
        return [`**${name(k)}**`, tx(AI_INFO[f.ai]), r1(f.hp * FOE_HP * at(SWARM.hp, 0)), f.dmg ? r1(f.dmg * FOE_DMG * at(SWARM.dmg, 0)) : '–', f.speed || '–', r1(f.cr * at(SWARM.worth.cr, 0)), r1(f.xp * at(SWARM.worth.xp, 0)), extra(k)];
      }),
      [2, 3, 4, 5, 6],
    ),
    `## ${tx('Schwarm')}`,
    tx('Jeder Sektor hat eine Quote: So viele Sonden schickt der Schwarm. Ein Teil ist beim Einflug schon da, der Rest springt in Wellen herein. Ein Aufblitzen zeigt {warn} s vorher, wo eine Welle auftaucht. Zugleich lebt nur eine begrenzte Zahl. Ist die Quote zerstört, reisst das Wurmloch auf. Wie viele Sonden noch fehlen, steht oben links unter dem Namen des Sektors.', { warn: trim(n(SWARM.warn, 2)) }),
    table(
      H('Sektor', 'Quote', 'Zugleich', 'Beim Einflug', 'Welle', 'Pause'),
      ROOMS.map((r) => {
        const s = swarmOf(r - 1, 'none');
        return [r, s.quota, s.cap, firstOf(r - 1, 'none'), Math.round(s.wave), sek(s.gap)];
      }),
      [0, 1, 2, 3, 4, 5],
    ),
    [
      tx('Leben weniger als {p} der erlaubten Zahl, kommt die nächste Welle sofort.', { p: pct(SWARM.refill) }),
      tx('Eine Welle ist zu {p} Kleinzeug, der Rest kommt aus dem Vorrat der Tiefe. Fernkämpfer stellen höchstens {far} der Lebenden.', { p: pct(SWARM.mix), far: pct(SWARM.far.share) }),
      tx('Dauert ein Sektor länger als {t} s, schickt der Schwarm nur noch Kleinzeug.', { t: SWARM.tire }),
      tx('Verliert dich eine Sonde länger als {t} s, springt sie hinterher.', { t: SWARM.leash.lost }),
      tx('Im Sektor eines Wächters zählt nur der Wächter. Dazu kommt Geleit: beim Wächter der Etappe {bn} Sonden alle {bg} s, höchstens {bl} zugleich; beim Wächter in Sektor 3, 13, 23, … {mn} Sonden alle {mg} s, höchstens {ml} zugleich.', { bn: SWARM.escort.boss.n, bg: SWARM.escort.boss.gap, bl: SWARM.escort.boss.live, mn: SWARM.escort.mini.n, mg: SWARM.escort.mini.gap, ml: SWARM.escort.mini.live }),
      tx('Eine Sonde im Schwarm zählt für Verwandlung, Kill-Kombo und die Chance auf Reparatur {tick} eines Abschusses, für Sterne {star}. Elite und Wächter zählen voll.', { tick: pct(SWARM.tick), star: pct(SWARM.star) }),
      tx('Im Lauf wächst der Schwarm: je geräumtem Sektor {p} mehr Leben, höchstens {max}.', { p: pct(SWARM.grow.hp), max: pct(SWARM.grow.max) }),
    ]
      .map((s) => `- ${s}`)
      .join('\n'),
    `## ${tx('Härte mit der Tiefe')}`,
    tx('Je tiefer der Sektor, desto zäher die Sonden. Die Werte gelten für Sonden im Schwarm, gegenüber den Grundwerten in `src/foes.ts`.'),
    table(
      H('Sektor', 'Leben', 'Schaden', 'Credits', 'EXP', 'Elite-Chance je Sonde'),
      ROOMS.map((r) => [r, x(hpMul(r - 1) * FOE_HP * at(SWARM.hp, r - 1)), x(dmgMul(r - 1) * FOE_DMG * at(SWARM.dmg, r - 1)), x(crMul(r - 1) * at(SWARM.worth.cr, r - 1)), x(xpMul(r - 1) * at(SWARM.worth.xp, r - 1)), pct(eliteChance(r - 1, 0, false) * SWARM.elite.k, 1)]),
      [0, 1, 2, 3, 4, 5],
    ),
    `## ${tx('Elite')}`,
    tx('Jeder Gegner kann Elite sein. Die Chance beginnt bei {base}, steigt je Sektor um {step} bis {cap}, die [Übertaktung]({url}) kommt dazu. Im Elite-Trupp ist sie {room}, höchstens {max}. Elite geben Credits {cr} und EXP {xp}, öfter Beute und mit {frag} ein Fragment (im Elite-Trupp {fragAnom}). Spätestens nach {pity} Elite ohne Fragment kommt sicher eins.', {
      base: pct(ELITE.base),
      step: pct(ELITE.step, 1),
      cap: pct(ELITE.cap),
      url: to('werkstatt', tx('Übertaktung')),
      room: x(ELITE.room),
      max: pct(ELITE.max),
      cr: x(SCALE.eliteCr),
      xp: x(SCALE.eliteXp),
      frag: pct(FOE_LOOT.eliteFrag),
      fragAnom: pct(FOE_LOOT.eliteFragAnom),
      pity: FOE_LOOT.fragPity,
    }),
    tx('Im Schwarm gilt je Sonde {k} dieser Chance, und höchstens {live} Elite leben zugleich. Ihr Leben rechnet ohne die Schwarm-Härte: Eine Elite hält so viel aus wie früher.', { k: pct(SWARM.elite.k), live: SWARM.elite.live }),
    table(
      H('Eigenschaft', 'Wirkung'),
      Object.values(AFFIXES).map((a) => [`**${tx(a.name)}**`, tx(a.info)]),
    ),
    `## ${tx('Störungen')}`,
    tx('Jede Störung hat eine Vorwarnung. Wer rechtzeitig ausweicht oder den Schild an hat, bleibt verschont. Wer den Gegner beim Ausholen betäubt oder zerstört, bricht den Angriff ab.'),
    table(
      H('Störung', 'Wer', 'Ab Sektor', 'Vorwarnung', 'Wirkung'),
      [
        [
          `**${tx('Betäubung')}**`,
          tx('{name}: jeder {n}. Angriff ein Stampfer', { name: name('heavy'), n: DEBUFF.stomp.every }),
          DEBUFF.stomp.from + 1,
          tx('gelber Ring, {t} s', { t: DEBUFF.stomp.warn }),
          tx('{t} s nicht bewegen, nicht feuern, {p} Schaden. Danach {imm} s keine neue Betäubung.', { t: DEBUFF.stomp.stun, p: pct(DEBUFF.stomp.dmg), imm: DEBUFF.stomp.stun + DEBUFF.stunImm }),
        ],
        [`**${tx('Betäubung')}**`, tx('{name}: der erste Einschlag der Salve', { name: name('titan') }), DEBUFF.bossStun.from + 1, tx('roter Ring'), `${DEBUFF.bossStun.t} s`],
        [`**${tx('Gestört')}**`, name('jammer'), '10', tx('cyan Ring um ihn, {t} s', { t: DEBUFF.jam.warn }), tx('{t} s laden die Waffen mit {p} Tempo nach. Schild und Verwandlung gehen.', { t: DEBUFF.jam.t, p: pct(DEBUFF.jam.rate) })],
        [
          `**${tx('Netz')}**`,
          tx('{name}: spuckt alle {a} bis {b} s', { name: name('spider'), a: DEBUFF.web.cd, b: DEBUFF.web.cd + 2 }),
          DEBUFF.web.from + 1,
          tx('Ring am Boden, {t} s', { t: DEBUFF.web.warn }),
          tx('bremst auf {p}, hält {t} s. Ausweichen reisst durch.', { p: pct(DEBUFF.web.slow), t: DEBUFF.web.life }),
        ],
        [`**${tx('Gift')}**`, tx('{name} und Elite „{affix}“', { name: name('sapper'), affix: tx(AFFIXES.toxic.name) }), tx('{n} (Elite immer)', { n: DEBUFF.gas.from + 1 }), tx('grüne Wolke'), tx('Säure, solange du drin stehst, {t} s lang. Schild schützt.', { t: DEBUFF.gas.life })],
      ],
    ),
    `## ${tx('Klügere Gegner')}`,
    tx('Ab Sektor {dodgeFrom} springen Fernkämpfer zur Seite, wenn du auf sie zielst (Chance {dodge}, mit Druck bis {dodgeMax}). Nahkämpfer kommen von der Seite statt in einer Reihe. Ab Sektor {leadFrom} halten Schützen {lead} vor, mit Druck bis 100 %: Wer geradeaus läuft, wird getroffen.', {
      dodgeFrom: SMART.dodgeFrom + 1,
      dodge: pct(SMART.dodge),
      dodgeMax: pct(SMART.dodge + 0.3),
      leadFrom: SMART.leadFrom + 1,
      lead: pct(SMART.lead),
    }),
    `## ${tx('Spielleiter')}`,
    tx('Der Spielleiter misst, wie viel Leben du in einem Sektor verlierst. Unter {easy} steigt der Druck um {up}, über {hard} (oder Leben unter {low}) sinkt er um {down}. Jeder Sektor über deinem Rekord bringt {record} Druck dazu, höchstens {recMax}. Höchster Druck: {max}. Die Stufe (je {step} eine) steht neben dem Sektornamen.', {
      easy: pct(DIRECTOR.easy),
      up: DIRECTOR.up,
      hard: pct(DIRECTOR.hard),
      low: pct(DIRECTOR.low),
      down: DIRECTOR.down,
      record: DIRECTOR.record,
      recMax: DIRECTOR.recMax,
      max: DIRECTOR.max,
      step: n(0.5, 1),
    }),
    table(
      H('Druck', 'Elite-Chance', 'Angriffe', 'Vorhalten', 'Rudel'),
      [0, 0.5, 1, 1.5].map((p) => [
        val(p),
        `+${pct(DIRECTOR.elite * p)}`,
        tx('{p} so oft', { p: pct(1 + DIRECTOR.cd * p) }),
        pct(Math.min(1, SMART.lead + DIRECTOR.lead * Math.min(1, p))),
        p >= DIRECTOR.packFrom ? tx('nach {calm} s ohne Treffer, {n} Gegner, höchstens {packs} je Sektor', { calm: DIRECTOR.calm, n: Math.round(DIRECTOR.pack[0] + (DIRECTOR.pack[1] - DIRECTOR.pack[0]) * Math.min(1, p / DIRECTOR.max)), packs: DIRECTOR.packs }) : '–',
      ]),
      [0, 1, 2, 3],
    ),
    tx('Ein Rudel besteht aus {list}, etwas schneller als sonst, und kommt durch das Wurmloch (oder vom Start, wenn du am Wurmloch stehst).', { list: [...new Set(PACK)].map(name).join(', ') }),
    `## ${tx('Bosse')}`,
    tx('Jeder 5. Sektor ist ein Boss-Sektor. Die Bosse kommen in fester Reihenfolge, danach geht es von vorn los, mit mehr Leben. Bosse haben {k} des Lebens, das ihnen die Tiefe gäbe. Ein Boss lässt Fragmente ({frags}, je 10 Sektoren Tiefe eins mehr), eine Reparatur und das Relikt der Welt fallen. Danach gibt es ein Modul mit Boss-Chancen und beim ersten Sieg je Sektor {sp} Skillpunkt.', { k: x(SCALE.boss), frags: bossFrags(4), sp: BOSS_SP }),
    table(
      H('Sektor', 'Boss', 'Leben', 'Schaden', 'Credits', 'EXP', 'Fragmente'),
      BOSSES.map((k, j) => {
        const i = 5 * (j + 1) - 1;
        const f = FOES[k];
        return [i + 1, link('gegner', name(k)), n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), r1(f.dmg * dmgMul(i) * FOE_DMG), n(f.cr * crMul(i)), n(f.xp * xpMul(i)), bossFrags(i)];
      }),
      [0, 2, 3, 4, 5, 6],
    ),
  ];
  for (const k of BOSSES) {
    body.push(`### ${name(k)}`);
    body.push(tx(BOSS_TIP[k] ?? ''));
  }
  body.push(`## ${tx('Wächter')}`);
  body.push(
    tx('In Sektor 3, 13, 23, … wartet ein Wächter: ein Zwischenboss mit Lebensbalken, der aufwacht, wenn du nah kommst oder ihn triffst. Dazwischen, in Sektor 8, 18, 28, …, kommt stattdessen ein [Rivale]({url}). Im Sektor sind dafür weniger andere Gegner, und es gibt keine Sektor-Lage. Ein Wächter lässt Fragmente (1, je 10 Sektoren Tiefe eins mehr), eine Reparatur, einen Waffenfund und einen Stern fallen. Danach gibt es ein Modul mit Boss-Chancen und beim ersten Sieg je Sektor {sp} Skillpunkt.', { url: here(tx('Rivalen-Duelle')), sp: BOSS_SP }),
  );
  body.push(
    table(
      H('Sektor', 'Spalte|Wächter', 'Leben', 'Schaden', 'Credits', 'EXP'),
      MINIS.map((k, j) => {
        const i = 10 * j + 2;
        const f = FOES[k];
        return [i + 1, name(k), n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), r1(f.dmg * dmgMul(i) * FOE_DMG), n(f.cr * crMul(i)), n(f.xp * xpMul(i))];
      }),
      [0, 2, 3, 4, 5],
    ),
  );
  for (const k of MINIS) {
    body.push(`### ${name(k)}`);
    body.push(tx(MINI_TIP[k] ?? ''));
  }
  body.push(`## ${tx('Rivalen-Duelle')}`);
  body.push(
    tx(
      'In Sektor 8, 18, 28, … fordert dich ein Rivale heraus: ein anderes Schiff mit vollem Arsenal, 1 gegen 1 in einer offenen Arena. Rivalen sind Schiffe, die du noch nicht hast, sonst eines deiner anderen. Er trägt seine 3 Systeme und ein Bordgeschütz, das mit der Tiefe wechselt, und nutzt wie du Schild, Ausweichen und Verwandlung: Schild, wenn er unter {shieldAt} Leben getroffen wird (alle {shieldCd}), Ausweichschritt gegen Schüsse (alle {dashCd}), Verwandlung bei {ultAt} Leben für {ultT} mit {ultDmg} Schaden. Sein Leben hängt vom Schiff ab: {hpBase} Grundwert plus der Rest nach dem Leben seines Schiffs. Ein Sieg gibt {bp} (beim ersten Mal je Sektor {first}), Fragmente, eine Reparatur, einen Stern und ein Modul mit Boss-Chancen.',
      {
        shieldAt: pct(RIVAL.shieldAt),
        shieldCd: sek(RIVAL.shieldCd),
        dashCd: sek(RIVAL.dashCd),
        ultAt: pct(RIVAL.ultAt),
        ultT: sek(RIVAL.ultT),
        ultDmg: x(RIVAL.ultDmg),
        hpBase: pct(RIVAL.hpBase),
        bp: plural(BP.duel, '{n} Bauplan', '{n} Baupläne'),
        first: BP.duel + BP.first,
      },
    ),
  );
  {
    const f = FOES.rival;
    body.push(
      table(
        H('Sektor', 'Leben (Grundwert)', 'Schaden', 'Credits', 'EXP'),
        [7, 17, 27, 37].map((i) => [i + 1, n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), r1(f.dmg * dmgMul(i) * FOE_DMG), n(f.cr * crMul(i)), n(f.xp * xpMul(i))]),
        [0, 1, 2, 3, 4],
      ),
    );
  }
  {
    const i = CORE.every - 1,
      f = FOES.core;
    body.push(`### ${tx('{name} (End-Boss)', { name: name('core') })}`);
    body.push(
      tx(
        'Jeder {every}. Sektor ist statt des normalen Bosses der {name}. In Sektor {every}: Leben {hp}, Schaden {dmg}, {cr} Credits. {tip} Phase 1 kämpft wie das Schmelzwerk, Phase 2 dazu wie der Belagerer, Phase 3 wie Belagerer, Muttersonde und Leerengreifer, Phase 4 mit allem. Bei jedem Wechsel (75, 50 und 25 % Leben) ein Störimpuls mit Radius {emp} und {adds} oder mehr Drohnen. Nach dem Klauenschlag liegt sein Kern offen. Danach geht der Einsatz endlos weiter.',
        { every: CORE.every, name: name('core'), hp: n(f.hp * hpMul(i) * FOE_HP * SCALE.boss), dmg: r1(f.dmg * dmgMul(i) * FOE_DMG), cr: n(f.cr * crMul(i)), tip: tx(BOSS_TIP.core ?? ''), emp: CORE.emp, adds: CORE.adds },
      ),
    );
  }
  body.push(`## ${tx('Sektor-Lagen')}`);
  body.push(tx('Ab Sektor {from} hat jeder Sektor mit {p} Chance eine Sonderregel. Im Schwarm haben die Gegner {hp} Leben.', { from: ANOM.from + 1, p: pct(ANOM.p), hp: x(SCALE.swarm) }));
  body.push(
    table(
      H('Lage', 'Wirkung'),
      Object.values(ANOMALY)
        .filter((a) => a.name)
        .map((a) => [`**${tx(a.name)}**`, tx(a.info)]),
    ),
  );
  return page('gegner', tx('Gegner'), tx('Alle Gegner, Elite-Eigenschaften, Bosse und Sektor-Lagen.'), body);
}

// ---------- Beute ----------
function loot(): string {
  const DROP: Record<Drop, string> = { none: 'nichts', repair: 'Reparatur', boost: 'Boost', frag: 'Fragment', sp: 'Skillpunkt', core: 'Modul-Kern' };
  const crateRows = CRATES.map((k) => {
    const L = CRATE_LOOT[k];
    const tot = sum(L.table.map(([v]) => v));
    return [`**${tx(FOES[k].name)}**`, r1(FOES[k].hp), tx('{a} bis {b}', { a: L.cr[0], b: L.cr[1] }), L.rolls, L.always.map((d) => tx(DROP[d])).join(', ') || '–', L.table.map(([v, d]) => `${tx(DROP[d])} ${pct(v / tot)}`).join(', ')];
  });
  const ROOMS = [1, 5, 10, 20, 40];
  const body = [
    `## ${tx('Asteroiden')}`,
    tx('Asteroiden treiben in jedem Sektor und zählen nicht zum Räumen. Sie leuchten nach ihrem wichtigsten Inhalt: grün Reparatur, rot Boost, violett Fragmente.'),
    table(H('Asteroid', 'Leben', 'Credits', 'Würfe', 'immer dabei', 'Tabelle je Wurf'), crateRows, [1, 3]),
    tx('Leben im ersten Sektor, je Sektor {p} mehr. Credits wachsen mit der Tiefe wie bei den Gegnern. Das {luck} senkt die Chance auf „nichts“. Ein **{tnt}** explodiert beim Zerstören (Radius {r}) und trifft alle, auch dich.', {
      p: pct(SCALE.crate),
      luck: `[${tx(UPGRADES.luck.name)}](${to('werkstatt')})`,
      tnt: tx(FOES.tnt.name),
      r: String(FOES.tnt.blast),
    }),
    `### ${tx('Welcher Asteroid?')}`,
    table(
      H('Sektor', 'Geode', 'Reicher Asteroid', 'Asteroid', 'Geode im Lager'),
      ROOMS.map((r) => {
        const o = crateOdds(r - 1, 0, false);
        return [r, pct(o.vault, 1), pct(o.crate2), pct(1 - o.vault - o.crate2), pct(crateOdds(r - 1, 0, true).vault, 1)];
      }),
      [0, 1, 2, 3, 4],
    ),
    `## ${tx('Beute von Gegnern')}`,
    table(
      H('Spalte|Gegner', 'Reparatur', 'Boost'),
      [
        [tx('normal'), pct(FOE_LOOT.normal.repair), pct(FOE_LOOT.normal.boost)],
        [tx('Elite'), pct(FOE_LOOT.elite.repair), pct(FOE_LOOT.elite.boost)],
      ],
      [1, 2],
    ),
    tx('Elite geben Credits {k}. Was Bosse fallen lassen, steht bei den [Bossen]({url}).', { k: x(SCALE.eliteCr), url: to('gegner', tx('Bosse')) }),
    `## ${tx('Fundstücke')}`,
    tx('Ein Boost ist zufällig Overdrive, Turbo oder Nanoschild.'),
    table(
      H('Fundstück', 'Wirkung'),
      (Object.keys(PICK_NAME) as PickKind[]).map((k) => [`**${tx(PICK_NAME[k])}**`, tx(PICK_INFO[k])]),
    ),
  ];
  return page('beute', tx('Beute'), tx('Asteroiden, was in ihnen steckt und was Gegner fallen lassen.'), body);
}

// ---------- Welten ----------
const FIELD_INFO: Record<Field, string> = {
  frei: 'nur loses Treibgut, viel Platz zum Fliegen',
  guertel: 'ein Band aus Felsbrocken quer durch den Sektor',
  truemmer: 'Wracks und Felsen um die Mitte',
  kristall: 'zwei Haufen leuchtender Kristalle',
  passage: 'zwei Felsriegel von den Seiten, in der Mitte bleibt eine Lücke',
};
/** Eintrag des Sternenkatalogs in der Wiki-Sprache */
const bx = (b: Body): Body => (LANG === 'en' ? { ...b, ...EN_COSMOS[b.id] } : b);
const kindOf = (b: Body): string => (LANG === 'en' ? EN_KIND[b.kind]! : KIND_NAME[b.kind]);
const elemOf = (e: string): string => (LANG === 'en' ? EN_ELEMS[e]! : ELEMS[e]!);
/** Sternenkarte: die Reise als Tabelle, danach jeder Ort mit Datenblatt, Fakten und Grundsatz */
function starmap(): string {
  const mains = BODIES.filter((b) => b.main);
  const entry = (b0: Body, lvl: string): string[] => {
    const b = bx(b0);
    const out = [`${lvl} ${b.name}`, `*${kindOf(b0)}* · ${b.dist}`, table(H('Wert', 'Angabe'), b.data.map(([k, v]) => [k, v])), b.facts.map((f) => `- ${f}`).join('\n')];
    if (b.law) out.push(`> **${b.law[0]}:** ${b.law[1]}`);
    const foot = [`**${tx(b0.kind === 'sonde' ? 'Gebaut von' : 'Entdeckung')}:** ${b.found}`];
    if (b.visit) foot.push(`**${tx('Besuche')}:** ${b.visit}`);
    if (b0.elems?.length) foot.push(`**${tx('Elemente')}:** ${b0.elems.map((e) => `${e} (${elemOf(e)})`).join(', ')}`);
    if (b.sites?.length) foot.push(`**${tx('Sektoren')}:** ${b.sites.join(', ')}`);
    if (b0 !== HOME) foot.push(`**${tx('Farbwelt')}:** ${tx(theme(b0.theme).world)} · **${tx('Erste Ankunft')}:** ${n(discoverCr(b0))} Credits, ${discoverFrags(b0)} ${tx(discoverFrags(b0) === 1 ? 'Fragment' : 'Fragmente')}`);
    out.push(foot.join('  \n'));
    return out;
  };
  const body = [
    tx('Das Entdecken ist das Ziel des Spiels. Jede Etappe führt zu einem echten Ort: vier Sektoren voller Sonden, im fünften der Wächter, dahinter das Wurmloch. Nach der Ankunft steht der Ort mit Datenblatt, Fakten und einem Grundsatz aus Physik oder Mathematik im Logbuch.'),
    tx('Nach der Ankunft wählst du: weiterreisen (Module, Sterne und Leben bleiben) oder rasten (Hangar, volle Reparatur, die Module enden). Wird das Schiff zerstört, steht es wieder an der letzten Raststätte. Ein Ort ist erreichbar, sobald sein Ausgangsort entdeckt ist.'),
    tx('Die erste Ankunft gibt {cr} Credits und {t} mehr je Etappe, dazu {f} Fragment, auf der Hauptroute {m} mehr.', { cr: DISCOVER.cr, t: DISCOVER.crTier, f: DISCOVER.frag, m: DISCOVER.fragMain }),
    `## ${tx('Die Route')}`,
    table(
      H('Etappe', 'Sektoren', 'Ziel', 'Art', 'Entfernung', 'Abstecher'),
      mains.map((m) => [
        m.tier + 1,
        `${m.tier * 5 + 1}–${m.tier * 5 + 5}`,
        `[${bx(m).name}](${here(bx(m).name)})`,
        kindOf(m),
        bx(m).dist,
        BODIES.filter((b) => !b.main && b.tier === m.tier)
          .map((b) => `[${bx(b).name}](${here(bx(b).name)})`)
          .join(', ') || '–',
      ]),
      [0],
    ),
    tx('Alle Zahlen sind echt. Quellen: NASA Planetary Fact Sheets, NASA Science, JPL Small-Body Database, ESA, NASA Exoplanet Archive, SIMBAD, IAU. Stand der Mond-Zahlen und Missionen: 2025.'),
    `## ${tx('Start')}`,
    ...entry(HOME, '###'),
  ];
  for (const m of mains) {
    body.push(`## ${tx('Etappe {n}', { n: m.tier + 1 })}`, ...entry(m, '###'));
    for (const s of BODIES.filter((b) => !b.main && b.tier === m.tier)) body.push(...entry(s, '###'), tx('Abstecher von {name}.', { name: bx(BODIES.find((b) => b.id === s.from) ?? HOME).name }));
  }
  return page('karte', tx('Sternenkarte'), tx('{n} Reiseziele von der Erde bis ins Zentrum der Milchstrasse.', { n: BODIES.length }), body);
}

function worlds(): string {
  const sum = Object.values(FIELDS).reduce((a, q) => a + q.p, 0);
  const body = [
    table(
      H('Farbwelt', 'Reiseziele', 'Relikt', 'Wirkung'),
      THEMES.filter((t) => t.rel).map((t) => {
        const r = theme(t.rel).relic;
        return [
          `**${tx(t.world)}**`,
          BODIES.filter((b) => b.theme === t.id)
            .map((b) => `[${bx(b).name}](${to('karte', bx(b).name)})`)
            .join(', ') || '–',
          r ? tx(r.name) : '–',
          r ? tx(r.info) : '–',
        ];
      }),
    ),
    tx('Jede Etappe aus 5 Sektoren spielt in der Farbwelt ihres Reiseziels. Der Wächter am Ende lässt das Relikt dieser Farbwelt fallen. Relikte sind dauerhaft und steigen bis Stufe {max}. Manche Relikte fallen in mehreren Farbwelten.', { max: RELIC_MAX }),
    `## ${tx('Felder')}`,
    tx('Jeder normale Sektor ist ein offenes Feld im All. Du startest unten, das Wurmloch liegt oben. Loses Treibgut der Farbwelt kommt immer dazu.'),
    table(
      H('Feld', 'Häufigkeit', 'Aufbau'),
      (Object.keys(FIELDS) as Field[]).map((k) => [`**${tx(FIELDS[k].name)}**`, pct(FIELDS[k].p / sum), tx(FIELD_INFO[k])]),
      [1],
    ),
  ];
  return page('welten', tx('Welten'), tx('Jedes Reiseziel hat seine Farbwelt: eigene Farben, eigenes Licht, eigenes Treibgut und ein Relikt.'), body);
}

// ---------- Läufe: was jeden Einsatz anders macht ----------
function runs(): string {
  const mastRows: (string | number)[][] = [];
  for (let l = 2; l <= MASTERY.max; l++) {
    const r = mastReward(l);
    const what = [r.paint ? tx('Meisterlack') : '', r.title ? tx('Titel „(Schiff)-Meister“') : '', r.perk ? tx(MAST_PERK[r.perk].info) : '', r.cr ? cr(r.cr) : '', r.frags ? plural(r.frags, '{n} Fragment', '{n} Fragmente') : ''].filter(Boolean).join(', ');
    mastRows.push([l, n(MASTERY.need(l)), cap(what)]);
  }
  const body = [
    `## ${tx('Sterne')}`,
    tx('Bordgeschütz und Systeme sammeln im Lauf Sterne, bis {max}. Abschüsse bringen sie hoch ({kills} Abschüsse, einer mit einem System zählt {sys}), ein Waffenkern gibt der Waffe mit den wenigsten Sternen sofort einen. Je Stern +{dmg} Schaden und +{rate} Feuertempo. Sterne gelten nur in diesem Lauf.', { max: STAR.max, kills: STAR.kills.join(', '), sys: trim(n(STAR.sys, 2)), dmg: pct(STAR.dmg), rate: pct(STAR.rate) }),
    `## ${tx('Waffenfunde')}`,
    tx('Gegner und Asteroiden lassen manchmal eine Waffe für diesen Lauf fallen. {info}.', { info: tx(PICK_INFO.gun) }),
    `## ${tx('Durchbrüche')}`,
    tx('Hat das Bordgeschütz oder das erste System {max} Sterne, wird es beim nächsten geräumten Sektor zu seiner Durchbruch-Waffe. Sie gilt nur in diesem Lauf und wächst mit der Stufe der Ausgangswaffe. Jeder entdeckte Durchbruch zählt zur Sammlung.', { max: STAR.max }) + ' ' + tx('Die Liste steht bei den [Waffen]({url}).', { url: to('waffen', tx('Durchbrüche')) }),
    `## ${tx('Härtegrade')}`,
    tx('Vor dem Lauf wählbar, sobald der passende Erfolg erreicht ist. Jeder Härte-Punkt gibt +{p} Credits und EXP. Höchstens {max} Punkte. Im Tageslauf gelten sie nicht.', { p: pct(HEAT_K.loot), max: HEAT_MAX }),
    table(
      H('Härtegrad', 'Wirkung je Stufe', 'Stufen', 'Punkte je Stufe', 'Freischalten'),
      HEAT_IDS.map((id) => {
        const f = featFor('heat', id);
        return [`**${tx(HEAT[id].name)}**`, tx(HEAT[id].info), HEAT[id].max, HEAT[id].pts, f ? tx('Erfolg {feat}', { feat: featLink(f.name) }) : tx('von Anfang an')];
      }),
      [2, 3],
    ),
    `## ${tx('Chips')}`,
    tx('Ein Chip ist eine Regel für den ganzen Lauf: ein Vorteil mit einem Haken. Du baust Chips mit [Bauplänen]({url}) und setzt einen davon vor dem Lauf im Einsatz-Reiter ein. Wechseln kostet nichts. Im Tageslauf gelten sie nicht.', { url: to('', tx('Währungen')) }),
    table(H('Chip', 'Vorteil', 'Haken', 'Baupläne'), CHIP_IDS.map((id) => [`**${tx(CHIPS[id].name)}**`, tx(CHIPS[id].up), tx(CHIPS[id].down), CHIPS[id].bp]), [3]),
    `## ${tx('Ereignisse')}`,
    tx('Ab Sektor {from} hat jeder normale Sektor mit {p} Chance ein Ereignis. Kurz in den Ring stellen ({t}) löst es aus, es gibt keine Pause.', { from: EVENT.from + 1, p: pct(EVENT.chance), t: sek(EVENT.hold) }),
    table(H('Ereignis', 'Wirkung', 'Anteil'), EVENT_IDS.map((k) => [`**${tx(EVENTS[k].name)}**`, tx(EVENTS[k].info), pct(EVENTS[k].w / EVENT_IDS.reduce((a, q) => a + EVENTS[q].w, 0))]), [2]),
    `### ${tx('Segen des Kraftschreins')}`,
    table(H('Segen', 'Wirkung'), BLESS_IDS.map((b) => [`**${tx(BLESS[b].name)}**`, tx(BLESS[b].info)])),
    `### ${tx('Waren der Händler-Drohne')}`,
    tx('Preise steigen je Sektor um {p}.', { p: pct(EVENT.trader.rise) }),
    table(H('Ware', 'Grundpreis'), WARE_IDS.map((w) => [`**${tx(WARES[w].name)}**`, cr(WARES[w].price)]), [1]),
    `## ${tx('Schiffs-Meisterschaft')}`,
    tx('Jedes Schiff sammelt eigene Meister-Erfahrung, Stufe 1 bis {max}: {kill} je Abschuss, {elite} je Elite, {room} je geräumtem Sektor, {boss} je Boss. Gutgeschrieben wird nach jedem geräumten Sektor und am Ende des Laufs.', { max: MASTERY.max, kill: MASTERY.kill, elite: MASTERY.elite, room: MASTERY.room, boss: MASTERY.boss }),
    table(H('Stufe', 'Erfahrung gesamt', 'Belohnung'), mastRows, [0, 1]),
  ];
  return page('laeufe', tx('Läufe'), tx('Was jeden Einsatz anders macht: Sterne und Durchbrüche im Lauf, Härtegrade und Chips davor, Ereignisse unterwegs und die Meisterschaft je Schiff.'), body);
}

// ---------- Erfolge und Lackierungen ----------
function feats(): string {
  const reward = (r: Reward): string => {
    const mod = r.mod ? MODS[r.mod as keyof typeof MODS] : undefined;
    const paint = r.paint ? PAINTS.find((p) => p.id === r.paint) : undefined;
    return [
      r.mech ? `**${tx('Schiff {name} baubar', { name: tx(MECHS[r.mech].name) })}**` : '',
      r.mod ? `**${tx('Modul {name}', { name: mod ? tx(mod.name) : r.mod })}**` : '',
      r.paint ? tx('Lackierung {name}', { name: paint ? tx(paint.name) : r.paint }) : '',
      r.title ? tx('Titel „{name}“', { name: tx(r.title) }) : '',
      r.cr ? cr(r.cr) : '',
      r.frags ? tx('{n} Fragmente', { n: r.frags }) : '',
    ]
      .filter(Boolean)
      .join(', ');
  };
  const from = (f: (typeof PAINTS)[number]['from']): string => {
    if ('free' in f) return tx('von Anfang an');
    if ('feat' in f) {
      const q = FEATS.find((q) => q.id === f.feat);
      return tx('Erfolg {feat}', { feat: q ? tx(q.name) : f.feat });
    }
    if ('mastery' in f) return tx('Meisterschaft 5 mit {mech}', { mech: tx(MECHS[f.mastery].name) });
    const p = PRODUCTS.find((p) => p.id === f.product);
    return tx('{name} (später, reine Optik)', { name: p ? tx(p.name) : f.product });
  };
  const body = [
    tx('{n} Erfolge über viele Einsätze. Nichts läuft ab, nichts kostet Geld. Ein Erfolg, der etwas freischaltet (Schiff, Welt, Modul), wirkt schon, sobald er erreicht ist. Credits, Fragmente, Lackierung und Titel gibt es beim Abholen im Hangar.', { n: FEATS.length }),
    `## ${tx('Sammlung')}`,
    tx('Das grosse Ziel: 100 %. Die Sammlung ist der Durchschnitt aus sieben Bereichen: Erfolge, Schiffe, Waffen, Augmente, Lackierungen, Durchbrüche und Relikt-Stufen.'),
  ];
  for (const g of Object.keys(GROUPS) as FeatGroup[]) {
    body.push(`## ${tx(GROUPS[g])}`);
    body.push(table(H('Erfolg', 'Ziel', 'Belohnung'), FEATS.filter((q) => q.group === g).map((q) => [`**${tx(q.name)}**`, tx(q.info), cap(reward(q.reward))])));
  }
  body.push(`## ${tx('Lackierungen')}`, tx('Reine Optik, kein Vorteil. Eine Lackierung gilt für alle Schiffe.'), table(H('', 'Lackierung', 'Woher'), PAINTS.map((p) => [`<img src="${img(`lack-${p.id}.svg`)}" width="60" height="20" alt="">`, `**${tx(p.name)}**`, from(p.from)])));
  return page('erfolge', tx('Erfolge'), tx('Ziele mit Freischaltungen, die Sammlung und alle Lackierungen.'), body);
}

// ---------- Kampfregeln ----------
function combat(): string {
  const body = [
    `## ${tx('Schaden')}`,
    tx('Schaden je Treffer = Grundschaden der Waffe × {k} × Stufen-Faktor × Skill {skill} × Modul {mod} × Kill-Kombo, dazu Overdrive und Verwandlung.', { k: n(PLAYER.dmg, 1), skill: tx(SKILLS.power.name), mod: tx(MODS.dmg.name) }),
    table(
      H('Faktor', 'Wert'),
      [
        [tx('Spieler-Faktor'), x(PLAYER.dmg)],
        [tx('Waffenstufe'), tx('+{p} je Stufe über 1 (Stufe {max}: {k})', { p: pct(lvlMul(2) - 1), max: MAX_LVL, k: x(lvlMul(MAX_LVL)) })],
        [tx('Skill {name}', { name: tx(SKILLS.power.name) }), tx(SKILLS.power.info)],
        [tx('Modul {name}', { name: tx(MODS.dmg.name) }), tx('{info} je Stufe', { info: tx(MODS.dmg.info) })],
        [tx('Overdrive'), tx('{k} für {t}', { k: x(OVER.dmg), t: sek(OVER.t) })],
        [tx('Verwandlung'), x(ULT.dmg)],
      ],
    ),
    `## ${tx('Feuertempo')}`,
    tx('Jede Waffe hat eine Nachladezeit. Das Grundtempo aller Waffen ist {pace}. Die Verwandlung feuert {ult} so schnell, Overdrive {over}. Turbo kürzt die Nachladezeit, das Modul {mod} ebenso ({info} je Stufe). Systeme feuern von selbst: ihre Nachladezeit ist {scd} so lang, ihr Schaden {sdmg}.', {
      pace: x(FIRE_PACE),
      ult: x(ULT.rate),
      over: x(OVER.rate),
      mod: tx(MODS.rate.name),
      info: tx(MODS.rate.info),
      scd: x(SYS.cd),
      sdmg: x(SYS.dmg),
    }),
    `## ${tx('Reichweite')}`,
    tx('Reichweite = Grundreichweite × ({base} + {step} × (Stufe − 1) / 9). Auf Stufe 1 also {lvl1}, auf Stufe {max} {lvlMax}. Ein Bodenfeld ist {c} Einheiten breit.', { base: n(rangeK(1), 2), step: n(0.25, 2), lvl1: pct(rangeK(1)), max: MAX_LVL, lvlMax: pct(rangeK(MAX_LVL)), c: C }),
    `## ${tx('Leben')}`,
    tx('Leben = Grundleben des Schiffs × {k} (Spieler-Faktor) + 10 je Stufe des Relikts Presskolben, dann × Schiffsstufe (+{lvl} je Stufe), × Skill {skill} ({skillInfo}), × Modul {mod} ({modInfo}).', {
      k: n(PLAYER.hp, 1),
      lvl: pct(MECH_LVL.hp),
      skill: tx(SKILLS.armor.name),
      skillInfo: tx(SKILLS.armor.info),
      mod: tx(MODS.hp.name),
      modInfo: tx(MODS.hp.info),
    }),
    `## ${tx('Schild')}`,
    tx('Das Schild hält je nach Schiff einige Sekunden und blockt jeden Treffer. Ab dem Einschalten ist es nach Schilddauer plus {cd} wieder bereit, je Punkt im Skill {skill} {per} früher, mindestens nach Schilddauer plus {min}. Das Modul {mod} kürzt die Wartezeit weiter ({info} je Stufe).', {
      cd: sek(SHIELD.cd),
      skill: tx(SKILLS.shield.name),
      per: sek(SHIELD.skill),
      min: sek(SHIELD.min),
      mod: tx(MODS.shield.name),
      info: tx(MODS.shield.info),
    }),
    `## ${tx('Verwandlung')}`,
    tx('Eine kurze Überladung mit eigenem Modell. Feuertempo von Bordgeschütz und Systemen {rate}, Schaden {dmg}, erlittener Schaden {taken}, Tempo {speed}. Jede Verwandlung hat dazu eine eigene Dauerattacke (siehe [Schiffe]({url})).', { rate: x(ULT.rate), dmg: x(ULT.dmg), taken: x(ULT.taken), speed: x(ULT.speed), url: to('mechs') }),
    `## ${tx('Overdrive')}`,
    tx('Fundstück aus der Beute: {t} lang Schaden {dmg} und Feuertempo {rate}.', { t: sek(OVER.t), dmg: x(OVER.dmg), rate: x(OVER.rate) }),
    `## ${tx('Kill-Kombo')}`,
    tx('Abschüsse kurz hintereinander (höchstens {t} Abstand) zählen als Kombo. Je {step} Abschüsse +{dmg} Schaden, höchstens +{max}.', { t: sek(KILL_WINDOW), step: KILL_STEP, dmg: pct(KILL_DMG), max: pct(KILL_DMG * KILL_MAX) }),
  ];
  return page('kampf', tx('Kampfregeln'), tx('Wie Schaden, Feuertempo, Reichweite, Leben und die Überladungen zusammenspielen.'), body);
}

// ---------- Bilder als SVG ----------
/** Deutsch: alle Bilder. Englisch: nur die Bilder mit Text (Seltenheits-Schilder), Icons und Lack-Muster sind dieselben. */
function svgFiles(): Record<string, string> {
  const out: Record<string, string> = {};
  // Icons in der Farbe der Grundseltenheit
  if (LANG === 'de') for (const id of W_IDS) out[`img/w-${id}.svg`] = icon(id).replace('<svg class="ic "', '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"').replaceAll('currentColor', RARE[rareOf(id)]!.c) + '\n';
  RARE.forEach((r, k) => {
    const w = rBadgeW(k);
    out[`img/${rarFile(k)}`] = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="16" viewBox="0 0 ${w} 16"><rect x="0.5" y="0.5" width="${w - 1}" height="15" fill="#0b0f16" stroke="${r.c}"/><text x="${w / 2}" y="11.5" fill="${r.c}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="10" font-weight="700" letter-spacing="0.5" text-anchor="middle">${tx(r.name).toUpperCase()}</text></svg>\n`;
  });
  if (LANG === 'de')
    for (const p of PAINTS)
      out[`img/lack-${p.id}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="20" viewBox="0 0 60 20"><rect width="30" height="20" fill="${p.a}"/><rect x="30" width="20" height="20" fill="${p.b}"/><rect x="50" width="10" height="20" fill="${p.glow}"/></svg>\n`;
  return out;
}

/** Alle Dateien des Wikis in einer Sprache, Pfad relativ zu wiki/: Deutsch direkt in wiki/, Englisch in wiki/en/, Bilder in wiki/img/ */
export function wiki(lang: WikiLang = 'de'): Record<string, string> {
  LANG = lang;
  if (lang === 'en') MISSING.clear();
  try {
    const dir = lang === 'de' ? '' : 'en/';
    const pages: [string, () => string][] = [
      ['', start],
      ['karte', starmap],
      ['mechs', mechs],
      ['waffen', weapons],
      ['werkstatt', workshop],
      ['module', modules],
      ['pilot', pilot],
      ['gegner', foes],
      ['beute', loot],
      ['welten', worlds],
      ['laeufe', runs],
      ['erfolge', feats],
      ['kampf', combat],
    ];
    const out: Record<string, string> = {};
    for (const [id, make] of pages) out[dir + file(id)] = make();
    return { ...out, ...svgFiles() };
  } finally {
    LANG = 'de';
  }
}

/** englische Texte, die beim letzten wiki('en') gefehlt haben (Schlüssel = deutscher Text), in der Reihenfolge des ersten Auftretens */
export const wikiMissing = (): string[] => [...MISSING];
