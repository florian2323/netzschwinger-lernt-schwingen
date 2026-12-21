// Stufe 1: die Welt von der Seite.
// Reine Funktionen: Zustand rein, Zustand raus. Kein Browser nötig, damit Tests und Training ohne Anzeige laufen.
// Koordinaten in Metern: x zählt nach rechts, y ist die Höhe über der Lava (Lava bei y = 0).

import { zufallsQuelle } from '../../gehirn/zufall.js';

// ── Stellschrauben der Welt ──────────────────────────────────────────────────
export const DECKEN_HOEHE = 40;       // m über der Lava; dort hängen die Anker. Größer: längere Seile, weitere Schwünge, mehr Zeit bis zur Lava.
export const START_HOEHE = 30;        // m, Höhe der Startplattform. Kleiner: der Bot ist schneller in der Lava, das Spiel wird härter.
export const ABSPRUNG_TEMPO = 6;      // m/s nach rechts beim Absprung. Größer: der erste Schwung trägt weiter.
export const ERSTER_ANKER = 8;        // m rechts vom Start. Größer: der erste Schwung wird länger und tiefer.
export const ANKER_ABSTAND_MIN = 10;  // m, kleinster Abstand zwischen zwei Ankern.
export const ANKER_ABSTAND_MAX = 30;  // m, größter Abstand. Größer: weitere Lücken, schwerer zu überbrücken.
export const SCHWERKRAFT = 9.81;      // m/s², wie auf der Erde. Größer: alles fällt und pendelt schneller.
export const ZEITSCHRITT = 1 / 120;   // s je Rechenschritt. Größer: schneller gerechnet, aber ungenauer (das Pendel gewinnt oder verliert Schwung).
export const GEDULD = 5;              // s ohne Fortschritt, dann endet das Leben. Kleiner: Bots, die nur hin und her pendeln, fliegen früher raus.
export const FORTSCHRITT_MIN = 0.5;   // m: so viel weiter rechts als bisher zählt als Fortschritt.
export const WELT_LAENGE = 10000;     // m, so weit reichen die Anker. Muss weiter sein, als die Besten in der Zeitgrenze kommen, sonst ist die Messung gedeckelt.
export const NACHLADEZEIT = 0.3;      // s nach dem Loslassen, bevor ein neues Seil geht (Florian, 21.12.: 0,3 s). 0 = sofort: Bots können dann flattern (loslassen und neu einhängen in jedem Rechenschritt). Größer: jedes Loslassen ist eine echte Entscheidung.

// Baut die Anker an der Decke. Gleicher Startwert = gleiche Welt.
export function baueWelt(startwert, { nachladezeit = NACHLADEZEIT } = {}) {
  const zufall = zufallsQuelle(startwert);
  const anker = [];
  for (let x = ERSTER_ANKER; x < WELT_LAENGE; x += ANKER_ABSTAND_MIN + zufall() * (ANKER_ABSTAND_MAX - ANKER_ABSTAND_MIN)) {
    anker.push({ x, y: DECKEN_HOEHE });
  }
  return { anker, nachladezeit };
}

// Der Bot steht auf der Plattform und springt mit ABSPRUNG_TEMPO nach rechts ab.
export function startZustand() {
  return {
    x: 0, y: START_HOEHE,       // Ort in m
    vx: ABSPRUNG_TEMPO, vy: 0,  // Tempo in m/s (vy > 0 heißt: nach oben)
    anker: null,                // Nummer des Ankers, an dem das Seil hängt, oder null
    seilLaenge: 0,              // m
    zeit: 0,                    // s seit dem Absprung
    weite: 0,                   // m, weitester Punkt nach rechts: das ist die Bewertung
    fortschrittsMarke: 0,       // m, ab hier zählt neuer Fortschritt
    zeitFortschritt: 0,         // s, wann zuletzt Fortschritt war
    ende: null,                 // null, 'lava' oder 'geduld'
    losgelassenAm: -Infinity,   // s, wann zuletzt das Seil gelöst wurde (für die Nachladezeit)
  };
}

// Der erste Anker rechts vom Bot (Nummer), oder -1, wenn keiner mehr kommt.
export function naechsterAnker(welt, x) {
  return welt.anker.findIndex((a) => a.x > x);
}

// Reine Physik für einen Zeitschritt: Schwerkraft, Flug, Seil, Decke.
// Das Seil ist wie eine Schnur: Es zieht nur, wenn es straff ist, und drückt nie.
export function bewege(k, ankerPunkt, seilLaenge, dt) {
  let { x, y, vx, vy } = k;
  vy -= SCHWERKRAFT * dt;
  x += vx * dt;
  y += vy * dt;

  if (ankerPunkt) {
    const dx = x - ankerPunkt.x;
    const dy = y - ankerPunkt.y;
    const abstand = Math.hypot(dx, dy);
    if (abstand > seilLaenge) {
      // Weiter weg als das Seil lang ist: zurück auf den Kreis um den Anker ...
      const nx = dx / abstand;
      const ny = dy / abstand;
      x = ankerPunkt.x + nx * seilLaenge;
      y = ankerPunkt.y + ny * seilLaenge;
      // ... und das Tempo vom Anker weg streichen. Übrig bleibt das Tempo entlang des Kreises: das Pendeln.
      const wegVomAnker = vx * nx + vy * ny;
      if (wegVomAnker > 0) {
        vx -= wegVomAnker * nx;
        vy -= wegVomAnker * ny;
      }
    }
  }

  if (y > DECKEN_HOEHE) {
    y = DECKEN_HOEHE;
    if (vy > 0) vy = 0;
  }
  return { x, y, vx, vy };
}

// Ein Zeitschritt des Spiels. festhalten = true heißt: am Seil bleiben (oder sich einhängen).
// Das ist die einzige Entscheidung, die der Spieler trifft, ob Mensch oder Bot.
export function schritt(z, welt, festhalten) {
  if (z.ende) return z;
  let { anker, seilLaenge, losgelassenAm } = z;

  if (!festhalten) {
    if (anker !== null) losgelassenAm = z.zeit;
    anker = null;
  } else if (anker === null && z.zeit - losgelassenAm >= welt.nachladezeit) {
    // Einhängen: Das Seil spannt sich zum nächsten Anker rechts. Länge = Abstand jetzt, also kein Ruck.
    const i = naechsterAnker(welt, z.x);
    if (i >= 0) {
      anker = i;
      seilLaenge = Math.hypot(welt.anker[i].x - z.x, welt.anker[i].y - z.y);
    }
  }

  const k = bewege(z, anker === null ? null : welt.anker[anker], seilLaenge, ZEITSCHRITT);
  const zeit = z.zeit + ZEITSCHRITT;
  let { fortschrittsMarke, zeitFortschritt } = z;
  if (k.x >= fortschrittsMarke + FORTSCHRITT_MIN) {
    fortschrittsMarke = k.x;
    zeitFortschritt = zeit;
  }

  let ende = null;
  if (k.y <= 0) ende = 'lava';
  else if (zeit - zeitFortschritt > GEDULD) ende = 'geduld';

  return {
    ...k,
    y: Math.max(k.y, 0),
    anker, seilLaenge, zeit, losgelassenAm,
    weite: Math.max(z.weite, k.x),
    fortschrittsMarke, zeitFortschritt, ende,
  };
}
