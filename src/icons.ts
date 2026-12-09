// Eigene Icons als SVG statt Emojis: eine Linienstärke, eckige Enden, Farbe kommt aus CSS (currentColor).
// So sehen sie auf jedem Gerät gleich aus und passen zur Pixel-Optik.
import { EVO, isEvo, type WeaponId } from './arsenal';

const P: Record<string, string> = {
  // Waffen
  pistol: '<path d="M4 8h15v4H11l-1 3H7l1 5H4z"/><path d="M19 9h2"/>',
  slug: '<path d="M2 11h14v3H9l-2 5H4l1-5H2z"/><path d="M16 11h5v3h-5M19 9v2"/>',
  lmg: '<path d="M2 10h17v3H2zM19 11h3"/><path d="M8 13v4M5 13l-1 5h3M12 13h3v3h-3"/>',
  rifle: '<path d="M2 12l4-2h16v2H9l-3 4H3z"/><path d="M12 10V8h4v2"/>',
  sniper: '<path d="M2 13h20M5 13l-2 5h4l1-5"/><rect x="9" y="8" width="7" height="3"/><path d="M12 13v5M10 18h4"/>',
  saw: '<circle cx="12" cy="12" r="2.2"/><path d="M12 3l2 2.6 3.1-.8.3 3.2 3 1.2-1.9 2.6 1.9 2.6-3 1.2-.3 3.2-3.1-.8L12 21l-2-2.6-3.1.8-.3-3.2-3-1.2L5.5 12 3.6 9.4l3-1.2.3-3.2 3.1.8z"/>',
  shotgun: '<path d="M3 12h4M7 12l13-6M7 12h14M7 12l13 6"/><path d="M20 6h.1M21 12h.1M20 18h.1" stroke-width="3"/>',
  plasma: '<circle cx="12" cy="12" r="3.6" fill="currentColor"/><circle cx="12" cy="12" r="8" stroke-dasharray="3 2.4"/>',
  gatling: '<path d="M3 8h14M3 12h17M3 16h14M17 5v14M20 10v4"/>',
  rocket: '<path d="M14 4h6v6l-8.5 8.5-6-6z"/><path d="M8.5 15.5L4 20M5.5 12.5l-2 2M11.5 18.5l-2 2"/>',
  rail: '<path d="M2 8h20M2 16h20M5 12h3l2-3 3 6 2-3h4"/>',
  grenade: '<circle cx="11" cy="14" r="6"/><path d="M11 8V5h4M15 5l3-2"/>',
  shock: '<circle cx="12" cy="12" r="2"/><path d="M6.3 7.5a7 7 0 0 0 0 9M17.7 7.5a7 7 0 0 1 0 9M3.5 5a11 11 0 0 0 0 14M20.5 5a11 11 0 0 1 0 14"/>',
  acid: '<path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/><circle cx="10" cy="15" r="1.6"/>',
  tesla: '<path d="M13 2L5 14h6l-2 8 10-13h-6l2-7z"/>',
  blades: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10C11 6 13 3 17 2M14 12.6c3.8 1.5 5 4.7 3.6 8.3M10.2 13.2c-3 2.6-6.4 2.5-8.6-.6"/>',
  orbital: '<path d="M8 3h8v4H8zM4 5h4M16 5h4M12 7v9"/><path d="M8 22l4-6 4 6M6 22h12"/>',
  mines: '<circle cx="12" cy="13" r="5"/><path d="M12 3v3M12 20v1M3 13h3M18 13h3M5.6 6.6l2 2M18.4 6.6l-2 2"/><circle cx="12" cy="13" r="1" fill="currentColor"/>',
  emp: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  swarm: '<path d="M4 9l3-5 3 5zM14 7l3-5 3 5zM9 20l3-5 3 5z"/>',
  needle: '<path d="M4 20l10-10M9 21l9-9M3 15l9-9"/><circle cx="16.5" cy="7.5" r="2"/><circle cx="20" cy="11.5" r="1.3"/><circle cx="12.5" cy="4" r="1.3"/>',
  gust: '<path d="M3 4h18M5 8.5h13M7 13h9M9 17h5M11 21h2"/>',
  carpet: '<path d="M2 3h20"/><circle cx="6" cy="9" r="2.2"/><circle cx="12" cy="13.5" r="2.2"/><circle cx="18" cy="18" r="2.2"/>',
  net: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke-width="1.2"/>',
  brood: '<ellipse cx="7.5" cy="14" rx="3.5" ry="4.5"/><ellipse cx="16.5" cy="12" rx="3.5" ry="4.5"/><path d="M3 20.5h18M7.5 9.5V7M16.5 7.5V5"/>',
  venom: '<path d="M3 21L16 8"/><path d="M16 8l5-5-1.5 6.5z"/><path d="M7 6c1.6 2.3 2.4 3.6 2.4 4.6a2.4 2.4 0 0 1-4.8 0c0-1 .8-2.3 2.4-4.6z"/>',
  hammer: '<path d="M3 6h12v7H3z"/><path d="M15 8h5v3h-5M9 13v8M6 21h6"/>',
  anchor: '<circle cx="12" cy="4.5" r="2"/><path d="M12 6.5V21M7.5 10h9M4 13.5c.8 4.5 4 7.5 8 7.5s7.2-3 8-7.5"/>',
  meteor: '<circle cx="15" cy="15" r="5"/><path d="M3 3l7.5 7.5M6.5 2l5.5 5.5M2 6.5l5.5 5.5"/>',
  drill: '<path d="M2 9h7v6H2z"/><path d="M9 8l13 4-13 4z"/><path d="M12.5 9l1.5 6M16 10l1 4"/>',
  spike: '<path d="M2 21h20"/><path d="M4 21l3-10 3 10M9.5 21L13 5l3.5 16M16 21l2.5-7 2.5 7"/>',
  tmine: '<path d="M2 12h20"/><path d="M3 17h9l4-4"/><path d="M13 12a4 4 0 0 1 8 0"/><path d="M17 4v3"/>',
  turret: '<path d="M5 21l4-6h6l4 6M12 15v6"/><rect x="7" y="8" width="8" height="7"/><path d="M15 10.5h7"/>',
  mortar: '<path d="M4 21h16M8 21l2-5"/><path d="M9 16l8-12 3 2-8 12z"/>',
  wall: '<rect x="3" y="5" width="18" height="14"/><path d="M3 12h18M9 5v7M15 12v7"/>',
  frost: '<path d="M2 22L14 10"/><path d="M14 10l7-7M16 4.5l3.5 3.5M5.5 16l2.5 2.5"/>',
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
  // Bannkreis: Silvers Schild, ein Kreis mit Zeichen
  ward: '<circle cx="12" cy="12" r="9.5"/><path d="M12 4.5l6.5 11.2h-13z"/><circle cx="12" cy="12.3" r="1.8"/>',
  credit: '<path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z"/><path d="M14.5 9.5a3 3 0 1 0 0 5"/>',
  frag: '<path d="M12 2l7 10-7 10-7-10z"/><path d="M5 12h14M12 2v20" stroke-width="1"/>',
  // Bauplan: Blatt mit Eselsohr und Linien
  bp: '<path d="M4 3h11l5 5v13H4z"/><path d="M15 3v5h5M8 11h8M8 15h8M8 19h4" stroke-width="1.4"/>',
  // Duell: zwei gekreuzte Klingen
  duel: '<path d="M4 4l12 12M20 4L8 16"/><path d="M14 18l4-4M10 18l-4-4M5 21l3-3M19 21l-3-3"/>',
  // Chip mit Beinchen
  chip: '<rect x="7" y="7" width="10" height="10"/><path d="M10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  gift: '<rect x="4" y="10" width="16" height="11"/><path d="M3 7h18v3H3zM12 7v14"/><path d="M12 7C10 3.5 6.5 3.5 6.5 5.5S10 7 12 7c2 0 5.5 0.5 5.5-1.5S14 3.5 12 7" stroke-width="1.4"/>',
  ok: '<path d="M4 12.5l5 5L20 6"/>',
  play: '<path d="M7 4l12 8-12 8z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  mech: '<path d="M8 3h8v6H8zM6 9h12v7H6zM8 16l-2 5M16 16l2 5M18 11h4"/>',
  gun: '<path d="M2 10h16v4H2zM18 11h4M6 14l-1 6h4l1-6"/>',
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
  // Verschmelzung: Bild der Grundwaffe mit Funken oben rechts
  const evo = isEvo(id as WeaponId) ? EVO[id as keyof typeof EVO] : null;
  const body = evo ? `${P[evo.a] ?? P.gun}<path d="M20 .5l1.1 2.4 2.4 1.1-2.4 1.1L20 7.5l-1.1-2.4-2.4-1.1 2.4-1.1z" fill="currentColor" stroke-width="0.6"/>` : (P[id] ?? P.gun);
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;
}
