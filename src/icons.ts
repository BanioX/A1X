// Eigene Icons als SVG statt Emojis: eine Linienstärke, eckige Enden, Farbe kommt aus CSS (currentColor).
// So sehen sie auf jedem Gerät gleich aus und passen zur Pixel-Optik.
import type { WeaponId } from './arsenal';

const P: Record<string, string> = {
  // Waffen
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
  lblade: '<path d="M4 20l5-5M9 15l11-11-2.5 8.5z"/><path d="M6 13l5 5"/>',
  spears: '<path d="M3 21L15 9M7 21l12-12M11 21l10-10"/><path d="M15 9l1-4 3 1-4 3zM19 9l1-4 2 2z"/>',
  flood: '<path d="M2 20h20"/><path d="M4 20l2-7 2 7M9 20l3-12 3 12M16 20l2-7 2 7"/>',
  // Anzeige
  shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  dash: '<path d="M3 8h9M2 12h11M3 16h9M14 6l6 6-6 6"/>',
  pool: '<ellipse cx="12" cy="17" rx="9" ry="3.5"/><path d="M12 3c2.5 3.5 3.5 5.5 3.5 7.5a3.5 3.5 0 0 1-7 0c0-2 1-4 3.5-7.5z"/>',
  credit: '<path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z"/><path d="M14.5 9.5a3 3 0 1 0 0 5"/>',
  frag: '<path d="M12 2l7 10-7 10-7-10z"/><path d="M5 12h14M12 2v20" stroke-width="1"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  ok: '<path d="M4 12.5l5 5L20 6"/>',
  play: '<path d="M7 4l12 8-12 8z"/>',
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
  reroll: '<path d="M20 8a8 8 0 0 0-14-3L4 7M4 16a8 8 0 0 0 14 3l2-2"/><path d="M4 3v4h4M20 21v-4h-4"/>',
};

export type IconId = keyof typeof P;

/** SVG-Markup eines Icons */
export function icon(id: IconId | WeaponId, cls = ''): string {
  const body = P[id] ?? P.gun;
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;
}
