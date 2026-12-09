// Ereignisse im Lauf: Dinge im Sektor, in die du hineinfliegst oder nicht. Keine Pause, keine Auswahlfenster.
// Bleibst du kurz im Ring, löst es aus. Welche Sektoren eins haben, hängt vom Startwert ab (Tageslauf für alle gleich).
import type { RGB } from './models';

export type EventKind = 'shrine' | 'altar' | 'trader' | 'cache';

export interface EventDef {
  name: string;
  info: string;
  c: RGB;
  /** Gewicht bei der Auswahl */
  w: number;
}

export const EVENTS: Record<EventKind, EventDef> = {
  shrine: { name: 'Kraftschrein', info: 'kurz im Ring bleiben: ein Segen für diesen Lauf', c: [110, 230, 255], w: 35 },
  altar: { name: 'Fluch-Altar', info: 'ruft eine Elite-Truppe, dafür nach dem Sektor ein epischer Fund', c: [255, 70, 60], w: 25 },
  trader: { name: 'Händler-Drohne', info: 'über ein Feld fliegen und kaufen, mit Credits', c: [255, 194, 58], w: 25 },
  cache: { name: 'Zeitschloss', info: 'zusätzliche Kisten, die sich nach kurzer Zeit selbst zerstören', c: [190, 120, 255], w: 15 },
};
export const EVENT_IDS = Object.keys(EVENTS) as EventKind[];

/**
 * Häufigkeit und Werte: ab Sektor from (Index), Chance je normalem Sektor, Sekunden im Ring, Ringgrösse.
 * altar: Elite-Truppe (Anzahl), cache: Kisten und Sekunden bis zur Selbstzerstörung, trader: Preisanstieg je Sektor.
 */
export const EVENT = {
  from: 2,
  chance: 0.35,
  hold: 0.8,
  r: 13,
  altar: { n: [3, 5] as [number, number], frags: 2 },
  cache: { n: [3, 5] as [number, number], t: 30 },
  trader: { rise: 0.06 },
};

/** Segen des Kraftschreins */
export type Bless = 'stars' | 'mod' | 'over' | 'gun';
export const BLESS: Record<Bless, { name: string; info: string }> = {
  stars: { name: 'Waffensegen', info: '+1 Stern für alle ausgerüsteten Waffen' },
  mod: { name: 'Modulsegen', info: 'ein Modul sofort' },
  over: { name: 'Kampfsegen', info: 'volle Reparatur und Overdrive' },
  gun: { name: 'Fundsegen', info: 'zwei Waffenfunde' },
};
export const BLESS_IDS = Object.keys(BLESS) as Bless[];

/** Waren der Händler-Drohne: Grundpreis in Credits (steigt mit der Tiefe) */
export type Ware = 'star' | 'repair' | 'core' | 'gun' | 'frag';
export const WARES: Record<Ware, { name: string; price: number }> = {
  star: { name: 'Waffenkern', price: 350 },
  repair: { name: 'Reparatur', price: 250 },
  core: { name: 'Modul-Kern', price: 700 },
  gun: { name: 'Waffenfund', price: 500 },
  frag: { name: 'Fragment', price: 900 },
};
export const WARE_IDS = Object.keys(WARES) as Ware[];
export const warePrice = (w: Ware, room: number): number => Math.round((WARES[w].price * (1 + EVENT.trader.rise * room)) / 10) * 10;
