// Welt 2: wie Welt 1, dazu zwei Neuerungen, je abschaltbar:
//  1. Das Seil lässt sich einziehen (und zum Ausprobieren nachlassen). Unten einziehen macht schneller, wie auf der Schaukel.
//  2. Hindernisse: Stacheln hängen von der Decke, Säulen ragen aus der Lava. Wer sie berührt, ist raus.
// Zielkonflikt: Einziehen bringt Schwung und Höhe, aber oben hängen die Stacheln.
// Anker, Lava, Nachladezeit und Geduld kommen unverändert aus Welt 1.
import * as W1 from '../1-seite/welt.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';

// ── Stellschrauben ──
export const SEIL_TEMPO = 4;               // m/s, so schnell wird das Seil kürzer (oder länger). Größer: stärkerer Schaukeltrick, aber schwerer zu dosieren.
export const SEIL_MIN = 2;                 // m, kürzer geht das Seil nicht.
export const SEIL_MAX = 40;                // m, länger lässt es sich nicht nachlassen (so tief ist die Lava unter der Decke).
export const EINZIEH_WECHSEL = 0.05;    // s: so lange gilt eine Entscheidung „einziehen oder nicht“ mindestens, bevor sie wechseln darf (Florian, 23.12.: höchstens 10 Tastendrücke pro Sekunde wie ein Mensch). 0 = Bots können 120-mal pro Sekunde wechseln und das Einziehen beliebig fein dosieren.
export const HINDERNIS_ABSTAND_MIN = 30;   // m zwischen zwei Hindernissen. Kleiner: dichter, schwerer.
export const HINDERNIS_ABSTAND_MAX = 60;   // m
export const HINDERNIS_LAENGE_MIN = 5;     // m, so weit ragt ein Hindernis mindestens in den Raum (von oben oder unten).
export const HINDERNIS_LAENGE_MAX = 20;    // m. Größer: engere Durchgänge. Bei 40 m Raumhöhe bleiben immer mindestens 20 m frei.
export const HINDERNIS_BREITE = 3;         // m
export const ERSTES_HINDERNIS = 40;        // m rechts vom Start, damit der erste Schwung frei ist.
export const BOT_RADIUS = 0.5;             // m, so dick ist die Spinne beim Anstoßen.

// Baut Anker (genau wie Welt 1) und Hindernisse. Gleicher Startwert = gleiche Welt.
// Hindernisse abwechselnd oben (Stacheln) und unten (Säule). bis = Höhe der Spitze in m über der Lava.
export function baueWelt(startwert, { seilTempo = SEIL_TEMPO, einziehen = true, hindernisse = true, einziehWechsel = EINZIEH_WECHSEL, ...rest } = {}) {
  const welt = { ...W1.baueWelt(startwert, rest), seilTempo, einziehen, einziehWechsel, hindernisse: [] };
  if (!hindernisse) return welt;
  const zufall = zufallsQuelle(startwert + 1000); // eigener Zufall, damit die Anker gleich bleiben wie in Welt 1
  const zwischen = (a, b) => a + zufall() * (b - a);
  let oben = true;
  for (let x = ERSTES_HINDERNIS; x < W1.WELT_LAENGE; x += zwischen(HINDERNIS_ABSTAND_MIN, HINDERNIS_ABSTAND_MAX)) {
    const laenge = zwischen(HINDERNIS_LAENGE_MIN, HINDERNIS_LAENGE_MAX);
    welt.hindernisse.push({ x, art: oben ? 'stacheln' : 'saeule', bis: oben ? W1.DECKEN_HOEHE - laenge : laenge });
    oben = !oben;
  }
  return welt;
}
// Wie Welt 1, dazu: was gerade mit dem Seil passiert (-1 einziehen, 0 nichts, +1 nachlassen) und seit wann.
export const startZustand = () => ({ ...W1.startZustand(), seil: 0, seilWechselAm: -Infinity });

// Berührt ein Bot an Stelle (x, y) ein Hindernis?
export function stoesstAn(welt, x, y) {
  return welt.hindernisse.some((h) =>
    Math.abs(x - h.x) < HINDERNIS_BREITE / 2 + BOT_RADIUS &&
    (h.art === 'stacheln' ? y + BOT_RADIUS > h.bis : y - BOT_RADIUS < h.bis));
}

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
// Ein Wechsel gilt erst, wenn die letzte Seil-Entscheidung mindestens EINZIEH_WECHSEL alt ist; sonst bleibt die alte.
export function schritt(z, welt, festhalten, gewuenscht = 0) {
  let { seil, seilWechselAm } = z;
  if (gewuenscht !== seil && z.zeit - seilWechselAm >= welt.einziehWechsel) { seil = gewuenscht; seilWechselAm = z.zeit; }
  let zz = z;
  if (welt.einziehen && seil !== 0 && !z.ende && z.anker !== null && festhalten) {
    const neu = Math.min(SEIL_MAX, Math.max(SEIL_MIN, z.seilLaenge + seil * welt.seilTempo * W1.ZEITSCHRITT));
    zz = { ...z, ...aendereSeil(z, welt.anker[z.anker], z.seilLaenge, neu), seilLaenge: neu };
  }
  const n = { ...W1.schritt(zz, welt, festhalten), seil, seilWechselAm };
  if (!n.ende && stoesstAn(welt, n.x, n.y)) return { ...n, ende: 'hindernis' };
  return n;
}
