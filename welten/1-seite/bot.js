// Verbindet Gehirn und Welt 1: Was sieht der Bot, und was heißt seine Ausgabe?
import * as W from './welt.js';
import { denke } from '../../gehirn/netz.js';

// ── Stellschrauben ──
export const MAX_FLUGZEIT = 120; // s Spielzeit je Flug. Größer: sehr gute Bots dürfen weiter kommen, Training dauert länger.
export const ZAHL_EINGABEN = 5;

// Was der Bot sieht: 5 Zahlen, grob auf den Bereich −1 bis +1 gebracht, damit keine Eingabe alle anderen übertönt.
export function sieht(z, welt) {
  const i = z.anker !== null ? z.anker : W.naechsterAnker(welt, z.x);
  const ankerX = i >= 0 ? welt.anker[i].x : z.x + W.ANKER_ABSTAND_MAX;
  return [
    z.y / W.DECKEN_HOEHE,                     // Höhe: 0 = Lava, 1 = Decke
    z.vx / 20,                                // Tempo nach vorn (20 m/s → 1)
    z.vy / 20,                                // Tempo nach oben (negativ = fällt)
    z.anker !== null ? 1 : 0,                 // hängt am Seil?
    (ankerX - z.x) / W.ANKER_ABSTAND_MAX,     // Anker waagrecht voraus (+) oder schon hinter ihm (−)
  ];
}

// Die einzige Entscheidung: Ausgabe größer als 0 heißt festhalten.
export const haeltFest = (gehirn, z, welt) => denke(gehirn, sieht(z, welt))[0] > 0;

// Ein ganzer Flug ohne Anzeige. Ergebnis: der Endzustand (Weite, Grund des Endes).
export function fliege(gehirn, welt) {
  let z = W.startZustand();
  while (!z.ende && z.zeit < MAX_FLUGZEIT) z = W.schritt(z, welt, haeltFest(gehirn, z, welt));
  return z;
}
