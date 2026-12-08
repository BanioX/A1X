// Spieler-Mechs als Voxel: grösser und feiner als die Gegner, mit Chrom, Panzerfugen und Leuchtlack (Silver als Mensch).
// Jede Funktion baut Grundform und Verwandlung (ult). Achsen: x nach vorn (Waffe), y seitlich, z hoch.
// Die Verwandlung darf über den Rahmen hinausragen: ox/oy geben den Zusatzrand je Seite an.
import type { MechId } from './arsenal';
import { M, hsh } from './models';

type Voxel = (x: number, y: number, z: number) => number;
type V3 = [number, number, number];

export interface HeroDef {
  w: number;
  d: number;
  h: number;
  /** Zusatzrand der Verwandlung je Seite (x, y) und ihre Höhe */
  ox: number;
  oy: number;
  uh: number;
  /** fliegt oder schwebt: ein Bild statt drei Schritte */
  fly?: boolean;
  /** eigene Schlankheit je Achse (x vorn, y seitlich, z hoch), sonst die gemeinsame */
  slim?: [number, number, number];
  /** Material der Panzerteile ab Mech-Stufe 4 (Name aus M, wegen der gegenseitigen Importe), sonst der Lack */
  plate?: keyof typeof M;
  /** keine Panzerteile auf den Mech-Stufen (Silver ist ein Mensch) */
  bare?: boolean;
  vox: (step: number, ult: boolean) => Voxel;
}

const box = (x: number, y: number, z: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1;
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

/** Läufer: zwei Beine, Armkanone rechts, Rucksack. Verwandlung: Lichtklingen fächern aus dem Rücken. */
function android(s: number, ult: boolean): Voxel {
  const lx = 7 + s * 2,
    rx = 7 - s * 2;
  return (x, y, z) => {
    // Beine: Stiefel mit Chromkappe, Schienbeinschutz, Kniegelenk, Oberschenkelplatte
    for (const [cx, y0] of [
      [lx, 2],
      [rx, 8],
    ] as const) {
      if (y < y0 || y > y0 + 2) continue;
      if (z <= 1 && x >= cx - 2 && x <= cx + 3) return x === cx + 3 && z === 1 ? M.CHROME : M.DARK;
      if (z >= 3 && z <= 5 && x === cx + 1) return z === 4 ? M.P3 : M.P2;
      if (z >= 2 && z <= 6 && x >= cx - 1 && x <= cx) return M.GUN;
      if (z === 7 && x >= cx - 1 && x <= cx + 1) return M.CHROME;
      if (z >= 8 && z <= 11 && x >= cx - 1 && x <= cx + 1) return x === cx + 1 ? M.P1 : M.P2;
    }
    if (box(x, y, z, 5, 9, 3, 9, 11, 12)) return x === 9 && y === 6 && z === 12 ? M.P3 : M.GUN;
    // Schulterpanzer
    if (z >= 19 && z <= 22 && x >= 5 && x <= 9 && (y <= 1 || y >= 11) && y >= 0 && y <= 12) {
      if (z === 22 && (y === 0 || y === 12)) return M.CHROME;
      if (x === 9 && z === 20) return M.P3;
      return z === 19 ? M.P2 : M.P1;
    }
    // Rumpf: schmale Taille, Brustkern im Chromrahmen, Fuge, Seitenlicht
    const waist = z <= 14;
    if (z >= 13 && z <= 21 && x >= 4 && x <= 10 && y >= (waist ? 3 : 2) && y <= (waist ? 9 : 10)) {
      if (x === 10) {
        if (y >= 5 && y <= 7 && z >= 16 && z <= 18) return M.P3;
        if (y >= 4 && y <= 8 && z >= 15 && z <= 19) return M.CHROME;
      }
      if ((y === 2 || y === 10) && z === 17) return M.P3;
      if (z === 15) return M.P2;
      if (x === 4 && z >= 18) return M.P2;
      return M.P1;
    }
    // Rucksack mit Lüftung
    if (box(x, y, z, 2, 3, 4, 8, 14, 20)) {
      if (z === 20 && (y === 5 || y === 7)) return M.P3;
      return x === 2 && z % 2 === 0 ? M.GUN : M.DARK;
    }
    if (y >= 0 && y <= 1) {
      if (box(x, y, z, 6, 7, 0, 1, 15, 18)) return M.GUN;
      if (z === 14 && x >= 6 && x <= 7) return M.CHROME;
      if (box(x, y, z, 6, 9, 0, 1, 11, 13)) return x === 9 ? M.DARK : M.P2;
    }
    if (y >= 11 && y <= 12) {
      if (box(x, y, z, 6, 7, 11, 12, 16, 18)) return M.GUN;
      if (box(x, y, z, 5, 14, 11, 12, 13, 15)) {
        if (x === 14) return M.P3;
        if (x === 12) return M.CHROME;
        if (ult && z === 15 && x % 2 === 0) return M.P3;
        return z === 15 ? M.P1 : M.DARK;
      }
    }
    // Hals, Kopf mit Visier, Kamm, Antenne
    if (box(x, y, z, 6, 8, 5, 7, 22, 22)) return M.GUN;
    if (box(x, y, z, 5, 9, 4, 8, 23, 27)) {
      if (x === 9 && z >= 25 && z <= 26) return M.P3;
      if (z === 23) return M.GUN;
      return x >= 8 ? M.CHROME : M.STEEL;
    }
    if (box(x, y, z, 6, 8, 5, 7, 28, 28)) return M.CHROME;
    if (x === 5 && y === 4 && z >= 28 && z <= 29) return z === 29 ? M.P3 : M.GUN;
    // Lichtklingen: zwei Paare, fächern schräg nach oben aus
    if (ult && x >= 0 && x <= 1 && z >= 15) {
      const dy = Math.abs(y - 6);
      if (z <= 29 && Math.abs(dy - (3.5 + (z - 15) * 0.38)) < 0.75) return z <= 16 ? M.GUN : M.P3;
      if (z >= 16 && z <= 24 && Math.abs(dy - (4 + (z - 16) * 0.6)) < 0.7) return M.P3;
    }
    return 0;
  };
}

/** Radpanzer: sechs Räder, Kotflügel, Wanne mit Warnstreifen, Turm mit Mündungsbremse.
 *  Verwandlung: Raketenwerfer an beiden Turmseiten, Auspuff glüht. */
function rover(s: number, ult: boolean): Voxel {
  return (x, y, z) => {
    const side = y <= 2 || y >= 12;
    if (side && z >= 6 && z <= 7 && x >= 0 && x <= 20) {
      if (z === 7 && (y === 0 || y === 14)) return M.CHROME;
      return z === 6 ? M.GUN : M.P2;
    }
    if (side && z <= 5)
      for (const wx of [3.5, 10.5, 17.5]) {
        const r = Math.hypot(x - wx, z - 3);
        if (r <= 3.1) {
          if (r < 1.2) return y === 0 || y === 14 ? M.CHROME : M.GUN;
          return Math.round(Math.atan2(z - 3, x - wx) * 2.5 + s * 1.3) & 1 ? M.RUBBER : M.DARK;
        }
      }
    if (box(x, y, z, 1, 19, 3, 11, 3, 8)) {
      if (x === 19 && z >= 4 && z <= 6) return (y + z) % 2 ? M.HAZARD : M.DARK;
      if (x === 19 && z === 7 && (y === 4 || y === 10)) return M.P3;
      if (x === 1 && z === 7 && (y === 5 || y === 9)) return ult ? M.FLAME : M.GUN;
      if (z <= 4) return M.GUN;
      if (z === 8) return x % 5 === 0 ? M.P2 : M.P1;
      return M.P2;
    }
    if (box(x, y, z, 6, 13, 4, 10, 9, 12) && !((x === 6 || x === 13) && (y === 4 || y === 10))) {
      if (z === 12 && Math.hypot(x - 8.5, y - 7) < 1.3) return M.CHROME;
      if (z === 12 && x === 12 && y === 5) return M.P3;
      return z === 9 ? M.P2 : M.P1;
    }
    if (box(x, y, z, 14, 14, 5, 9, 9, 12)) return M.GUN;
    if (box(x, y, z, 19, 20, 5, 9, 10, 11)) return x === 20 && y === 7 ? M.P3 : M.CHROME;
    if (box(x, y, z, 15, 18, 6, 8, 10, 11)) return x === 16 ? M.CHROME : M.DARK;
    if (x === 7 && y === 9 && z >= 13 && z <= 15) return z === 15 ? M.P3 : M.GUN;
    if (ult && (box(x, y, z, 6, 11, 1, 3, 10, 14) || box(x, y, z, 6, 11, 11, 13, 10, 14))) {
      if (x === 11) return (y + z) % 2 ? M.P3 : M.DARK;
      if (x === 6 && z === 12) return M.FLAME;
      return z === 14 ? M.P1 : M.P2;
    }
    return 0;
  };
}

/** Schwebe-Mech: Magnetring, ovaler Rumpf mit Chromgürtel, Glaskuppel, zwei Seitenkanonen, Heckflossen.
 *  Verwandlung: sechs Drohnen kreisen auf einem gestrichelten Energiering. */
function hover(_s: number, ult: boolean): Voxel {
  const cx = 8.5,
    cy = 7;
  return (x, y, z) => {
    if (z <= 2) {
      const r = Math.hypot((x - cx) / 8, (y - cy) / 6.5);
      if (Math.abs(r - 0.8) < 0.13) return z === 0 ? ((x + y) % 3 ? M.P3 : M.GLASS) : M.GUN;
    }
    if (z >= 1 && z <= 4 && Math.abs(Math.abs(x - cx) - 4) < 0.6 && Math.abs(Math.abs(y - cy) - 3) < 0.6) return M.GUN;
    if (z >= 3 && ell(x, y, z, cx, cy, 8, 8.3, 6.6, 5.2) <= 1) {
      if (z === 8) return M.CHROME;
      if (z < 8) return M.P2;
      if (x >= 15 && z === 9) return M.P3;
      if (z >= 10 && Math.abs(Math.sin(Math.atan2(y - cy, x - cx) * 3)) < 0.12) return M.P2;
      return M.P1;
    }
    const dr = Math.hypot(x - cx + 1, y - cy, (z - 12) * 1.25);
    if (z >= 12 && dr <= 3.5) return z === 12 && dr > 2.6 ? M.CHROME : M.GLASS;
    if (box(x, y, z, 9, 17, 0, 1, 8, 9) || box(x, y, z, 9, 17, 13, 14, 8, 9)) return x === 17 ? M.P3 : x === 14 ? M.CHROME : M.DARK;
    if (box(x, y, z, 8, 10, 0, 2, 7, 10) || box(x, y, z, 8, 10, 12, 14, 7, 10)) return M.GUN;
    if (y === 7 && z >= 10 && z <= 14 && x >= 0 && x <= 2 && x >= (z - 10) * 0.5) return z === 14 ? M.P3 : M.P2;
    if (ult && z >= 8 && z <= 12) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        const dd = Math.hypot(x - cx - Math.cos(a) * 10, y - cy - Math.sin(a) * 10, (z - 10) * 1.2);
        if (dd < 1.7) return dd < 0.95 ? M.P3 : M.CHROME;
      }
      const rr = Math.hypot(x - cx, y - cy);
      if (z === 10 && Math.abs(rr - 10) < 0.55 && Math.sin(Math.atan2(y - cy, x - cx) * 12) > 0) return M.GLASS;
    }
    return 0;
  };
}

/** Silver: ein Mensch, kein Mech. Strenger alter Zauberer mit langem silberweissem Haar über Schultern und Rücken,
 *  hoher Stirn, heller Haut, kurzem Bart und tief liegenden, golden glimmenden Augen. Gewand in Mitternachtsblau mit
 *  offener Vorderbahn, kurzem Schulterumhang, Gürtel mit Schnalle, weiten Ärmeln mit Silberborte, Stickerei am Saum.
 *  Hände frei, kein Stab. Gebaut in Endgrösse (slim 1), y-Mitte 5.
 *  Opus: Arme seitlich hoch, das Haar weht nach hinten, Augen und Stickerei leuchten als Runen. */
function silver(s: number, ult: boolean): Voxel {
  const cy = 5;
  const rune = ult ? M.RUNE : M.EMB;
  // Schulter, Ellbogen, Ende des Ärmels; im Opus seitlich ausgebreitet und erhoben
  const arms: [V3, V3, V3][] = ult
    ? [
        [[5.8, 1.6, 18.6], [6.2, 0, 20.2], [6.6, -1.1, 22.4]],
        [[5.8, 8.4, 18.6], [6.2, 10, 20.2], [6.6, 11.1, 22.4]],
      ]
    : [
        [[5.8, 1.5, 18.5], [6.4, 1, 15.2], [8.4, 2, 13.4]],
        [[5.8, 8.5, 18.5], [6.4, 9, 15.2], [8.4, 8, 13.4]],
      ];
  const feet = [6 + s * 1.3, 6 - s * 1.3];
  // Rock: Ellipse je Höhe, unten weiter, schwingt im Schritt
  const skirt = (x: number, y: number, z: number) => {
    const t = (z - 1) / 10,
      fl = ult && z < 5 ? 0.6 : 0;
    const cx = 6 + (z < 6 ? (s * 0.25 * (6 - z)) / 5 : 0);
    return ((x - cx) / (3.4 - t + fl)) ** 2 + ((y - cy) / (4.5 - 1.2 * t + fl)) ** 2 <= 1;
  };
  const torso = (x: number, y: number, z: number) => ((x - 6) / 2.3) ** 2 + ((y - cy) / (z >= 18 ? 3.4 : 3.1)) ** 2 <= 1;
  const mantle = (x: number, y: number, z: number) => ((x - 5.8) / (z >= 20 ? 2.6 : 3)) ** 2 + ((y - cy) / (z >= 20 ? 3.6 : 4.5)) ** 2 <= 1;
  // im Opus schwebt er eine Schicht über dem Boden
  const lift = ult ? 1 : 0;
  return (x, y, z0) => {
    const z = z0 - lift,
      dy = y - cy,
      ay = Math.abs(dy);
    // Stiefel unter dem Saum, im Schritt vor und zurück
    if (z <= 0) {
      for (let k = 0; k < 2; k++) {
        const fx = feet[k]!,
          y0 = k ? 6.5 : 3.5;
        if (z === 0 && Math.abs(y - y0) <= 0.5 && x >= fx - 1.5 && x <= fx + 3.2 - lift) return M.BOOT;
      }
      return 0;
    }
    // Gesicht: hohe Stirn, buschige Brauen, Augen, Nase, Wangen, Schnurrbart
    if (x === 8 && ay <= 1 && z >= 22 && z <= 26) {
      if (z === 24 && ay === 1) return ult ? M.RUNE : M.EYE;
      if (z === 25 && ay === 1) return M.HAIR2;
      if (z === 22) return M.BEARD;
      return M.SKIN;
    }
    if (x === 9 && ay === 0 && (z === 23 || z === 24)) return M.SKIN;
    // eingefallene Wangen und Schläfen etwas dunkler: hageres Gesicht
    if (x === 7 && ay === 2 && z >= 22 && z <= 25) return M.SKIN2;
    // kurzer Bart unter dem Kinn
    if (x >= 7 && x <= 8 && ay <= 1 && z >= 20 && z <= 21) return M.BEARD;
    // Haar: flacher Scheitel, Strähnen hinter den Wangen bis auf die Schultern, Hinterkopf; im Opus heben sie sich
    if (z >= 26 && z <= 27 && ell(x, y, z, 5.6, cy, 25.6, 3, 2.8, 2.3) <= 1) return M.HAIR;
    const low = ult ? 22 : 19;
    if (z <= 26 && ((ay === 3 && x >= 4 && x <= (z >= 25 ? 7 : 6) && z >= low + 2) || (ay <= 2 && x >= 3 && x <= 4 && z >= low) || (ay <= 2 && x >= 3 && x <= 7 && z >= 25)))
      return ay === 3 && (x + z) % 3 === 0 ? M.HAIR2 : M.HAIR;
    if (z >= 20 && ell(x, y, z, 6.2, cy, 23.8, 2.6, 2.4, 3.2) <= 1) return M.SKIN;
    // langes Haar über den Rücken, unten ungleich lang; im Opus weht es nach hinten
    if (ult) {
      for (const o of [-1, 0, 1])
        if (seg(x, y, z, [3.4, cy + o * 1.5, 23], [-0.6 + Math.abs(o), cy + o * 3, 21 + o * 1.5]) < 0.75 + (1 - segT) * 0.3) return segT > 0.6 ? M.HAIR2 : M.HAIR;
    } else {
      const hb = z >= 16 ? 2 : 3,
        wide = z >= 18 ? 2 : 1;
      if (x >= hb && x <= hb + 1 && z <= 22 && z >= 13 + ((y * 5) % 3) && ay <= wide) return (y + z) % 4 ? M.HAIR : M.HAIR2;
    }
    // Schulterumhang, vorn offen, Borte an der Öffnung, Stickerei am unteren Rand
    if (z >= 16 && z <= 20 && mantle(x, y, z)) {
      const front = !mantle(x + 1, y, z);
      if (!(front && ay <= 1)) {
        if (z === 16) return ult && (x + y) % 2 ? M.RUNE : M.TRIM;
        if (z === 17 && front && ay === 3) return rune;
        return M.MANT;
      }
    }
    // Arme: Ärmel weit, Borte am Saum, Hände bloss
    for (let k = 0; k < 2; k++) {
      const [sh, el, ha] = arms[k]!;
      const sd = k ? 1 : -1;
      if (ult) {
        if (ell(x, y, z, ha[0] + 0.3, ha[1] + sd * 0.5, ha[2] + 0.7, 1, 0.9, 1.1) <= 1) return M.SKIN;
        if (seg(x, y, z, sh, el) < 1.25) return M.ROBE;
        const d = seg(x, y, z, el, ha);
        // der weite Ärmel hängt unter dem Arm herab
        if (segT < 1 && (d < 1.1 + segT * 0.6 || (z < el[2] && z > ha[2] - 4 + segT && Math.abs(x - el[0] - segT * 0.6) < 1 && d < 3.2)))
          return segT > 0.82 ? M.TRIM : segT > 0.5 && segT < 0.66 ? rune : M.ROBE;
      } else {
        // Hände vor dem Körper, offen zum Zaubern
        if (ell(x, y, z, ha[0] + 1, ha[1] - sd * 0.3, ha[2] - 0.6, 0.9, 0.8, 1) <= 1) return M.SKIN;
        if (seg(x, y, z, sh, el) < 1.25) return M.ROBE;
        const d = seg(x, y, z, el, ha);
        if (segT < 1 && d < 1.1 + segT * 0.6) return segT > 0.82 ? M.TRIM : M.ROBE;
      }
    }
    // Hals
    if (z >= 19 && z <= 20 && x >= 5 && x <= 7 && ay <= 1) return M.SKIN;
    // Oberkörper: Vorderbahn mit Borte
    if (z >= 13 && z <= 19 && torso(x, y, z)) {
      const front = !torso(x + 1, y, z);
      if (front && ay === 0) return M.INNER;
      if (front && ay === 1) return M.TRIM;
      return M.ROBE;
    }
    // Gürtel mit Schnalle
    if (z === 12 && ((x - 6) / 2.4) ** 2 + (dy / 3.2) ** 2 <= 1) {
      if (ay === 0 && !(((x + 1 - 6) / 2.4) ** 2 + (dy / 3.2) ** 2 <= 1)) return M.GOLD;
      return M.BELT;
    }
    // Rock: Saum mit Borte, Öffnung vorn wird nach unten weiter, Stickerei an Seiten und Rücken
    if (z >= 1 && z <= 11 && skirt(x, y, z)) {
      const front = !skirt(x + 1, y, z),
        back = !skirt(x - 1, y, z);
      if (z === 1) return M.TRIM;
      const op = z <= 7 ? 1 : 0;
      if (front && ay <= op) return M.INNER;
      if (front && ay === op + 1) return M.TRIM;
      if (z === 2 && (x + y) % 2 === 0) return rune;
      if ((z === 4 || z === 7) && ay === 3 && front) return rune;
      if (back && ((ay === 0 && (z === 8 || z === 6)) || (ay === 1 && z === 7))) return rune;
      return (y + 1) % 3 === 0 && !front ? M.ROBE2 : M.ROBE;
    }
    return 0;
  };
}

/** Falke: Flugmech mit gepfeilten Flügeln, Glaskanzel, zwei Triebwerken, Doppelleitwerk, Nadelbehältern.
 *  Verwandlung: Schwingen wachsen, Federn aus Licht, Nachbrenner. */
function falcon(_s: number, ult: boolean): Voxel {
  const cy = 11,
    span = ult ? 14 : 11;
  return (x, y, z) => {
    const dy = Math.abs(y - cy);
    const pit = ell(x, y, z, 14.5, cy, 6.6, 2.6, 1.5, 1.4) <= 1;
    if (ell(x, y, z, 11, cy, 5, 10, 2.6, 2.4) <= 1) {
      if (pit) return M.GLASS;
      if (x >= 20) return M.CHROME;
      if (z >= 7 && y === cy) return M.CHROME;
      return z >= 5 ? M.P1 : M.P2;
    }
    if (pit) return M.GLASS;
    if (dy >= 2 && dy <= span && (z === 5 || (z === 4 && dy < 7))) {
      const xl = 14 - dy * 0.75,
        xt = 9 - dy * 0.55;
      if (x >= xt && x <= xl) {
        if (dy >= span - 1) return M.P3;
        if (x >= xl - 1) return M.CHROME;
        if (x < xt + 1) return M.P2;
        return dy % 4 === 0 ? M.P2 : M.P1;
      }
      if (ult && z === 5 && dy >= 6 && x >= xt - 3 && x < xt && y % 2 === 0) return M.P3;
    }
    for (const ey of [7.5, 14.5]) {
      const r = Math.hypot(y - ey, z - 4.5);
      if (r <= 1.8 && x >= 1 && x <= 8) return x === 1 ? M.P3 : x === 6 ? M.CHROME : M.GUN;
      if (ult && x <= 0 && x >= -2 && r <= 1.2 + x * 0.3) return M.FLAME;
    }
    for (const fy of [9, 13]) if (y === fy && z >= 6 && z <= 9 && x >= 1 + (z - 6) * 0.7 && x <= 4) return z === 9 ? M.P3 : M.P2;
    if (z === 3 && (y === 4 || y === 18) && x >= 7 && x <= 12) return x === 12 ? M.CHROME : M.DARK;
    return 0;
  };
}

/** Weber: Krabbelmech mit sechs Beinen im Dreifuss-Gang, Augenreihe, Kieferzangen, Hinterleib mit Spinndüse
 *  und Giftstachel. Verwandlung: der Hinterleib schwillt zum Brutsack mit leuchtenden Kapseln. */
function weaver(s: number, ult: boolean): Voxel {
  const cy = 11;
  const legs: [V3, V3, V3][] = [];
  [10, 12.5, 15].forEach((hx, i) => {
    for (const sd of [-1, 1]) {
      const sh = s * 1.5 * ((i + (sd > 0 ? 1 : 0)) % 2 ? -1 : 1);
      const sp = (i - 1) * 2;
      legs.push([
        [hx, cy + sd * 3, 6],
        [hx + sp + sh * 0.5, cy + sd * 7, 9.5],
        [hx + sp * 2 + sh, cy + sd * 10.3, 0.5],
      ]);
    }
  });
  const ab = ult ? { x: 5.6, rx: 5.6, ry: 4.8, rz: 4.2, z: 7.6 } : { x: 5.5, rx: 4.5, ry: 3.8, rz: 3.4, z: 7 };
  const sting: [V3, V3] = ult
    ? [
        [4, cy, 11],
        [8.5, cy, 13.5],
      ]
    : [
        [4.5, cy, 9.8],
        [8, cy, 12],
      ];
  return (x, y, z) => {
    if (ell(x, y, z, 16.5, cy, 6, 2.4, 2.6, 2.2) <= 1) return x >= 18 && z >= 6 && z <= 7 && y !== cy ? M.P3 : M.DARK;
    if ((y === 9 || y === 13) && x >= 18 && x <= 19 && z >= 4 && z <= 5) return M.CHROME;
    const et = ell(x, y, z, 12, cy, 6, 4, 3.6, 2.8);
    if (et <= 1) {
      if (z === 7 && et > 0.55) return M.CHROME;
      return z < 5 ? M.P2 : M.P1;
    }
    const ea = ell(x, y, z, ab.x, cy, ab.z, ab.rx, ab.ry, ab.rz);
    if (ea <= 1) {
      if (x <= ab.x - ab.rx + 1 && y === cy && z >= ab.z - 1 && z <= ab.z) return M.P3;
      if (ult && ea > 0.55 && hsh(x, y, z) > 0.8) return M.P3;
      return x % 3 === 0 ? M.P1 : M.P2;
    }
    if (seg(x, y, z, sting[0], sting[1]) < 0.9) return segT > 0.8 ? M.P3 : M.GUN;
    if (z <= 10)
      for (const [a, b, c] of legs) {
        if (seg(x, y, z, b, b) < 1.05) return ult ? M.P3 : M.CHROME;
        if (seg(x, y, z, a, b) < 0.8) return M.P1;
        if (seg(x, y, z, b, c) < 0.7) return segT > 0.85 ? M.DARK : M.GUN;
      }
    return 0;
  };
}

/** Brecher: schwerer Stampfer, nach vorn geneigt, Rammhammer rechts, Kettenanker links, Kühlgitter auf der Brust.
 *  Verwandlung: Panzerplatten vorn, Dornen auf den Schultern, das Gitter öffnet sich zum Glutofen, Schlote brennen. */
function breaker(s: number, ult: boolean): Voxel {
  const cy = 9,
    lx = 9 + s,
    rx = 9 - s,
    shTop = ult ? 25 : 24;
  return (x, y, z) => {
    for (const [cx, y0] of [
      [lx, 3],
      [rx, 12],
    ] as const) {
      if (y < y0 || y > y0 + 3) continue;
      if (z <= 1 && x >= cx - 3 && x <= cx + 3) return x === cx + 3 && (y + z) % 2 ? M.HAZARD : M.DARK;
      if (z >= 2 && z <= 5 && x >= cx - 1 && x <= cx + 1) return x === cx + 1 ? M.P2 : M.GUN;
      if (z === 6 && x >= cx - 1 && x <= cx + 2) return M.CHROME;
      if (z >= 7 && z <= 9 && x >= cx - 2 && x <= cx + 1) return x === cx + 1 ? M.P1 : M.P2;
    }
    if (box(x, y, z, 6, 12, 4, 14, 9, 11)) return x === 12 && y === cy && z === 10 ? M.P3 : M.GUN;
    // Schultern
    if (z >= 19 && z <= shTop && x >= 6 && x <= 13 && ((y >= 0 && y <= 4) || (y >= 14 && y <= 18))) {
      if (z === shTop) return x % 3 === 0 ? M.HAZARD : M.P1;
      if (ult && z >= 23 && (y === 0 || y === 18)) return M.CHROME;
      if (z === 19) return M.P2;
      if (x === 13 && z === 21) return M.P3;
      return M.P1;
    }
    if (ult && z > shTop && z <= shTop + 2 && x >= 9 && x <= 10 && (y === 2 || y === 16)) return M.CHROME;
    // Kopf, tief zwischen den Schultern
    if (box(x, y, z, 10, 13, 7, 11, 21, 24)) {
      if (x === 13 && z >= 22 && z <= 23 && y >= 8 && y <= 10) return M.P3;
      return z === 24 ? M.STEEL : M.GUN;
    }
    // Schlote am Rücken
    if ((y === 5 || y === 6 || y === 12 || y === 13) && x >= 3 && x <= 4 && z >= 16 && z <= (ult ? 26 : 24)) return z >= 25 ? M.FLAME : z === 24 ? M.DARK : M.GUN;
    // Rumpf: oben breiter, nach vorn geneigt, Kühlgitter oder Glutofen
    if (z >= 11 && z <= 21) {
      const hw = 6 + (z - 11) * 0.25,
        xf = 13 + (z - 11) * 0.15,
        ay = Math.abs(y - cy);
      if (ay <= hw && x >= 5 && x <= xf) {
        if (x >= xf - 1 && z >= 13 && z <= 17 && ay <= 3) return ult ? M.FLAME : z % 2 ? M.DARK : M.P3;
        if (z === 18) return M.P2;
        if (ay >= hw - 0.5 && z === 15 && x % 2 === 1) return M.CHROME;
        return M.P1;
      }
      if (ult && z >= 12 && z <= 20 && x === Math.floor(xf) + 1 && ay <= 5 && !(ay <= 3 && z >= 13 && z <= 17)) return z === 16 ? M.GUN : M.CHROME;
    }
    // Rammhammer rechts
    if (y >= 14 && y <= 18) {
      if (box(x, y, z, 8, 10, 15, 17, 13, 18)) return M.GUN;
      if (box(x, y, z, 8, 10, 15, 17, 12, 12)) return M.CHROME;
      if (box(x, y, z, 9, 12, 15, 17, 9, 11)) return M.P2;
      if (box(x, y, z, 13, 19, 14, 18, 5, 12)) {
        if (x === 19) return M.CHROME;
        if (x >= 15 && x <= 16) return (y + z) % 2 ? M.HAZARD : M.DARK;
        return z === 12 ? M.GUN : M.DARK;
      }
    }
    // Kettenanker links
    if (y >= 0 && y <= 4) {
      if (box(x, y, z, 8, 10, 1, 3, 13, 18)) return M.GUN;
      if (box(x, y, z, 8, 10, 1, 3, 12, 12)) return M.CHROME;
      if (box(x, y, z, 9, 16, 1, 3, 9, 11)) return z === 11 ? M.P1 : M.P2;
      if (x >= 17 && x <= 18 && y === 2 && z >= 9 && z <= 11) return x === 18 && z === 10 ? M.P3 : M.CHROME;
      if (x === 17 && z === 9) return M.CHROME;
      if (y === 0 && z === 11 && x >= 10 && x <= 14) return x % 2 ? M.CHROME : M.GUN;
    }
    return 0;
  };
}

/** Bohrer: gedrungen, Grabklauen an den Füssen, grosser Bohrer am rechten Arm, Schaufel links, Grubenlampe.
 *  Verwandlung: zweiter Bohrer statt Schaufel, die Bohrer glühen, Felsdornen wachsen aus dem Rücken. */
function driller(s: number, ult: boolean): Voxel {
  const cy = 8,
    lx = 8 + s,
    rx = 8 - s;
  // Bohrer: Kegel entlang x, Achse (y, z), Spirale aus Chrom und Leuchten
  const drill = (x: number, y: number, z: number, ay: number, az: number, x0: number, len: number, r0: number): number => {
    if (x < x0 || x > x0 + len) return 0;
    const r = r0 * (1 - (x - x0) / (len + 1)),
      d = Math.hypot(y - ay, z - az);
    if (d > r) return 0;
    const turn = (x * 2 + Math.round(((Math.atan2(z - az, y - ay) + Math.PI) / Math.PI) * 2)) % 4;
    if (x === x0) return M.GUN;
    return turn < 2 ? M.CHROME : ult ? M.P3 : M.STEEL;
  };
  return (x, y, z) => {
    for (const [cx, y0] of [
      [lx, 2],
      [rx, 11],
    ] as const) {
      if (y < y0 || y > y0 + 2) continue;
      if (z <= 1 && x >= cx - 2 && x <= cx + 3) return x === cx + 3 ? M.CHROME : z === 0 ? M.DARK : M.GUN;
      if (z >= 2 && z <= 5 && x >= cx - 1 && x <= cx + 1) return z === 4 && x === cx + 1 ? M.P3 : M.GUN;
      if (z >= 6 && z <= 7 && x >= cx - 1 && x <= cx + 1) return M.P2;
    }
    // Rumpf: gedrungene Kuppel mit Sichtschlitz, Fuge und Nieten
    const eb = ell(x, y, z, 8, cy, 11.5, 6, 5.6, 5);
    if (eb <= 1) {
      if (x >= 12 && z >= 12 && z <= 13 && Math.abs(y - cy) <= 2) return M.P3;
      if (z === 9) return M.P2;
      if (eb > 0.72 && (x + z) % 4 === 0 && z > 9) return M.CHROME;
      return z <= 9 ? M.P2 : M.P1;
    }
    // Grubenlampe
    if (box(x, y, z, 9, 11, cy - 1, cy + 1, 16, 17)) return x === 11 ? M.P3 : M.GUN;
    // Abgasrohre
    if ((y === cy - 3 || y === cy + 3) && x >= 2 && x <= 3 && z >= 10 && z <= 17) return z === 17 ? M.DARK : M.GUN;
    if (ult && (y === cy - 3 || y === cy + 3) && x >= 2 && x <= 3 && z >= 18 && z <= 19) return M.FLAME;
    // Felsdornen auf dem Rücken (Verwandlung)
    if (ult)
      for (const [a, b] of [
        [[4, cy - 2, 14], [0, cy - 4, 20]],
        [[4, cy + 2, 14], [0, cy + 4, 20]],
        [[5, cy, 15], [2, cy, 21]],
      ] as [V3, V3][])
        if (seg(x, y, z, a, b) < 1.3 - segT) return segT > 0.7 ? M.CONCRETE : M.RUST;
    // rechter Arm mit Bohrer
    if (box(x, y, z, 7, 10, 14, 16, 10, 13)) return z === 13 ? M.P1 : M.P2;
    if (box(x, y, z, 10, 12, 14, 16, 8, 11)) return M.GUN;
    const d1 = drill(x, y, z, 15, 9.5, 12, ult ? 9 : 7, ult ? 3 : 2.6);
    if (d1) return d1;
    // linker Arm: Schaufel, verwandelt ein zweiter Bohrer
    if (box(x, y, z, 7, 10, 0, 2, 10, 13)) return z === 13 ? M.P1 : M.P2;
    if (ult) {
      if (box(x, y, z, 10, 12, 0, 2, 8, 11)) return M.GUN;
      const d2 = drill(x, y, z, 1, 9.5, 12, 7, 2.6);
      if (d2) return d2;
    } else {
      if (box(x, y, z, 10, 11, 0, 2, 8, 11)) return M.GUN;
      if (box(x, y, z, 12, 14, 0, 2, 5, 10)) return x === 14 ? M.HAZARD : z === 10 ? M.GUN : M.DARK;
    }
    return 0;
  };
}

/** Bastion: breite Beine, Schildplatte links, Turmkanone rechts, Mörserrohr auf dem Rücken.
 *  Verwandlung: Stützbeine fahren aus, drei Mörserrohre, die Schildplatte wird grösser und leuchtet. */
function bastion(s: number, ult: boolean): Voxel {
  const cy = 8.5,
    lx = 8 + s,
    rx = 8 - s;
  return (x, y, z) => {
    for (const [cx, y0] of [
      [lx, 3],
      [rx, 11],
    ] as const) {
      if (y < y0 || y > y0 + 3) continue;
      if (z <= 1 && x >= cx - 3 && x <= cx + 3) return x === cx + 3 && z === 1 ? M.HAZARD : M.DARK;
      if (z >= 2 && z <= 5 && x >= cx - 1 && x <= cx + 1) return x === cx + 1 ? M.P2 : M.GUN;
      if (z === 6 && x >= cx - 2 && x <= cx + 2) return M.CHROME;
      if (z >= 7 && z <= 10 && x >= cx - 2 && x <= cx + 1) return x === cx + 1 ? M.P1 : M.P2;
    }
    // Stützbeine (Verwandlung)
    if (ult)
      for (const sd of [-1, 1]) {
        const a: V3 = [6, cy + sd * 5, 9],
          b: V3 = [1, cy + sd * 9, 0];
        if (seg(x, y, z, a, b) < 0.9) return segT > 0.85 ? M.DARK : segT < 0.15 ? M.CHROME : M.GUN;
      }
    // Rumpf: kastig, vorn Lichtleiste
    if (box(x, y, z, 4, 12, 3, 14, 10, 20)) {
      if (x === 12 && z >= 14 && z <= 15 && y >= 5 && y <= 12) return y % 2 ? M.P3 : M.GUN;
      if (z === 12) return M.P2;
      if ((y === 3 || y === 14) && z % 3 === 0) return M.CHROME;
      return x <= 5 ? M.P2 : M.P1;
    }
    // Kopf
    if (box(x, y, z, 8, 11, 7, 10, 21, 23)) {
      if (x === 11 && z === 22) return M.P3;
      return z === 23 ? M.STEEL : M.GUN;
    }
    // Mörserrohre auf dem Rücken
    for (const oy of ult ? [-3, 0, 3] : [0]) {
      if (seg(x, y, z, [4, cy + oy, 18], [2, cy + oy, ult ? 27 : 25]) < 1.6) return segT > 0.9 ? M.DARK : segT > 0.75 ? M.HAZARD : M.GUN;
    }
    // Schultern
    if (z >= 19 && z <= 21 && x >= 5 && x <= 11 && ((y >= 0 && y <= 3) || (y >= 14 && y <= 17))) return z === 21 ? M.P1 : M.P2;
    // rechter Arm: Turmkanone
    if (box(x, y, z, 7, 10, 15, 17, 13, 18)) return M.GUN;
    if (box(x, y, z, 9, 12, 14, 17, 10, 13)) return z === 13 ? M.P1 : M.P2;
    if (box(x, y, z, 13, 17, 15, 16, 11, 12)) return x === 17 ? M.P3 : M.DARK;
    // linker Arm: Schildplatte
    if (box(x, y, z, 7, 10, 0, 2, 13, 18)) return M.GUN;
    const sz0 = ult ? 4 : 6,
      sz1 = ult ? 19 : 16;
    if (x >= 11 && x <= 12 && y >= (ult ? -1 : 0) && y <= 3 && z >= sz0 && z <= sz1) {
      if (x === 12 && (z === sz0 + 2 || z === sz1 - 2)) return ult ? M.P3 : M.CHROME;
      return x === 12 ? M.P1 : M.P2;
    }
    return 0;
  };
}

/** Kryo: schlank, Kufen statt Füsse, Eiskern in der Brust, Kältetank auf dem Rücken, Frostlanze rechts.
 *  Verwandlung: Eiskristalle wachsen aus Schultern und Rücken, der Tank leuchtet. */
function cryo(s: number, ult: boolean): Voxel {
  const cy = 7,
    lx = 7 + s * 2,
    rx = 7 - s * 2;
  return (x, y, z) => {
    for (const [cx, y0] of [
      [lx, 3],
      [rx, 9],
    ] as const) {
      if (y < y0 || y > y0 + 1) continue;
      if (z === 0 && x >= cx - 3 && x <= cx + 3) return x === cx + 3 ? M.GLASS : M.CHROME;
      if (z === 1 && x >= cx - 1 && x <= cx + 1) return M.DARK;
      if (z >= 2 && z <= 6 && x >= cx - 1 && x <= cx) return z === 4 ? M.P3 : M.GUN;
      if (z >= 7 && z <= 11 && x >= cx - 1 && x <= cx + 1) return x === cx + 1 ? M.P1 : M.P2;
    }
    if (box(x, y, z, 5, 9, 3, 10, 11, 12)) return M.GUN;
    // Rumpf: nach oben breiter, Eiskern in der Brust
    if (z >= 13 && z <= 21) {
      const hw = 2.5 + (z - 13) * 0.4;
      if (Math.abs(y - cy) <= hw && x >= 4 && x <= 10) {
        if (x === 10 && Math.abs(y - cy) <= 1 && z >= 16 && z <= 18) return M.GLASS;
        if (x === 10 && Math.abs(y - cy) <= 2 && z >= 15 && z <= 19) return M.CHROME;
        if (z === 15) return M.P2;
        return M.P1;
      }
    }
    // Kopf mit Kamm
    if (box(x, y, z, 6, 9, 5, 9, 22, 24)) return x === 9 && z === 23 ? M.P3 : z === 24 && y === 7 ? M.CHROME : M.P2;
    if (box(x, y, z, 5, 8, 7, 7, 25, 25)) return M.CHROME;
    // Kältetank
    if (ell(x, y, z, 2.5, cy, 17, 1.6, 2.4, 4) <= 1) return ult || (z + y) % 3 ? M.GLASS : M.CHROME;
    // Eiskristalle (Verwandlung): Schultern und Rücken
    if (ult)
      for (const [a, b] of [
        [[6, 0, 21], [5, -2, 26]],
        [[6, 14, 21], [5, 16, 26]],
        [[3, cy - 2, 20], [-1, cy - 3, 27]],
        [[3, cy + 2, 20], [-1, cy + 3, 27]],
        [[3, cy, 21], [0, cy, 28]],
      ] as [V3, V3][])
        if (seg(x, y, z, a, b) < 1.4 - segT * 1.1) return segT > 0.6 ? M.WHITE : M.GLASS;
    // Schulterplatten
    if (z >= 20 && z <= 21 && x >= 5 && x <= 9 && (y <= 1 || y >= 13) && y >= 0 && y <= 14) return z === 21 ? M.CHROME : M.P1;
    // rechter Arm: Frostlanze
    if (box(x, y, z, 6, 8, 12, 13, 15, 19)) return M.GUN;
    if (seg(x, y, z, [8, 12.5, 15], [16, 12.5, 14]) < 0.8) return segT > 0.75 ? M.GLASS : M.CHROME;
    // linker Arm: Splitterwerfer
    if (box(x, y, z, 6, 8, 0, 1, 15, 19)) return M.GUN;
    if (box(x, y, z, 9, 12, 0, 2, 13, 15)) return x === 12 ? M.GLASS : M.P2;
    return 0;
  };
}

/** Prisma: schwebender Kristall in einem Chromring, zwei Linsenarme, Schwebedüse unten.
 *  Verwandlung: Lichtkrone aus Kristallspitzen über dem Körper, Flossen aus Licht am Ring. */
function prism(_s: number, ult: boolean): Voxel {
  const c = 8;
  return (x, y, z) => {
    // Schwebedüse
    if (z <= 5) {
      const r = Math.hypot(x - c, y - c);
      if (z <= 1 && r <= 2.2) return M.P3;
      if (r <= 1.5 + z * 0.4) return z === 5 ? M.CHROME : M.GUN;
      return 0;
    }
    // Kristallkörper: Doppelpyramide, Kanten Chrom, Kern leuchtet
    const o = Math.abs(x - c) / 4.2 + Math.abs(y - c) / 4.2 + Math.abs(z - 12.5) / 7;
    if (o <= 1) {
      if (o < 0.45) return M.P3;
      if (o > 0.86) return Math.abs(x - c) < 0.6 || Math.abs(y - c) < 0.6 ? M.CHROME : M.GLASS;
      return M.GLASS;
    }
    // Ring
    const rr = Math.hypot(x - c, y - c);
    if (Math.abs(z - 12) <= 0.6 && rr >= 6 && rr <= 7.3) return Math.round(Math.atan2(y - c, x - c) * 3) % 2 ? M.P1 : M.CHROME;
    // Lichtflossen am Ring (Verwandlung)
    if (ult && z >= 11 && z <= 13 && rr > 7.3 && rr <= 10) {
      const a = Math.atan2(y - c, x - c);
      if (Math.abs(((a * 3) / Math.PI + 6.5) % 1 - 0.5) < 0.12) return M.P3;
    }
    // Linsenarme
    for (const ay of [2, 14]) {
      if (seg(x, y, z, [c, ay, 11], [14, ay, 11]) < 0.9) return segT > 0.85 ? M.GLASS : M.P2;
      if (ell(x, y, z, 14.5, ay, 11, 1, 1.6, 1.6) <= 1) return x >= 15 ? M.GLASS : M.CHROME;
    }
    // Lichtkrone (Verwandlung)
    if (ult)
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        if (seg(x, y, z, [c + Math.cos(a) * 2, c + Math.sin(a) * 2, 18], [c + Math.cos(a) * 4, c + Math.sin(a) * 4, 25]) < 1 - segT * 0.7) return segT > 0.6 ? M.P3 : M.GLASS;
      }
    return 0;
  };
}

export const HERO: Record<MechId, HeroDef> = {
  android: { w: 15, d: 13, h: 30, ox: 0, oy: 3, uh: 30, vox: android },
  rover: { w: 21, d: 15, h: 16, ox: 0, oy: 0, uh: 16, vox: rover },
  hover: { w: 18, d: 15, h: 16, ox: 3, oy: 4, uh: 16, fly: true, slim: [0.8, 0.8, 0.86], vox: hover },
  liquid: { w: 13, d: 11, h: 28, ox: 1, oy: 2, uh: 29, bare: true, slim: [1, 1, 1], vox: silver },
  falcon: { w: 22, d: 23, h: 10, ox: 2, oy: 3, uh: 10, fly: true, vox: falcon },
  weaver: { w: 22, d: 22, h: 13, ox: 0, oy: 0, uh: 15, vox: weaver },
  breaker: { w: 20, d: 19, h: 25, ox: 0, oy: 0, uh: 28, slim: [0.85, 0.64, 0.86], vox: breaker },
  driller: { w: 22, d: 18, h: 18, ox: 2, oy: 2, uh: 22, slim: [0.82, 0.7, 0.9], vox: driller },
  bastion: { w: 18, d: 18, h: 26, ox: 0, oy: 2, uh: 28, slim: [0.85, 0.66, 0.86], vox: bastion },
  cryo: { w: 17, d: 15, h: 26, ox: 2, oy: 3, uh: 29, vox: cryo },
  prism: { w: 17, d: 17, h: 22, ox: 3, oy: 3, uh: 26, fly: true, slim: [0.8, 0.8, 0.86], vox: prism },
};
