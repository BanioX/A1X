// Demo: derselbe Code, ein eigener Build (npm run build:demo, VITE_DEMO=1, Ordner dist-demo/).
// Ein Schiff voll ausgebaut, eigener Spielstand (a1x-demo-v1), Kaufen aus, Schluss nach Sektor 10.
// Im normalen Build ist DEMO fest false, aller Demo-Code fällt beim Bauen weg.
import { CAL, CLASSES, MAX_LVL, MECHS, MECH_LVL, PILOT, SKILLS, WEAPONS, lvlCap, rareOf, type CalId, type MechId, type SkillId, type WeaponId } from './arsenal';
import { COMP_MAX, COMP_SLOT2, compSum, type CompId } from './companions';
import { MASTERY } from './mastery';
import type { Save } from './meta';
import { UPGRADES, UP_IDS } from './workshop';

/** Demo-Build: Vite setzt den Wert beim Bauen fest ein (vite.config.ts) */
export const DEMO = import.meta.env.VITE_DEMO === '1';
/** Die Demo endet, wenn du durch das Sprungtor dieses Sektors fliegst (Sektor 10 = Wächter der zweiten Etappe) */
export const DEMO_ROOMS = 10;
/** Das eine Schiff der Demo */
export const DEMO_MECH: MechId = 'android';
/** Begleiter: Platz 1 mit Knopf, Platz 2 löst von selbst aus */
const DEMO_COMPS: [CompId, CompId] = ['pulse', 'collector'];
/** Pilotstufe und Kalibrierung: hoch, aber nicht endlos */
const DEMO_PILOT = 30;
const DEMO_CAL = 20;
/** Munition: so viele Pakete je Waffe */
const DEMO_PACKS = 10;

/** Stärkste Variante einer Klasse: höchste Seltenheit, bei Gleichstand die spätere */
const strongest = (list: WeaponId[]): WeaponId => list.reduce((a, w) => (rareOf(w) >= rareOf(a) ? w : a));

/** Demo-Stand aus den Spieldaten: Android auf allen Stufen voll. base ist ein frischer Spielstand. */
export function demoSave(base: Save): Save {
  const s = base,
    m = MECHS[DEMO_MECH];
  s.mech = DEMO_MECH;
  s.mechs = [DEMO_MECH];
  s.mlvl = { [DEMO_MECH]: MECH_LVL.max };
  s.mxp = { [DEMO_MECH]: MASTERY.need(MASTERY.max) };
  // Alle Waffen, die Android tragen kann: Klassenwaffen und seine drei eigenen, höchste Stufe, beide Augmente, das erste eingesetzt
  for (const w of [...CLASSES.flatMap((c) => c.list), ...m.uniq]) {
    s.wlvl[w] = MAX_LVL;
    s.augOwn[w] = 3;
    s.aug[w] = 1;
    if (WEAPONS[w].pack) s.ammo[w] = WEAPONS[w].pack * DEMO_PACKS;
  }
  for (const c of CLASSES) s.equip[c.id] = strongest(c.list);
  // Stufen-Grenze: so viele Boss-Siege, dass die höchste Waffenstufe erlaubt ist
  let b = 0;
  while (lvlCap(b) < MAX_LVL) b++;
  s.bossBest = b * 5;
  for (const id of UP_IDS) s.up[id] = UPGRADES[id].max;
  for (const id of Object.keys(SKILLS) as SkillId[]) s.skills[id] = SKILLS[id].max;
  for (const id of DEMO_COMPS) s.comp[id] = COMP_MAX;
  s.compSel = [...DEMO_COMPS];
  s.comp2 = true;
  for (const id of Object.keys(CAL) as CalId[]) s.cal[id] = DEMO_CAL;
  // Pilotstufe aus EXP wie in pilot(); die Skillpunkte gehen genau auf
  let need = PILOT.first;
  s.exp = 0;
  for (let l = 0; l < DEMO_PILOT; l++) {
    s.exp += need;
    need = Math.round(need * PILOT.mul);
  }
  const spent = Object.values(s.skills).reduce((a, v) => a + v, 0) + DEMO_COMPS.length * compSum(COMP_MAX) + COMP_SLOT2.sp + Object.keys(CAL).length * DEMO_CAL;
  s.spBonus = Math.max(0, spent - DEMO_PILOT);
  // Keine Skillpunkte und Baupläne aus Bossen, Wächtern und Duellen: ausgeben kann man sie erst im vollen Spiel
  s.spRoom = s.spWard = s.bpBoss = s.bpDuel = DEMO_ROOMS;
  return s;
}
