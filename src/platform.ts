// Plattform-Schicht: Das Spiel spricht nur mit dieser Schnittstelle. Je Ziel gibt es einen Adapter:
//  web     : Browser/PWA (jetzt), Käufe noch aus
//  steam   : Electron-Hülle mit steamworks-ffi-node oder steamworks.js; die Hülle setzt window.a1xHost
//  android : Capacitor mit Google Play Billing (z. B. über RevenueCat)
//  ios     : Capacitor mit App-Store-Käufen
// So bleibt game.ts frei von Plattform-Code, und Crossplay-Speicherstände haben ein Format.
import { grant } from './store';

export type PlatformId = 'web' | 'steam' | 'android' | 'ios' | 'itch';

export interface Platform {
  id: PlatformId;
  /** Kauf starten; true = gekauft. Berechtigungen kommen über grant() */
  buy(product: string): Promise<boolean>;
  /** Käufe wiederherstellen (Pflicht im App Store) */
  restore(): Promise<void>;
  /** Erfolg melden (Steam-Errungenschaften, Play Games, Game Center) */
  achieve(id: string): void;
  /** Speicherstand in die Cloud (Steam Cloud oder eigenes Konto später) */
  cloudSave(data: string): Promise<void>;
}

/** Was eine Desktop- oder App-Hülle bereitstellt. Fehlt sie, läuft das Spiel als Web-Version. */
interface Host {
  platform: PlatformId;
  buy?(product: string): Promise<boolean>;
  owned?(): Promise<string[]>;
  achieve?(id: string): void;
  cloudSave?(data: string): Promise<void>;
}

const web: Platform = {
  id: 'web',
  buy: async () => false,
  restore: async () => undefined,
  achieve: () => undefined,
  cloudSave: async () => undefined,
};

function fromHost(h: Host): Platform {
  return {
    id: h.platform,
    buy: async (p) => (h.buy ? h.buy(p) : false),
    restore: async () => {
      if (h.owned) grant(await h.owned());
    },
    achieve: (id) => h.achieve?.(id),
    cloudSave: async (d) => h.cloudSave?.(d),
  };
}

export const platform: Platform = (() => {
  const h = (window as unknown as { a1xHost?: Host }).a1xHost;
  return h ? fromHost(h) : web;
})();

/** Beim Start: Berechtigungen von der Plattform holen */
export function initPlatform(): void {
  void platform.restore().catch(() => undefined);
}
