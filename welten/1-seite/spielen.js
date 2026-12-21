// Stufe 1: Florian spielt selbst. Gleiche Welt und gleiche eine Entscheidung wie später der Bot:
// Taste gedrückt = am Seil bleiben, Taste los = loslassen.
import * as W from './welt.js';
import { zeichne } from './zeichnen.js';

// ── Stellschrauben der Spielseite ──
const WELT_NUMMER = 1; // Startwert der Welt. Andere Zahl = andere Anker; gleiche Zahl = gleiche Welt, so ist die Bestweite vergleichbar.

const welt = W.baueWelt(WELT_NUMMER);
const leinwand = document.getElementById('bild');
let z = W.startZustand();
let phase = 'warten'; // 'warten' (vor dem Absprung), 'fliegen', 'vorbei'
let gedrueckt = false;
let bestweite = 0;
let vorrat = 0; // angesammelte Zeit, die noch in Rechenschritte umgesetzt werden muss
let letzteZeit = null;

function druecken() {
  if (gedrueckt) return;
  gedrueckt = true;
  if (phase === 'vorbei') { z = W.startZustand(); phase = 'warten'; gedrueckt = false; return; }
  if (phase === 'warten') phase = 'fliegen';
}
function loslassen() { gedrueckt = false; }

addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); druecken(); } });
addEventListener('keyup', (e) => { if (e.code === 'Space') loslassen(); });
leinwand.addEventListener('pointerdown', druecken);
addEventListener('pointerup', loslassen);

function bild(jetzt) {
  const dt = letzteZeit === null ? 0 : Math.min((jetzt - letzteZeit) / 1000, 0.1);
  letzteZeit = jetzt;
  if (phase === 'fliegen') {
    vorrat += dt;
    // Feste Rechenschritte, egal wie schnell der Bildschirm ist: so verhält sich die Welt wie im Test.
    while (vorrat >= W.ZEITSCHRITT && !z.ende) {
      z = W.schritt(z, welt, gedrueckt);
      vorrat -= W.ZEITSCHRITT;
    }
    if (z.ende) { phase = 'vorbei'; vorrat = 0; bestweite = Math.max(bestweite, z.weite); }
  }
  zeichne(leinwand, welt, z, { phase, bestweite, gedrueckt });
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);
