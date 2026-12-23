// Welt 2: wie Welt 1, aber das Seil lässt sich einziehen (und zum Ausprobieren nachlassen).
// Neue Entscheidung: der Schaukeltrick. Unten einziehen macht schneller, wie auf der Schaukel.
// Alles andere (Anker, Lava, Nachladezeit, Geduld) kommt unverändert aus Welt 1.
import * as W1 from '../1-seite/welt.js';

// ── Stellschrauben ──
export const SEIL_TEMPO = 4;     // m/s, so schnell wird das Seil kürzer (oder länger). Größer: stärkerer Schaukeltrick, aber schwerer zu dosieren.
export const SEIL_MIN = 2;       // m, kürzer geht das Seil nicht.
export const SEIL_MAX = 40;      // m, länger lässt es sich nicht nachlassen (so tief ist die Lava unter der Decke).

export const baueWelt = (startwert, { seilTempo = SEIL_TEMPO, ...rest } = {}) => ({ ...W1.baueWelt(startwert, rest), seilTempo });
export const startZustand = W1.startZustand;

// Reine Physik: Seillänge von alt auf neu ändern. Das Seil zieht genau zum Anker hin,
// darum bleibt der Drehschwung (Tempo quer zum Seil × Seillänge) gleich:
// 20 m Seil mit 10 m/s quer, eingezogen auf 16 m → 10 × 20 / 16 = 12,5 m/s.
// Beim Nachlassen bleibt das Seil straff (wie eine Winde), sonst fiele der Bot frei und das Seil finge ihn mit einem Ruck ab.
// Ist das Seil gerade locker (Bot näher am Anker als das Seil lang), ändert sich nur die Länge.
export function aendereSeil(k, anker, alt, neu) {
  const dx = k.x - anker.x, dy = k.y - anker.y;
  const abstand = Math.hypot(dx, dy);
  if (abstand < Math.min(alt, neu) - 1e-6 || abstand === 0) return k;
  const nx = dx / abstand, ny = dy / abstand;      // Richtung vom Anker zum Bot
  const radial = k.vx * nx + k.vy * ny;            // Tempo entlang des Seils
  const quer = -k.vx * ny + k.vy * nx;             // Tempo quer zum Seil: das Pendeln
  const querNeu = (quer * abstand) / neu;
  const radialNeu = Math.min(radial, 0);           // nach außen geht nicht, das Seil hält
  return {
    x: anker.x + nx * neu, y: anker.y + ny * neu,
    vx: radialNeu * nx - querNeu * ny,
    vy: radialNeu * ny + querNeu * nx,
  };
}

// Ein Zeitschritt. seil: -1 = einziehen, 0 = nichts, +1 = nachlassen.
export function schritt(z, welt, festhalten, seil = 0) {
  let zz = z;
  if (seil !== 0 && !z.ende && z.anker !== null && festhalten) {
    const neu = Math.min(SEIL_MAX, Math.max(SEIL_MIN, z.seilLaenge + seil * welt.seilTempo * W1.ZEITSCHRITT));
    zz = { ...z, ...aendereSeil(z, welt.anker[z.anker], z.seilLaenge, neu), seilLaenge: neu };
  }
  return W1.schritt(zz, welt, festhalten);
}
