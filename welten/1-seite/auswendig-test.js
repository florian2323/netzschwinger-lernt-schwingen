// Auswendig-Test: Hat der Bot Welt 1 auswendig gelernt oder das Schwingen?
// 1. 200 Generationen in Welt 1 trainieren; der Sieger fliegt danach in fremden Welten.
// 2. Zum Vergleich: In jeder fremden Welt trainieren frische Bots nur 10 Generationen lang, nur dort.
// Starten: npm run auswendig-test
import * as W from './welt.js';
import { ZAHL_EINGABEN, fliege } from './bot.js';
import { ZAHL_BOTS, ELTERN, MUTATIONS_STAERKE, VERSTECKTE, WELT_NUMMER, STARTWERT } from './zucht.js';
import { neuesGehirn } from '../../gehirn/netz.js';
import { naechsteGeneration } from '../../gehirn/zuechten.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';

const GENERATIONEN_HEIMAT = 200;   // so lange übt der Bot in Welt 1
const GENERATIONEN_ORTSKUNDIG = 10; // so lange üben die Vergleichs-Bots in der fremden Welt selbst
const FREMDE_WELTEN = [2, 3, 4, 5, 6];

// Züchtet in einer Welt und gibt den Sieger der letzten Generation mit seiner Weite zurück.
function zuechte(welt, generationen) {
  const zufall = zufallsQuelle(STARTWERT);
  let gehirne = Array.from({ length: ZAHL_BOTS }, () => neuesGehirn(zufall, ZAHL_EINGABEN, VERSTECKTE, 1));
  let bewertet;
  for (let gen = 0; gen <= generationen; gen++) {
    bewertet = gehirne.map((gehirn) => ({ gehirn, bewertung: fliege(gehirn, welt).weite }));
    if (gen < generationen) gehirne = naechsteGeneration(bewertet, zufall, { eltern: ELTERN, mutationsStaerke: MUTATIONS_STAERKE });
  }
  return bewertet.reduce((a, b) => (b.bewertung > a.bewertung ? b : a));
}

const m = (x) => `${x.toFixed(0).padStart(5)} m`;
const beginn = Date.now();
const heimat = zuechte(W.baueWelt(WELT_NUMMER), GENERATIONEN_HEIMAT);
console.log(`Sieger nach ${GENERATIONEN_HEIMAT} Generationen in Welt ${WELT_NUMMER}: ${m(heimat.bewertung)} in seiner Übungswelt\n`);
console.log(`Welt | Welt-1-Sieger (nie dort gewesen) | Ortskundige (${GENERATIONEN_ORTSKUNDIG} Gen. nur dort)`);
for (const n of FREMDE_WELTEN) {
  const welt = W.baueWelt(n);
  const fremd = fliege(heimat.gehirn, welt);
  const ortskundig = zuechte(welt, GENERATIONEN_ORTSKUNDIG);
  console.log(`  ${n}  | ${m(fremd.weite)} (${fremd.ende ?? 'Zeit um'})${' '.repeat(14)}| ${m(ortskundig.bewertung)}`);
}
console.log(`\nDauer: ${((Date.now() - beginn) / 1000).toFixed(0)} s`);
