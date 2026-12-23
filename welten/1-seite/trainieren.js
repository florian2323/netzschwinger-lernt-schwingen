// Training ohne Anzeige: Bots in Welt 1 züchten und die Lernkurve ausgeben.
// Starten: npm run trainieren
import * as W from './welt.js';
import { ZAHL_EINGABEN, MAX_FLUGZEIT, fliege } from './bot.js';
import { neuesGehirn, zahlDerGewichte } from '../../gehirn/netz.js';
import { naechsteGeneration } from '../../gehirn/zuechten.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';
import { ZAHL_BOTS, ELTERN, MUTATIONS_STAERKE, VERSTECKTE as VERSTECKTE_STANDARD, WELT_NUMMER, STARTWERT } from './zucht.js';

// Stellschrauben fürs Züchten: zucht.js. Hier nur, was das Training ohne Anzeige betrifft.
const GENERATIONEN = 50; // Florian, 23.12.: 200 bringt nichts, die Besten stoßen vorher an Zeitgrenze oder Weltende
const NACHLADEZEIT = Number(process.argv[2] ?? W.NACHLADEZEIT); // s, siehe welt.js; zum Vergleichen: npm run trainieren -- 0.3
const VERSTECKTE = Number(process.argv[3] ?? VERSTECKTE_STANDARD); // zum Vergleichen ohne zucht.js zu ändern: npm run trainieren -- 0.3 100
const FREMDE_WELTEN = [2, 3, 4, 5, 6]; // am Ende: Wie weit kommt der beste Bot in Welten, die er nie gesehen hat?

const MESSPUNKTE = [0, 10, 20, 50];

const welt = W.baueWelt(WELT_NUMMER, { nachladezeit: NACHLADEZEIT });
const zufall = zufallsQuelle(STARTWERT);
let gehirne = Array.from({ length: ZAHL_BOTS }, () => neuesGehirn(zufall, ZAHL_EINGABEN, VERSTECKTE, 1));

const m = (x) => `${x.toFixed(0).padStart(5)} m`;
console.log(`${ZAHL_BOTS} Bots, ${ELTERN} Eltern, Mutation ±${MUTATIONS_STAERKE}, ${VERSTECKTE} versteckte Neuronen (${zahlDerGewichte(gehirne[0])} Gewichte), Welt ${WELT_NUMMER}, Nachladezeit ${NACHLADEZEIT} s, Startwert ${STARTWERT}, höchstens ${MAX_FLUGZEIT} s je Flug\n`);

const beginn = Date.now();
let bester = null;
for (let gen = 0; gen <= GENERATIONEN; gen++) {
  const bewertet = gehirne.map((gehirn) => {
    const ende = fliege(gehirn, welt);
    return { gehirn, bewertung: ende.weite, ende };
  });
  const weiten = bewertet.map((b) => b.bewertung);
  const best = Math.max(...weiten);
  const mittel = weiten.reduce((s, w) => s + w, 0) / weiten.length;
  bester = bewertet.find((b) => b.bewertung === best);

  if (gen === 0) {
    const zaehle = (f) => bewertet.filter(f).length;
    console.log('Generation 0 (alles Zufall):');
    console.log(`  sofort in die Lava (unter 20 m): ${zaehle((b) => b.ende.ende === 'lava' && b.bewertung < 20)} Bots`);
    console.log(`  pendeln auf der Stelle (5 s ohne Fortschritt, unter 20 m): ${zaehle((b) => b.ende.ende === 'geduld' && b.bewertung < 20)} Bots`);
    console.log(`  über 100 m: ${zaehle((b) => b.bewertung > 100)} Bots\n`);
  }
  if (MESSPUNKTE.includes(gen) || gen % 10 === 0) {
    const grund = bester.ende.ende ?? 'Zeit um';
    console.log(`Generation ${String(gen).padStart(3)}: bester ${m(best)} (${grund}), Durchschnitt ${m(mittel)}${MESSPUNKTE.includes(gen) ? '   ◄ Messpunkt' : ''}`);
  }
  if (gen < GENERATIONEN) gehirne = naechsteGeneration(bewertet, zufall, { eltern: ELTERN, mutationsStaerke: MUTATIONS_STAERKE });
}
console.log(`\nDauer: ${((Date.now() - beginn) / 1000).toFixed(0)} s`);

console.log(`\nDer beste Bot in Welten, die er nie gesehen hat:`);
for (const n of FREMDE_WELTEN) {
  const ende = fliege(bester.gehirn, W.baueWelt(n, { nachladezeit: NACHLADEZEIT }));
  console.log(`  Welt ${n}: ${m(ende.weite)} (${ende.ende ?? 'Zeit um'})`);
}
