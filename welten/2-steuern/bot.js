// Verbindet Gehirn und Welt 2: Was sieht der Bot, und was heißen seine zwei Ausgaben?
import * as W from './welt.js';
import { DECKEN_HOEHE } from '../1-seite/welt.js';
import { sieht as siehtWelt1 } from '../1-seite/bot.js';
import { denke } from '../../gehirn/netz.js';

// ── Stellschrauben ──
export const MAX_FLUGZEIT = 300;     // s Spielzeit je Flug. Größer: sehr gute Bots dürfen weiter kommen, Training dauert länger.
export const HINDERNISSE_VORAUS = 2; // so viele der nächsten Hindernisse sieht der Bot. Mehr: plant weiter voraus, aber mehr Eingaben.
export const ZAHL_EINGABEN = 5 + 1 + 3 * HINDERNISSE_VORAUS;
export const ZAHL_AUSGABEN = 2;      // festhalten? einziehen?
export const EINGABE_NAMEN = ['Höhe', 'Tempo vorn', 'Tempo hoch', 'am Seil', 'Anker voraus', 'Seillänge',
  ...Array.from({ length: HINDERNISSE_VORAUS }, (_, i) => [`Hind. ${i + 1} voraus`, `Hind. ${i + 1} frei ab`, `Hind. ${i + 1} frei bis`]).flat()];
export const AUSGABE_NAMEN = ['festhalten?', 'einziehen?'];

// Was der Bot sieht: die 5 Zahlen aus Welt 1, die Seillänge und je Hindernis voraus drei Zahlen:
// wie weit voraus (60 m → 1), und wo der freie Raum beginnt und endet (0 = Lava, 1 = Decke).
// Beispiel: Stacheln 15 m voraus mit Spitzen bei 25 m → 0,25 · frei ab 0 · frei bis 0,63.
export function sieht(z, welt) {
  const zahlen = [...siehtWelt1(z, welt), z.anker !== null ? z.seilLaenge / W.SEIL_MAX : 0];
  const voraus = welt.hindernisse.filter((h) => h.x + W.HINDERNIS_BREITE / 2 + W.BOT_RADIUS > z.x).slice(0, HINDERNISSE_VORAUS);
  for (let i = 0; i < HINDERNISSE_VORAUS; i++) {
    const h = voraus[i];
    if (!h) { zahlen.push(1, 0, 1); continue; } // kein Hindernis mehr: weit voraus, alles frei
    const frei = h.art === 'stacheln' ? [0, h.bis] : [h.bis, DECKEN_HOEHE];
    zahlen.push((h.x - z.x) / 60, frei[0] / DECKEN_HOEHE, frei[1] / DECKEN_HOEHE);
  }
  return zahlen;
}

// Die zwei Entscheidungen: Ausgabe 1 größer als 0 heißt festhalten, Ausgabe 2 größer als 0 heißt einziehen.
export function entscheidet(gehirn, z, welt) {
  const [a, b] = denke(gehirn, sieht(z, welt));
  return { festhalten: a > 0, einziehen: b > 0 };
}

export function schritt(gehirn, z, welt) {
  const e = entscheidet(gehirn, z, welt);
  return W.schritt(z, welt, e.festhalten, e.einziehen ? -1 : 0);
}

// Ein ganzer Flug ohne Anzeige. Ergebnis: der Endzustand.
export function fliege(gehirn, welt) {
  let z = W.startZustand();
  while (!z.ende && z.zeit < MAX_FLUGZEIT) z = schritt(gehirn, z, welt);
  return z;
}
