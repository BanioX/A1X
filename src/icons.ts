// Eigene Icons als SVG statt Emojis: eine Linienstärke, eckige Enden, Farbe kommt aus CSS (currentColor).
// So sehen sie auf jedem Gerät gleich aus und passen zur Pixel-Optik.
import { EVO, isEvo, type WeaponId } from './arsenal';

const P: Record<string, string> = {
  // Bordgeschütze: Gehäuse links am Rumpf, Mündung nach rechts. Keine Griffe, keine Schäfte.
  pistol: '<path d="M2 9h7v6H2zM9 12h2.5"/><ellipse cx="13.5" cy="12" rx="1.6" ry="4.2"/><path d="M17.5 12h1.5M21.5 12h.5"/>',
  slug: '<path d="M2 7.5h8v9H2zM10 9.5h5.5v5H10z"/><rect x="18.5" y="10.5" width="3" height="3" fill="currentColor"/>',
  lmg: '<path d="M2 9h7v6H2zM9 12h4M13 9.5v5"/><path d="M16 8.5l2-.8M16 12h2M16 15.5l2 .8M20.5 6.8l1.2-.5M21 12h1M20.5 17.2l1.2 .5"/>',
  rifle: '<path d="M2 9.5h4v5H2zM6 12h16"/><path d="M9.5 8v8M13.5 8v8M17.5 8v8"/>',
  sniper: '<path d="M2 9.5h4v5H2zM6 12h2.5M15.5 12H22M19.5 9.5v5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 12h.1" stroke-width="2.4"/>',
  saw: '<path d="M2 9h6v6H2zM8 10l5-4M8 14l5 4"/><path d="M13.5 5c7 3 7 11 0 14 3-4 3-10 0-14z"/>',
  shotgun: '<path d="M2 10h6v4H2zM8 10l5-3.5v11L8 14"/><path d="M16 7l1.5-.8M16.5 12h1.5M16 17l1.5 .8M20 4.8l1.4-.7M20.5 9.5l1.5-.4M20.5 14.5l1.5 .4M20 19.2l1.4 .7"/>',
  plasma: '<path d="M2 9h6v6H2zM8 9.5h6M8 14.5h6"/><circle cx="18.5" cy="12" r="3.2" fill="currentColor"/>',
  gatling: '<path d="M2 10h6v4H2zM8 12h2.5"/><circle cx="16.5" cy="12" r="5.5"/><path d="M16.5 9h.1M13.9 13.5h.1M19.1 13.5h.1" stroke-width="2.6"/>',
  rocket: '<path d="M2 8h8v8H2zM10 12h2.5"/><path d="M13.5 9.5h4.5l4 2.5-4 2.5h-4.5z"/><path d="M15.5 9.5V7.5M15.5 14.5v2"/>',
  rail: '<path d="M2 8h4v8H2zM6 9h16M6 15h16M9.5 9v6"/><rect x="13" y="11" width="5" height="2" fill="currentColor"/>',
  // Systeme
  grenade: '<rect x="3" y="7.5" width="14" height="9" rx="4.5"/><path d="M10 7.5v9"/><path d="M20 9l2-1.5M20.5 12H23M20 15l2 1.5"/>',
  shock: '<circle cx="12" cy="12" r="2"/><path d="M6.3 7.5a7 7 0 0 0 0 9M17.7 7.5a7 7 0 0 1 0 9M3.5 5a11 11 0 0 0 0 14M20.5 5a11 11 0 0 1 0 14"/>',
  acid: '<path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/><circle cx="10" cy="15" r="1.6"/>',
  tesla: '<path d="M13 2L5 14h6l-2 8 10-13h-6l2-7z"/>',
  blades: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10C11 6 13 3 17 2M14 12.6c3.8 1.5 5 4.7 3.6 8.3M10.2 13.2c-3 2.6-6.4 2.5-8.6-.6"/>',
  orbital: '<path d="M8 2.5h8v4H8zM3 4.5h5M16 4.5h5M12 6.5v6"/><circle cx="12" cy="17.5" r="4"/><path d="M12 17.5h.1" stroke-width="2.4"/>',
  mines: '<circle cx="12" cy="13" r="5"/><path d="M12 3v3M12 20v1M3 13h3M18 13h3M5.6 6.6l2 2M18.4 6.6l-2 2"/><circle cx="12" cy="13" r="1" fill="currentColor"/>',
  emp: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  swarm: '<path d="M4 9l3-5 3 5zM14 7l3-5 3 5zM9 20l3-5 3 5z"/>',
  needle: '<path d="M4 20l10-10M9 21l9-9M3 15l9-9"/><circle cx="16.5" cy="7.5" r="2"/><circle cx="20" cy="11.5" r="1.3"/><circle cx="12.5" cy="4" r="1.3"/>',
  gust: '<circle cx="12" cy="12" r="1.7" fill="currentColor"/><path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5M12 17.5A5.5 5.5 0 0 1 6.5 12"/><path d="M12 2.5A9.5 9.5 0 0 0 2.5 12M12 21.5a9.5 9.5 0 0 0 9.5-9.5"/>',
  carpet: '<path d="M1.5 12h2.5M8 12h2.5M15 12h1.5"/><circle cx="6" cy="12" r="2"/><circle cx="12.7" cy="12" r="2.3"/><circle cx="19.3" cy="12" r="2.8"/>',
  net: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke-width="1.2"/>',
  brood: '<ellipse cx="7.5" cy="14.5" rx="3.5" ry="5"/><ellipse cx="16.5" cy="10" rx="3.5" ry="5"/><path d="M5.5 13.5l2 1.5 2-1.5M14.5 9l2 1.5 2-1.5"/>',
  venom: '<path d="M3 21L16 8"/><path d="M16 8l5-5-1.5 6.5z"/><path d="M7 6c1.6 2.3 2.4 3.6 2.4 4.6a2.4 2.4 0 0 1-4.8 0c0-1 .8-2.3 2.4-4.6z"/>',
  hammer: '<path d="M2 7h5v10H2zM7 7l13 5-13 5"/><path d="M7 12h6M22 8v8"/>',
  anchor: '<path d="M6 10h10M16 6l6 4-6 4z"/><path d="M12 7l-3 3 3 3"/><path d="M6 10c-4 0-4 5 0 5h3c3 0 3 4.5 0 4.5H5"/>',
  meteor: '<circle cx="15" cy="15" r="5"/><path d="M3 3l7.5 7.5M6.5 2l5.5 5.5M2 6.5l5.5 5.5"/>',
  drill: '<path d="M2 9h7v6H2z"/><path d="M9 8l13 4-13 4z"/><path d="M12.5 9l1.5 6M16 10l1 4"/>',
  spike: '<path d="M4.5 13l2 4-2 4-2-4zM11.5 8l2.5 6.5-2.5 6.5L9 14.5zM19 2l3 9.5-3 9.5-3-9.5z"/>',
  tmine: '<path d="M2 12h20"/><path d="M3 17h9l4-4"/><path d="M13 12a4 4 0 0 1 8 0"/><path d="M17 4v3"/>',
  turret: '<rect x="8" y="8" width="8" height="8"/><path d="M2 8.5h4v7H2zM6 12h2M16 12h6M20 10v4"/>',
  mortar: '<circle cx="7.5" cy="16.5" r="4.5"/><path d="M10.5 13l7-9.5 3 2.3-7 9.5z"/><path d="M7.5 16.5h.1" stroke-width="2.6"/>',
  wall: '<path d="M9 2.5h6M9 21.5h6M12 2.5v19"/><path d="M7.5 6v12M16.5 6v12" stroke-dasharray="2.4 2"/>',
  frost: '<path d="M2 9.5h5v5H2zM7 12h7"/><path d="M18 7v10M13.7 9.5l8.6 5M13.7 14.5l8.6-5"/>',
  shard: '<path d="M3 12h3M6 12l15-7M6 12h15M6 12l15 7"/>',
  cold: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
  beam: '<rect x="2" y="9" width="6" height="6"/><path d="M8 12h14M14 8.5h7M14 15.5h7"/>',
  mirror: '<path d="M12 3l6 9-6 9-6-9z"/><path d="M2 6l10 6 10-6"/>',
  lens: '<ellipse cx="9" cy="12" rx="2.5" ry="8"/><path d="M2 7h7M2 17h7M11.5 7L21 12l-9.5 5"/>',
  // Begleiter
  collector: '<circle cx="12" cy="9" r="4"/><path d="M5 9h3M16 9h3M9 13l-3 5M15 13l3 5M6 18h3M15 18h3"/><path d="M12 17v4" stroke-dasharray="1.5 1.5"/>',
  decoy: '<path d="M8 3h8v5H8zM6 8h12v6H6zM8 14l-2 5M16 14l2 5" stroke-dasharray="2.2 1.6"/><circle cx="12" cy="11" r="1.4" fill="currentColor"/>',
  disrupt: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke-width="1.2"/>',
  pulse: '<path d="M2 12h4l2-5 3 10 3-14 3 13 2-4h3"/>',
  hook: '<path d="M12 2v10"/><path d="M12 12a5 5 0 1 0 5 5"/><path d="M17 17l3-3M17 17h4"/>',
  frostbot: '<circle cx="12" cy="12" r="4"/><path d="M12 2v6M12 16v6M3.3 7l5.2 3M15.5 14l5.2 3M3.3 17l5.2-3M15.5 10l5.2-3"/>',
  // Anzeige
  ult: '<path d="M12 2l6.5 7L12 22 5.5 9z"/><path d="M5.5 9h13M12 2v20" stroke-width="1.1"/><path d="M1.5 6l2.5 1M22.5 6L20 7M1.5 14l2.5-1M22.5 14L20 13"/>',
  relic: '<path d="M12 2l8 5v10l-8 5-8-5V7z"/><path d="M12 7l3.5 5-3.5 5-3.5-5z"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  dash: '<path d="M3 8h9M2 12h11M3 16h9M14 6l6 6-6 6"/>',
  credit: '<path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z"/><path d="M14.5 9.5a3 3 0 1 0 0 5"/>',
  frag: '<path d="M12 2l7 10-7 10-7-10z"/><path d="M5 12h14M12 2v20" stroke-width="1"/>',
  // Bauplan: Blatt mit Eselsohr und Linien
  bp: '<path d="M4 3h11l5 5v13H4z"/><path d="M15 3v5h5M8 11h8M8 15h8M8 19h4" stroke-width="1.4"/>',
  // Duell: zwei gekreuzte Klingen
  duel: '<path d="M4 4l12 12M20 4L8 16"/><path d="M14 18l4-4M10 18l-4-4M5 21l3-3M19 21l-3-3"/>',
  // Chip mit Beinchen
  chip: '<rect x="7" y="7" width="10" height="10"/><path d="M10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  ok: '<path d="M4 12.5l5 5L20 6"/>',
  play: '<path d="M7 4l12 8-12 8z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  mech: '<path d="M8 3h8v6H8zM6 9h12v7H6zM8 16l-2 5M16 16l2 5M18 11h4"/>',
  gun: '<path d="M2 8h8v8H2zM10 10.5h8v3h-8zM18 12h2M22 9v6"/>',
  // Systeme: Kern mit drei Trabanten
  sys: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="1.7"/><circle cx="5" cy="17" r="1.7"/><circle cx="19" cy="17" r="1.7"/><path d="M12 6.5V9M6.8 15.8l2.4-1.5M17.2 15.8l-2.4-1.5" stroke-width="1.2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
  pilot: '<path d="M4 20c0-4 3.5-7 8-7s8 3 8 7"/><path d="M7 9a5 5 0 0 1 10 0v2H7z"/><path d="M9 11h6"/>',
  star: '<path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
  bolt: '<path d="M13 2L5 14h6l-2 8 10-13h-6l2-7z"/>',
  skull: '<path d="M5 11a7 7 0 0 1 14 0v4h-3v4H8v-4H5z"/><circle cx="9.5" cy="11" r="1.4" fill="currentColor"/><circle cx="14.5" cy="11" r="1.4" fill="currentColor"/>',
  cal: '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  paint: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',
  sliders: '<path d="M3 6h11M18 6h3M3 12h3M10 12h11M3 18h13M20 18h1"/><rect x="14" y="4" width="4" height="4"/><rect x="6" y="10" width="4" height="4"/><rect x="16" y="16" width="4" height="4"/>',
  reroll: '<path d="M20 8a8 8 0 0 0-14-3L4 7M4 16a8 8 0 0 0 14 3l2-2"/><path d="M4 3v4h4M20 21v-4h-4"/>',
  // Titel und Startseite
  home: '<path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 9.5V20h4.5v-6h4v6h4.5V9.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10.5V17"/><path d="M12 7v.4" stroke-width="2.4"/>',
  back: '<path d="M10 5l-7 7 7 7M3 12h18"/>',
};

export type IconId = keyof typeof P;

/** SVG-Markup eines Icons */
export function icon(id: IconId | WeaponId, cls = ''): string {
  // Durchbruch: Bild der Ausgangswaffe mit Funken oben rechts
  const evo = isEvo(id as WeaponId) ? EVO[id as keyof typeof EVO] : null;
  const body = evo ? `${P[evo.a] ?? P.gun}<path d="M20 .5l1.1 2.4 2.4 1.1-2.4 1.1L20 7.5l-1.1-2.4-2.4-1.1 2.4-1.1z" fill="currentColor" stroke-width="0.6"/>` : (P[id] ?? P.gun);
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;
}
