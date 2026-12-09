// Schiffe des Spielers als Voxel. Jedes liegt flach in Flugrichtung: Bug bei hohem x, Heck mit leuchtenden Triebwerken
// bei kleinem x, y seitlich, z hoch. Nichts steht, nichts läuft: die drei Bilder lassen nur die Triebwerke flackern.
// Jede Funktion baut Grundform, Verwandlung (ult) und die Anbauten der Ausbaustufen 1 und 2.
// Lack: P1 Hauptfarbe, P2 dunkel, P3 Leuchten (Triebwerke, Lichter). Modelliert wird in Endgrösse, 1 Voxel = 1 Welteinheit.
import type { MechId } from './arsenal';
import { M, hsh } from './models';

type Voxel = (x: number, y: number, z: number) => number;
type V3 = [number, number, number];
export type Tier = 0 | 1 | 2;

export interface HeroDef {
  /** Gitter: Länge (x), Breite (y, ungerade: die Längsachse liegt auf einer Voxelreihe), Höhe (z). Drehachse ist die Gittermitte. */
  w: number;
  d: number;
  h: number;
  /** f = Triebwerksbild (-1, 0, 1), ult = verwandelt, tier = Ausbaustufe */
  vox: (f: number, ult: boolean, tier: Tier) => Voxel;
}

const ell = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;

/** Lage auf der zuletzt gemessenen Strecke, 0 = Anfang, 1 = Ende */
let segT = 0;
/** Abstand eines Punkts zur Strecke a–b */
function seg(x: number, y: number, z: number, a: V3, b: V3): number {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  segT = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
  return Math.hypot(x - a[0] - dx * segT, y - a[1] - dy * segT, z - a[2] - dz * segT);
}

/** Liegt (x, y) im Dreieck p, q, r? */
function tri(x: number, y: number, p: [number, number], q: [number, number], r: [number, number]): boolean {
  const s = (a: [number, number], b: [number, number]) => (x - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (y - b[1]);
  const d1 = s(p, q),
    d2 = s(q, r),
    d3 = s(r, p);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

/**
 * Triebwerk: Düse entlang x, Mündung bei x0 nach hinten, Achse (cy, cz), Radius r. Dahinter der Abgasstrahl im Leuchtlack:
 * len Voxel lang, je Bild (f) eins kürzer oder länger. hot = Nachbrenner der Verwandlung: länger, mit Glutkern.
 */
function jet(x: number, y: number, z: number, x0: number, cy: number, cz: number, r: number, len: number, f: number, hot = false): number {
  if (x > x0 + 2) return 0;
  const d = Math.hypot(y - cy, z - cz);
  if (x >= x0) {
    if (d > r) return 0;
    if (x === x0) return d <= Math.max(0.8, r - 0.9) ? M.P3 : M.CHROME;
    return M.GUN;
  }
  const L = len + f + (hot ? 2 : 0);
  if (x < x0 - L) return 0;
  // der Strahl wird nach hinten dünner, sein Kern bleibt bis zum Ende
  const q = (x0 - x) / (L + 1),
    rp = Math.max(0.75, (r - 0.2) * (1 - q * q));
  if (d > rp) return 0;
  return hot && d <= rp * 0.45 ? M.FLAME : M.P3;
}

/** Android: Pilot im Fluggestell, liegt flach, Kopf voran. Helm mit Leuchtvisier, Arme nach vorn (rechts die Armkanone), Beine gestreckt
 *  nach hinten mit Schubdüsen an den Stiefeln. Auf dem Rücken der Rahmen mit einer gepfeilten Tragfläche.
 *  Verwandlung: Lichtklingen fächern aus dem Rahmen. Stufe 1: Gondeln an den Flügelspitzen. Stufe 2: Leitwerk, Vorflügel, längerer Rahmen. */
function android(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 13;
  const xl = (a: number) => 19 - (a - 3) * 0.6,
    xt = (a: number) => 12 - (a - 3) * 0.2;
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Rückenrahmen: zwei Rohre, dazwischen der Holm mit Licht
    if (a >= 1 && a <= 2 && z >= 5 && z <= 6 && x >= (tier === 2 ? 9 : 11) && x <= 16) return x === 16 ? M.CHROME : x === 13 ? M.P1 : x <= 11 ? M.DARK : M.GUN;
    if (s === 0 && z === 5 && x >= 11 && x <= 17) return x === 17 ? M.P3 : M.GUN;
    // Leitwerk (Stufe 2)
    if (tier === 2 && s === 0 && z >= 6 && z <= 8 && x >= 10 + (z - 6) && x <= 14) return z === 8 ? M.P3 : M.P1;
    // Tragfläche: Chromkante vorn, Lichter an Hinterkante und Spitze
    if (z === 5 && a >= 3 && a <= 12 && x <= xl(a) && x >= xt(a)) {
      if (a === 12 && !tier) return M.P3;
      if (x > xl(a) - 1) return M.CHROME;
      if (x < xt(a) + 1) return a === 7 || a === 8 ? M.P3 : M.P2;
      return M.P1;
    }
    // Gondeln an den Flügelspitzen (Stufe 1)
    if (tier && a >= 12 && a <= 13 && x >= 9 && x <= 15 && z >= 4 && z <= 5) return x === 15 || x === 9 ? M.P3 : z === 5 ? M.CHROME : M.P2;
    // Stiefel mit Schubdüsen: der Hauptantrieb. Beine gestreckt nach hinten, dazwischen dunkel.
    const j = jet(x, a, z, 4, 1.5, 3, 1.3, 3, f, ult);
    if (j) return j;
    if (a <= 2 && x >= 7 && x <= 12 && z >= 2 && z <= 3) {
      if (s === 0) return z === 2 ? M.DARK : 0;
      return z === 2 ? M.GUN : x === 9 ? M.CHROME : x <= 8 ? M.P2 : M.P1;
    }
    // Hüfte und Rumpf
    if (x >= 12 && x <= 13 && a <= 2 && z >= 2 && z <= 4) return M.P2;
    if (x >= 14 && x <= 18 && a <= (x >= 15 ? 3 : 2) && z >= 2 && z <= 4) return z === 2 ? M.P2 : z === 4 && s === 0 ? M.P2 : M.P1;
    // Schulterpanzer
    if (x >= 16 && x <= 19 && a >= 4 && a <= 5 && z >= 3 && z <= 4) return z === 4 && x >= 18 ? M.CHROME : M.P1;
    // Helm: Visier vorn und oben
    if (x >= 19 && x <= 22 && a <= 1 && z >= 2 && z <= 5) {
      if (x >= 21 && z >= 4) return M.P3;
      return z === 5 ? M.WHITE : M.CHROME;
    }
    // Armkanone rechts, beide Arme nach vorn gestreckt, Hals und Achseln dunkel
    if (s >= 3 && s <= 5 && x >= 21 && x <= 26 && z >= 3 && z <= 4) return x === 26 ? M.P3 : x === 24 ? M.CHROME : z === 4 && s === 4 ? M.P1 : M.DARK;
    if (a >= 3 && a <= 4 && x >= 19 && x <= 23 && z >= 3 && z <= 4) return x === 23 ? M.GUN : z === 4 && x <= 20 ? M.P1 : M.P2;
    if (a === 2 && x >= 19 && x <= 21 && z === 3) return M.DARK;
    // Vorflügel an den Unterarmen (Stufe 2)
    if (tier === 2 && z === 4 && a >= 5 && a <= 8) {
      const x1 = 22 - (a - 5) * 0.6;
      if (x <= x1 && x >= x1 - 2) return x > x1 - 1 ? M.CHROME : M.P1;
    }
    // Lichtklingen: zwei Paare fächern nach vorn und nach hinten
    if (ult && z === 5) {
      if (seg(x, a, z, [18, 5, 5], [25, 13, 5]) < 1.3 - segT * 0.6) return M.P3;
      if (seg(x, a, z, [12, 4, 5], [3, 12.5, 5]) < 1.3 - segT * 0.6) return M.P3;
    }
    return 0;
  };
}

/** Kanonenboot: breiter, gepanzerter Rumpf mit abgeschrägtem Bug, Seitenwulste mit Bordkanonen, Zwillingsturm, drei Triebwerke.
 *  Verwandlung: Werfer fahren über den Wulsten aus, Nachbrenner. Stufe 1: Panzerschürzen und Rammbalken. Stufe 2: Heckflossen, Haube, grosses Haupttriebwerk. */
function rover(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 10;
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Triebwerke: eins in der Mitte, zwei aussen
    const j = jet(x, a, z, 4, 0, 3.5, tier === 2 ? 2.9 : 2.3, 3, f, ult) || jet(x, a, z, 4, 5, 3.5, 1.7, 2, f, ult);
    if (j) return j;
    // Zwillingsrohre und Blende
    if (z === 7 && a === 1 && x >= 16 && x <= 24) return x === 24 ? M.P3 : x === 20 ? M.CHROME : M.DARK;
    if (x >= 16 && x <= 17 && a <= 2 && z >= 7 && z <= 8) return M.GUN;
    // Turm
    const tr = Math.hypot(x - 13.5, s);
    if (z >= 7 && z <= 8 && tr <= 3.4) return z === 8 ? (tr < 1.3 ? M.CHROME : M.P1) : M.P2;
    // Aufbau, Brückenfenster, Antenne
    if (z === 6 && x >= 9 && x <= 19 && a <= (x >= 17 ? 2 : 4)) return x >= 17 ? M.GLASS : x === 9 ? M.GUN : M.P2;
    if (x === 8 && s === 3 && z >= 6 && z <= 9) return z === 9 ? M.P3 : M.GUN;
    // Werfer (Verwandlung)
    if (ult && a >= 5 && a <= 8 && x >= 8 && x <= 15 && z >= 5 && z <= 8) {
      if (x === 15) return (y + z) % 2 ? M.P3 : M.DARK;
      if (x === 8 && z === 7) return M.FLAME;
      return z === 8 ? M.P1 : M.P2;
    }
    // Heckflossen und Triebwerkshaube (Stufe 2)
    if (tier === 2) {
      if (a === 4 && z >= 6 && z <= 8 && x >= 5 + (z - 6) && x <= 9) return z === 8 ? M.P3 : M.P1;
      if (z === 6 && x >= 5 && x <= 8 && a <= 3) return x === 5 ? M.CHROME : M.P1;
    }
    // Rumpf: Kiel, Bordwand, Deck
    const hw = x > 21 ? 7 - (x - 21) * 1.1 : x < 8 ? 6 : 7;
    if (x >= 6 && x <= 26 && z >= 2 && z <= 5 && a <= hw - (z === 2 ? 1 : 0)) {
      if (z === 2) return M.GUN;
      if (z === 5) {
        if (a > hw - 1) return M.CHROME;
        if (x >= 22) return (x + a) % 2 ? M.HAZARD : M.DARK;
        return x % 5 === 0 ? M.P2 : M.P1;
      }
      if (x >= 23) return (y + z) % 2 ? M.HAZARD : M.DARK;
      return M.P2;
    }
    // Seitenwulste mit Bordkanone
    if (a >= 7 && a <= 8 && z >= 2 && z <= 4) {
      if (x >= 9 && x <= 19) return z === 4 ? (x === 9 || x === 19 ? M.CHROME : M.P1) : M.P2;
      if (a === 8 && z === 3 && x >= 20 && x <= 22) return x === 22 ? M.P3 : M.DARK;
    }
    if (tier) {
      // Panzerschürzen und Rammbalken
      if (a === 9 && x >= 8 && x <= 20 && z >= 2 && z <= 4) return z === 4 ? M.CHROME : x % 4 === 0 ? M.GUN : M.P2;
      if (x >= 26 && x <= 27 && a <= 3 && z >= 2 && z <= 4) return z === 3 ? M.HAZARD : M.CHROME;
    }
    return 0;
  };
}

/** Drohnenträger: Scheibe mit Glaskuppel, vorn der Startschacht zwischen zwei Auslegern, geparkte Drohnen auf dem Deck, hinten der Triebwerksblock.
 *  Verwandlung: sechs Drohnen kreisen auf einem Energiering. Stufe 1: Panzerbögen an den Flanken. Stufe 2: Sendemast, Heckflossen, grössere Düsen. */
function hover(f: number, ult: boolean, tier: Tier): Voxel {
  const cx = 16,
    cy = 15;
  return (x, y, z) => {
    const u = x - cx,
      s = y - cy,
      a = Math.abs(s),
      r = Math.hypot(u, s),
      ang = Math.atan2(s, u);
    // Triebwerksblock hinten
    const j = jet(x, a, z, 4, 3, 3.5, tier === 2 ? 2 : 1.6, 3, f, ult);
    if (j) return j;
    if (u >= -11 && u <= -8 && a <= 5 && z >= 2 && z <= 5) return z === 5 ? (u === -11 ? M.CHROME : M.P1) : M.P2;
    if (tier === 2) {
      if (a === 6 && z >= 5 && z <= 6 && u >= -12 + (z - 5) && u <= -8) return z === 6 ? M.P3 : M.P1;
      if (u === -4 && s === 0 && z >= 6 && z <= 8) return z === 8 ? M.P3 : M.GUN;
    }
    // Kuppel
    if (z >= 5 && ell(x, y, z, cx, cy, 5, 3.4, 3.4, 2.9) <= 1) return M.GLASS;
    if (z === 5 && r <= 4.3) return M.CHROME;
    // Drohnen: geparkt auf dem Deck, verwandelt im Kreis um das Schiff
    for (let k = 0; k < 4; k++) {
      const da = ((k < 2 ? 55 : 125) * (k % 2 ? -1 : 1) * Math.PI) / 180,
        dd = Math.hypot(u - Math.cos(da) * 7, s - Math.sin(da) * 7);
      if (dd <= 1.4) {
        if (z === 5 && !ult) return dd < 0.8 ? M.P3 : M.CHROME;
        if (z === 4 && ult) return M.DARK;
      }
    }
    if (ult && z >= 4 && z <= 6) {
      for (let k = 0; k < 6; k++) {
        const da = (k / 6) * Math.PI * 2 + Math.PI / 6;
        const dd = Math.hypot(u - Math.cos(da) * 12, s - Math.sin(da) * 12, (z - 5) * 1.2);
        if (dd < 1.8) return dd < 1 ? M.P3 : M.CHROME;
      }
      if (z === 5 && Math.abs(r - 12) < 0.55 && Math.sin(ang * 12) > 0) return M.GLASS;
    }
    // Ausleger am Bug mit Positionslicht
    if (a >= 3 && a <= 4 && u >= 7 && u <= 13 && z >= 3 && z <= 4) return u === 13 ? M.CHROME : z === 4 ? (u === 11 ? M.P3 : M.P1) : M.P2;
    // Startschacht
    if (u >= 5 && a <= 2 && r <= 9.6) {
      if (z === 4) return 0;
      if (z === 3) return a <= 1 ? M.P3 : M.DARK;
    }
    // Scheibe: Unterschale mit Leuchtring, Rand, Deck mit Fugen, erhöhte Mitte
    if (z >= 1 && z <= 2 && r <= 6.5) return z === 1 && Math.abs(r - 5) < 0.7 ? M.P3 : M.GUN;
    if (z === 3 && r <= 9.6) return M.P2;
    if (z === 4 && r <= 9.6) {
      if (r > 8.4) return Math.sin(ang * 8) > -0.3 ? M.CHROME : M.GUN;
      return Math.abs(Math.sin(ang * 3)) < 0.16 ? M.P2 : M.P1;
    }
    if (z === 5 && r <= 6) return r > 5 ? M.P2 : M.P1;
    // Panzerbögen an den Flanken (Stufe 1)
    if (tier && r > 9.6 && r <= 10.9 && z >= 3 && z <= 4 && Math.abs(Math.sin(ang)) > 0.55) return z === 4 ? M.CHROME : M.P2;
    return 0;
  };
}

/** Falke: Abfangjäger. Schlanker Rumpf mit Nadelnase und Glaskanzel, Deltaflügel, Doppelleitwerk, zwei Triebwerke.
 *  Verwandlung: die Schwingen wachsen, Federn und Vorflügel aus Licht, Nachbrenner. Stufe 1: Gondeln an den Flügelspitzen. Stufe 2: Vorflügel, grössere Triebwerke. */
function falcon(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 15,
    span = ult ? 13 : 10,
    er = tier === 2 ? 2.3 : 1.9;
  const xl = (a: number) => (ult ? 24 : 23) - (a - 2) * (ult ? 1.15 : 1.3),
    xt = (a: number) => 8 + (a - 2) * 0.25;
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Triebwerke
    const j = jet(x, a, z, 6, 2, 3.5, er, 3, f, ult);
    if (j) return j;
    if (x >= 9 && x <= 11 && Math.hypot(a - 2, z - 3.5) <= er) return M.GUN;
    // Kanzel und Rumpf
    const pit = ell(x, y, z, 22, cy, 5.2, 3.2, 1.5, 1.4) <= 1;
    if (ell(x, y, z, 18, cy, 3.5, 11.5, 2.5, 2.3) <= 1) {
      if (pit) return M.GLASS;
      if (x >= 27) return M.CHROME;
      if (z >= 5 && s === 0) return x < 19 ? M.CHROME : M.P1;
      return z >= 4 ? M.P1 : M.P2;
    }
    if (pit) return M.GLASS;
    if (x >= 29 && x <= 32 && z >= 3 && z <= 4 && a <= (x >= 31 ? 0 : 1)) return x === 32 ? M.P3 : M.CHROME;
    // Doppelleitwerk
    if (a === 3 && z >= 5 && z <= 7 && x >= 6 + (z - 5) * 0.9 && x <= 10) return z === 7 ? M.P3 : M.P2;
    // Vorflügel: verwandelt aus Licht, ab Stufe 2 fest
    if ((ult || tier === 2) && z === 4 && a >= 2 && a <= 6) {
      const x1 = 26 - (a - 2) * 0.9;
      if (x <= x1 && x >= x1 - 2) return ult ? M.P3 : x > x1 - 1 ? M.CHROME : M.P1;
    }
    // Deltaflügel
    if (a >= 2 && a <= span && (z === 3 || (z === 4 && a < 5))) {
      const l = xl(a),
        t = xt(a);
      if (x <= l && x >= t) {
        if (a >= span - 1) return M.P3;
        if (x > l - 1.3) return M.CHROME;
        if (x < t + 1) return M.P2;
        return a % 4 === 0 ? M.P2 : M.P1;
      }
      // Federn aus Licht an der Hinterkante
      if (ult && z === 3 && a >= 4 && x < t && x >= t - 3 && y % 2 === 0) return M.P3;
    }
    // Gondeln an den Flügelspitzen (Stufe 1)
    if (tier && a >= span && a <= span + 1 && z >= 2 && z <= 4) {
      const t = Math.floor(xt(span));
      if (x >= t - 1 && x <= t + 5) return x === t + 5 ? M.P3 : z === 4 ? M.CHROME : M.P2;
    }
    // Raketenschienen unter den Flügeln
    if (z === 2 && a === 6 && x >= 12 && x <= 17) return x === 17 ? M.CHROME : M.DARK;
    return 0;
  };
}

/** Weber: organischer Netzleger. Kopf mit Augenreihe, Brustschild, gestreifter Hinterleib mit leuchtender Spinndüse als Antrieb.
 *  Sechs Fangarme liegen waagrecht im Fahrtwind: das vordere Paar greift als Zange nach vorn, die anderen sind nach hinten gestreckt.
 *  Verwandlung: der Hinterleib schwillt zum Brutsack mit leuchtenden Kapseln, die Arme spreizen sich. Stufe 1: Dornenkamm. Stufe 2: viertes Armpaar, Leuchtsäcke. */
function weaver(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 14,
    k = ult ? 1.25 : 1;
  // Arme in der Ebene (x, Abstand zur Achse, z): Ansatz, Gelenk, Spitze
  const arms: [V3, V3, V3][] = [
    [[23, 3, 4], [27.5, 7 * k, 4], [31, 3.2 * k, 3]],
    [[20.5, 3.5, 4], [18.5, 9 * k, 5], [10.5, 10.8 * k, 4]],
    [[17.5, 3, 4], [14.5, 7.2 * k, 5], [6, 8 * k, 4]],
  ];
  if (tier === 2) arms.push([[21.5, 3.5, 4], [22.5, 10 * k, 4], [17, 12.6 * k, 3]]);
  const ab = ult ? { x: 10.5, rx: 6.5, ry: 5.4, rz: 3.8, z: 4.2 } : { x: 11, rx: 5.5, ry: 4.2, rz: 3.2, z: 3.9 };
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Spinndüse
    const j = jet(x, a, z, 4, 0, 4, tier === 2 ? 2.4 : 1.9, 3, f, ult);
    if (j) return j;
    // Kopf mit Augenreihe
    if (ell(x, y, z, 25, cy, 3.3, 2.8, 2.5, 2) <= 1) {
      if (x >= 26 && z === 4 && (a === 1 || a === 2)) return M.P3;
      if (x === 25 && z === 5 && s === 0) return M.P3;
      return M.DARK;
    }
    // Brustschild
    if (ell(x, y, z, 19.5, cy, 3.6, 4.5, 3.6, 2.6) <= 1) {
      if (z >= 5 && a <= 1) return x === 19 && s === 0 ? M.P3 : M.P2;
      return z >= 4 ? M.P1 : M.P2;
    }
    // Hinterleib oder Brutsack
    const ea = ell(x, y, z, ab.x, cy, ab.z, ab.rx, ab.ry, ab.rz);
    if (ea <= 1) {
      if (ult && ea > 0.45 && hsh(x, y, z) > 0.78) return M.P3;
      if (tier === 2 && z >= 4 && a >= 3 && x % 3 === 1) return M.P3;
      return x % 3 === 0 ? M.P2 : M.P1;
    }
    // Dornenkamm (Stufe 1)
    if (tier && s === 0 && x >= 7 && x <= 21 && x % 3 === 1) {
      const top = x <= 15 ? ab.z + ab.rz : 6.2;
      if (z > top && z <= top + (x <= 15 ? 2 : 1)) return z > top + 1 || x > 15 ? M.CHROME : M.P2;
    }
    // Fangarme: Oberarm im Lack, Gelenk aus Chrom, Unterarm dunkel mit Klaue
    if (z >= 2 && z <= 6)
      for (const [p, q, t] of arms) {
        if (seg(x, a, z, q, q) < 1.3) return ult ? M.P3 : M.CHROME;
        if (seg(x, a, z, p, q) < 1.1) return M.P1;
        if (seg(x, a, z, q, t) < 1.05 - segT * 0.3) return segT > 0.8 ? (ult ? M.P3 : M.CHROME) : M.P2;
      }
    return 0;
  };
}

/** Brecher: Rammschiff. Breiter Pflug am Bug mit Chromschneide und Warnstreifen, dahinter ein schmaler, schwerer Rumpf mit Brücke und
 *  Kühlgitter, Stützen zum Pflug, Triebwerksblock mit Hauptdüse und zwei Boostern.
 *  Verwandlung: Seitenschilde klappen aus, Dornen am Pflug, das Gitter glüht. Stufe 1: Seitenplatten. Stufe 2: Zähne auf dem Pflug, Sensorturm, grosse Hauptdüse. */
function breaker(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 13;
  const xe = (a: number) => 29 - a * 0.72 - (a > 8 ? (a - 8) * 0.5 : 0);
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Triebwerke
    const j = jet(x, a, z, 4, 0, 3.5, tier === 2 ? 3 : 2.5, 3, f, ult) || jet(x, a, z, 4, 5, 3.5, 1.6, 2, f, ult);
    if (j) return j;
    // Dornen am Pflug (Verwandlung)
    if (ult)
      for (const pa of [0, 5, 10]) if (seg(x, a, z, [xe(pa), pa, 3], [xe(pa) + 3.8, pa + (pa ? 0.8 : 0), 3]) < 1.3 - segT * 0.9) return M.CHROME;
    // Pflug: zur Mitte höher, vorn die Schneide, dahinter Warnstreifen
    if (a <= 11) {
      const e = xe(a),
        top = a > 8 ? 3 : a > 4 ? 4 : 5;
      if (x <= e && x > e - 3.2 && z >= 1) {
        if (z <= top) {
          if (x > e - 1) return M.CHROME;
          if (z === top) return x > e - 2.1 ? ((a | 0) % 4 < 2 ? M.HAZARD : M.DARK) : M.P2;
          return M.GUN;
        }
        // Zähne (Stufe 2)
        if (tier === 2 && z === top + 1 && x > e - 2 && x <= e - 1 && (a | 0) % 3 === 0) return M.CHROME;
      }
    }
    // Brücke mit Sichtschlitz, Sensorturm (Stufe 2)
    if (a <= 2 && z >= 6 && z <= 7 && x >= 11 && x <= (z === 7 ? 18 : 19)) {
      if (x === 19 || (x === 18 && z === 7)) return M.P3;
      return z === 7 ? (s === 0 ? M.CHROME : M.P1) : M.P2;
    }
    if (tier === 2 && a <= 1 && x >= 12 && x <= 14 && z === 8) return s === 0 && x === 13 ? M.P3 : M.CHROME;
    // Seitenschilde (Verwandlung)
    if (ult) {
      if (a >= 11 && a <= 12 && x >= 8 && x <= 18 && z >= 1 && z <= 6) return z === 4 ? M.P3 : a === 12 || z === 6 ? M.CHROME : M.GUN;
      if (a >= 6 && a < 11 && (x === 10 || x === 16) && z === 3) return M.GUN;
    }
    // Stützen vom Rumpf zum Pflug
    if (a >= 5 && a <= 9 && z >= 2 && z <= 4) {
      const m = 21 - (a - 5) * 1.3;
      if (x >= m - 1.5 && x <= m + 1.5 && x <= xe(a) - 3) return z === 4 ? M.P1 : M.P2;
    }
    // Seitenplatten (Stufe 1)
    if (tier && a >= 6 && a <= 7 && x >= 10 && x <= 16 && z >= 2 && z <= 5) return z === 5 ? M.CHROME : a === 7 ? M.P2 : M.GUN;
    // Rumpf: Kiel, Bordwand, Deck mit Kühlgitter
    const hw = 4.4 + (26 - x) * 0.07;
    if (x >= 9 && x <= 26 && z >= 1 && z <= 5 && a <= hw - (z === 1 ? 1 : 0)) {
      if (z === 1) return M.GUN;
      if (z === 5) {
        if (x >= 11 && x <= 17 && a >= 3 && a <= 4) return ult ? M.FLAME : x % 2 ? M.DARK : M.P3;
        return x % 4 === 0 ? M.P2 : M.P1;
      }
      return M.P2;
    }
    // Triebwerksblock
    if (x >= 5 && x <= 9 && a <= 6 && z >= 1 && z <= 5) return z === 5 ? (x === 7 ? M.CHROME : M.DARK) : M.GUN;
    return 0;
  };
}

/** Bohrer: Bergbauschiff. Grosser Bohrkegel als Bug hinter einem Kragen, walzenförmiger Rumpf mit Kanzel, Erztanks an den Seiten
 *  mit Greifarmen, Haupttriebwerk und zwei Tankdüsen.
 *  Verwandlung: statt der Greifer zwei Seitenbohrer, alle Bohrer glühen, die Schlote brennen. Stufe 1: Panzerkragen, Schienen. Stufe 2: Rückenkamm, Schneiden am Kragen, grosse Düse. */
function driller(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 10;
  // Bohrkegel entlang x: Achse (ay, az), Spirale aus Chrom und Stahl, verwandelt aus Leuchten
  const drill = (x: number, y: number, z: number, ay: number, az: number, x0: number, len: number, r0: number): number => {
    if (x < x0 || x > x0 + len) return 0;
    const d = Math.hypot(y - ay, z - az);
    if (d > r0 * (1 - (x - x0) / (len + 0.5))) return 0;
    if (x >= x0 + len - 1) return M.CHROME;
    const turn = (x * 2 + Math.round(((Math.atan2(z - az, y - ay) + Math.PI) / Math.PI) * 2)) % 4;
    return turn < 2 ? M.CHROME : ult ? M.P3 : M.STEEL;
  };
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Triebwerke: Hauptdüse, dazu eine je Erztank
    const j = jet(x, a, z, 4, 0, 4.5, tier === 2 ? 3 : 2.5, 3, f, ult) || jet(x, a, z, 6, 6, 3.5, 1.5, 2, f, ult);
    if (j) return j;
    // Bohrkegel und Kragen
    const d0 = drill(x, y, z, cy, 4.5, 22, 10, 4.3);
    if (d0) return d0;
    const rc = Math.hypot(s, z - 4.5);
    if (x >= 20 && x <= 21) {
      if (rc <= 4.9) return x === 21 && z >= 8 && a <= 1 ? M.P3 : z >= 8 ? (y % 2 ? M.HAZARD : M.DARK) : M.GUN;
      // Panzerkragen mit Zähnen (Stufe 1), Schneiden (Stufe 2)
      if (tier && rc <= 5.7 && z >= 1) return Math.sin(Math.atan2(z - 4.5, s) * 6) > 0 ? M.CHROME : M.GUN;
      if (tier === 2 && a >= 6 && a <= 8 && z >= 4 && z <= 5) return a === 8 ? M.HAZARD : M.CHROME;
    }
    // Kanzel, Schlote, Rückenkamm
    if (ell(x, y, z, 16.5, cy, 7.8, 2.3, 1.6, 1.4) <= 1 && z >= 8) return M.GLASS;
    if (a === 2 && x >= 8 && x <= 9 && z >= 8 && z <= 9) return z === 9 ? (ult ? M.FLAME : M.DARK) : M.GUN;
    if (tier === 2 && s === 0 && x >= 8 && x <= 13 && z === 9) return x === 13 ? M.CHROME : M.P1;
    // Rumpf
    if (x >= 7 && x <= 19 && (s / 4.2) ** 2 + ((z - 4.5) / 3.7) ** 2 <= 1) {
      if (x === 13 || x === 8) return x === 13 && (y + z) % 2 ? M.CHROME : M.GUN;
      return z >= 5 ? M.P1 : M.P2;
    }
    // Seitenbohrer (Verwandlung) oder Greifarme
    if (ult) {
      const d1 = drill(x, a, z, 6.5, 3.5, 17, 8, 2.5);
      if (d1) return d1;
    } else if (z >= 3 && z <= 4) {
      if (seg(x, a, 3.5, [17, 6, 3.5], [22, 8, 3.5]) < 0.85) return M.GUN;
      if (seg(x, a, 3.5, [22, 8, 3.5], [25, 6.3, 3.5]) < 0.85) return segT > 0.4 ? M.CHROME : M.GUN;
    }
    // Erztanks mit Streben, Schienen (Stufe 1)
    if (a >= 5 && a <= 7 && x >= 9 && x <= 17 && z >= 2 && z <= 5) return x === 9 || x === 17 ? M.CHROME : z === 5 ? M.P1 : M.P2;
    if (tier && a === 6 && z === 6 && x >= 10 && x <= 16) return M.CHROME;
    if (a === 4 && (x === 11 || x === 15) && z >= 3 && z <= 4) return M.GUN;
    return 0;
  };
}

/** Bastion: fliegende Festung. Achteckige Plattform mit vier Ecktürmen, Zitadelle mit Fensterband, langes Hauptgeschütz nach vorn,
 *  Bugkeil mit Warnstreifen, vier Triebwerke am Heck.
 *  Verwandlung: Schildwände fahren an Auslegern aus, Mörserrohre auf der Zitadelle. Stufe 1: höhere Türme, Panzergürtel. Stufe 2: Seitengeschütze, Radar. */
function bastion(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 13;
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Triebwerke
    const j = jet(x, a, z, 4, 2.5, 3, 1.5, 2, f, ult) || jet(x, a, z, 4, 6.5, 3, 1.5, 2, f, ult);
    if (j) return j;
    // Hauptgeschütz
    if (a <= 1 && x >= 19 && x <= 28 && z >= 5 && z <= 6) {
      if (x >= 27) return s === 0 && z === 6 ? M.P3 : M.CHROME;
      if (x <= 21) return M.GUN;
      return z === 6 ? (s === 0 ? M.STEEL : M.GUN) : s === 0 ? M.DARK : 0;
    }
    // Mörserrohre (Verwandlung), Radar (Stufe 2), Mast
    if (ult && z >= 7 && z <= 9)
      for (const [mx, my] of [
        [12.5, 3],
        [15.5, 0],
      ] as const) {
        const dd = Math.hypot(x - mx, a - my);
        if (dd <= 1.3) return z === 9 ? (dd < 0.6 ? M.DARK : M.HAZARD) : M.GUN;
      }
    if (tier === 2 && !ult && z === 8) {
      const dd = Math.hypot(x - 14.5, s);
      if (dd <= 2.2) return dd < 0.8 ? M.P3 : M.CHROME;
    }
    if (x === 11 && s === 0 && z >= 7 && z <= 9) return z === 9 ? M.P3 : M.GUN;
    // Zitadelle
    if (x >= 11 && x <= 17 && a <= 2 && z === 7) return x === 14 && s === 0 ? M.CHROME : M.P1;
    if (x >= 10 && x <= 18 && a <= 3 && z >= 5 && z <= 6) {
      if (x === 18 && z === 5) return a % 2 ? M.GUN : M.P3;
      return z === 6 ? (x === 18 ? M.P3 : M.P1) : M.P2;
    }
    // Seitengeschütze (Stufe 2)
    if (tier === 2 && z === 5 && a >= 4 && a <= 5 && x >= 17 && x <= 23) return x === 23 ? M.P3 : x <= 18 ? M.GUN : M.DARK;
    // Ecktürme mit Rohr nach vorn
    for (const tx of [8.5, 19.5]) {
      const dd = Math.hypot(x - tx, a - 6);
      if (dd <= 2 && z >= 5 && z <= (tier ? 7 : 6)) return z === (tier ? 7 : 6) ? (dd < 1 ? M.P1 : M.CHROME) : M.P2;
      if (a === 6 && z === 6 && x > tx + 2 && x <= tx + 5) return x > tx + 4 ? M.P3 : M.DARK;
    }
    // Schildwände an Auslegern (Verwandlung)
    if (ult) {
      if (a >= 11 && a <= 12 && x >= 8 && x <= 20 && z >= 1 && z <= 7) {
        if (x === 8 || x === 20 || z === 7 || z === 1) return M.CHROME;
        return (x + z) % 4 === 0 ? M.P3 : M.GLASS;
      }
      if (a > 8 && a < 11 && z === 3 && (x === 9 || x === 14 || x === 19)) return M.GUN;
    }
    // Panzergürtel (Stufe 1)
    if (tier && a === 9 && x >= 9 && x <= 19 && z >= 3 && z <= 4) return z === 4 ? M.CHROME : M.P2;
    // Bugkeil
    if (x >= 23 && x <= 25 && a <= 8 - (x - 22) * 2.4 && z >= 2 && z <= 4) return z === 4 ? (y % 2 ? M.HAZARD : M.DARK) : M.P2;
    // Plattform: Unterbau, Bordwand, Deck mit Fugen und Reling
    if (x >= 6 && x <= 22 && a <= 8 && a + Math.abs(x - 14) <= 14.5) {
      if (z === 2 && x >= 8 && x <= 20 && a <= 6.5) return M.GUN;
      if (z === 3) return x <= 7 ? M.GUN : M.P2;
      if (z === 4) {
        if (a === 8 || x === 6 || x === 22 || a + Math.abs(x - 14) > 13.5) return (x + a) % 3 === 0 ? M.GUN : M.CHROME;
        return x % 4 === 2 || a === 4 ? M.P2 : M.P1;
      }
    }
    return 0;
  };
}

/** Kryo: Kometenschiff. Ein langer Eiskristall als Bug, sein Kern leuchtet durch. Ein Kragen im Lack hält ihn, dahinter Holme, Kältetank und Düse,
 *  gepfeilte Flossen mit Kristallspitzen. Hinter dem Schiff zieht der Schweif aus Eis und Licht.
 *  Verwandlung: Kristalle wachsen zu grossen Dornen, der Schweif wird länger und breiter. Stufe 1: Splitter am Kragen. Stufe 2: zweites Kristallpaar, Eiskamm. */
function cryo(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 12;
  // langer Doppelkegel: vorn 11,5 lang, hinten 8
  const xp = (x: number) => (x >= 22 ? (x - 22) / 11.5 : (22 - x) / 8);
  return (x0, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Schweif: lose Eis- und Lichtkörner, nach hinten breiter und dünner besetzt, flackert je Bild
    if (x0 <= 8) {
      const q = 8 - x0,
        wide = (ult ? 1.4 : 0.7) + q * (ult ? 0.6 : 0.4);
      if (a > wide || Math.abs(z - 4) > 0.6 + q * 0.12) return 0;
      if (a < 1 && z === 4 && q <= (ult ? 6 : 4) + f) return M.P3;
      if (hsh(x0 + f * 7, y, z) > 0.8 - q * (ult ? 0.06 : 0.085)) return 0;
      return hsh(x0, y + f * 3, z) > 0.6 ? M.P3 : hsh(y, x0, z) > 0.5 ? M.GLASS : M.WHITE;
    }
    // das Schiff sitzt zwei Voxel vor dem Schweif
    const x = x0 - 2;
    // Düse (ohne eigenen Strahl: der Schweif übernimmt)
    const j = jet(x, a, z, 7, 0, 4, tier === 2 ? 2.5 : 2.1, 0, -1);
    if (j) return j;
    // Kristalldornen (Verwandlung)
    if (ult) {
      if (seg(x, a, z, [19, 4, 4.5], [27, 11, 4.5]) < 1.7 - segT * 1.4) return segT > 0.7 ? M.WHITE : M.GLASS;
      if (seg(x, a, z, [17, 4, 5], [9, 10, 6]) < 1.4 - segT * 1.1) return segT > 0.7 ? M.WHITE : M.GLASS;
      if (seg(x, s, z, [18, 0, 8], [13, 0, 9.4]) < 1.2 - segT * 0.8) return M.WHITE;
    }
    // Hauptkristall
    const oc = xp(x) + a / 4.3,
      o = oc + Math.abs(z - 4.5) / 4;
    if (o <= 1) {
      if (oc < (ult ? 0.5 : 0.36)) return M.P3;
      if (o > 0.8 && (z === 4 || z === 5)) return M.WHITE;
      if (hsh(x, y, z) > 0.93) return M.CHROME;
      return a < 1 && z > 5 ? M.WHITE : M.GLASS;
    }
    // Eiskamm auf dem Kristall (Stufe 2)
    if (tier === 2 && s === 0 && (x === 22 || x === 25 || x === 28)) {
      const top = 4.5 + 4 * (1 - xp(x));
      if (z > top && z <= top + 1.6) return M.WHITE;
    }
    // Kragen im Lack, Splitter darauf (Stufe 1)
    const rr = Math.hypot(a, z - 4.5);
    if (x >= 17 && x <= 19 && rr <= 5) return rr < 3.6 ? M.P2 : x === 18 ? M.P1 : M.CHROME;
    if (tier && x === 18 && rr > 5 && rr <= 6.4 && z >= 6 && (a === 3 || a === 0)) return rr > 5.4 ? M.WHITE : M.GLASS;
    // Kältetank, Triebwerksblock, Holme
    if (ell(x, y, z, 11, cy, 6.6, 2.6, 1.8, 1.5) <= 1) return x % 2 ? M.GLASS : M.CHROME;
    if (x >= 8 && x <= 12 && a <= 2.5 && z >= 2 && z <= 6) return z === 6 ? M.P1 : M.GUN;
    if (a >= 2 && a <= 3 && x >= 10 && x <= 17 && z >= 4 && z <= 5) return z === 5 ? M.P1 : M.P2;
    // Flossen mit Kristallspitzen
    if (z === 4 && a >= 4 && a <= 9) {
      const l = 20 - (a - 4) * 1,
        t = 15 - (a - 4) * 1.3;
      if (x <= l && x >= t) return x > l - 1 ? M.CHROME : x < t + 1 ? M.P2 : M.P1;
    }
    if (Math.abs(x - 13) / 5.5 + Math.abs(a - 9) / 1.5 + Math.abs(z - 4) / 1.5 <= 1) return x >= 16 ? M.WHITE : M.GLASS;
    // zweites Kristallpaar (Stufe 2)
    if (tier === 2 && (x >= 20 ? (x - 20) / 6 : (20 - x) / 3) + Math.abs(a - 5.5) / 1.6 + Math.abs(z - 4.5) / 1.6 <= 1) return x >= 23 ? M.WHITE : M.GLASS;
    return 0;
  };
}

/** Prisma: Lichtsegler. Schlanker Rumpf als dreikantiges Prisma mit Rahmenringen im Lack, zwei grosse Segel mit Chromholm und Lichtstreifen,
 *  am Heck der Lichtwerfer als Antrieb.
 *  Verwandlung: ein zweites Segelpaar aus Licht klappt nach vorn, eine Krone aus Strahlen um den Rumpf. Stufe 1: Linsen an den Segelspitzen. Stufe 2: Leitsegel am Heck, grosser Lichtwerfer. */
function prism(f: number, ult: boolean, tier: Tier): Voxel {
  const cy = 15;
  const R1: [number, number] = [23, 2],
    R2: [number, number] = [9, 2],
    T: [number, number] = [16, 14];
  return (x, y, z) => {
    const s = y - cy,
      a = Math.abs(s);
    // Lichtwerfer am Heck
    const j = jet(x, a, z, 4, 0, 3.5, tier === 2 ? 2.7 : 2.2, 3, f, ult);
    if (j) return j;
    // Krone aus Strahlen (Verwandlung)
    if (ult && z === 5)
      for (let k = 0; k < 3; k++) {
        const ka = Math.PI / 6 + (k * Math.PI) / 3;
        if (seg(x, a, z, [16 + Math.cos(ka) * 3, Math.abs(Math.sin(ka)) * 3, 5], [16 + Math.cos(ka) * 8.5, Math.abs(Math.sin(ka)) * 8.5, 5]) < 0.9 - segT * 0.5) return M.P3;
      }
    // Leitsegel am Heck (Stufe 2)
    if (tier === 2 && s === 0 && z >= 6 && z <= 8 && x >= 7 + (z - 6) && x <= 12) return z === 8 ? M.P3 : M.P1;
    // Rumpf: dreikantig, Glas mit Leuchtfirst, Rahmenringe, Chromspitze
    if (x >= 7 && x <= 29 && z >= 2 && z <= 6) {
      const t = x > 21 ? (29.5 - x) / 8.5 : x < 10 ? 0.7 + (x - 7) * 0.1 : 1;
      if (a <= (6.3 - z) * 0.62 * t) {
        if (x >= 28) return z === 3 ? M.P3 : M.CHROME;
        if (x === 10 || x === 15 || x === 20) return M.P1;
        if (z === 2) return M.P2;
        if (z >= 5) return x % 3 === 0 ? M.P3 : M.CHROME;
        return M.GLASS;
      }
    }
    // Linsen an den Segelspitzen (Stufe 1)
    if (tier && Math.hypot(x - T[0], a - T[1] + 0.5, (z - 4) * 1.2) <= 1.6) return z >= 4 ? M.GLASS : M.CHROME;
    if (z === 4) {
      // Lichtsegel nach vorn (Verwandlung)
      if (ult && tri(x, a, [26, 2], [22, 2], [27, 11])) return (x + a) % 3 === 0 ? M.GLASS : M.P3;
      // Hauptsegel: Holm vorn, Rippe, Lichtstreifen
      if (tri(x, a, R1, R2, T)) {
        const dl = seg(x, a, 4, [R1[0], R1[1], 4], [T[0], T[1], 4]);
        if (dl < 0.9) return segT > 0.9 ? M.P3 : M.CHROME;
        if (ult && seg(x, a, 4, [R2[0], R2[1], 4], [T[0], T[1], 4]) < 0.9) return M.P3;
        if (dl >= 2.6 && dl < 3.5) return M.P3;
        if (seg(x, a, 4, [15, 2, 4], [T[0], T[1], 4]) < 0.6) return M.P2;
        return M.P1;
      }
      // Leitsegel seitlich am Heck (Stufe 2)
      if (tier === 2 && tri(x, a, [10, 2], [6, 2], [4, 6.5])) return a >= 5 ? M.P3 : M.P1;
    }
    return 0;
  };
}

export const HERO: Record<MechId, HeroDef> = {
  android: { w: 28, d: 27, h: 9, vox: android },
  rover: { w: 30, d: 21, h: 10, vox: rover },
  hover: { w: 33, d: 31, h: 9, vox: hover },
  falcon: { w: 34, d: 31, h: 8, vox: falcon },
  weaver: { w: 32, d: 29, h: 10, vox: weaver },
  breaker: { w: 34, d: 27, h: 9, vox: breaker },
  driller: { w: 34, d: 21, h: 10, vox: driller },
  bastion: { w: 30, d: 27, h: 10, vox: bastion },
  cryo: { w: 38, d: 25, h: 11, vox: cryo },
  prism: { w: 32, d: 31, h: 9, vox: prism },
};
