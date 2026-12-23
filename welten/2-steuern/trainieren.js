// Training ohne Anzeige: Bots in Welt 2 züchten und die Lernkurve ausgeben.
// Starten: npm run trainieren2            (Einziehen an)
//          npm run trainieren2 -- aus     (Einziehen aus: Welt 1 mit Hindernissen)
import * as W from './welt.js';
import { ZAHL_EINGABEN, ZAHL_AUSGABEN, MAX_FLUGZEIT, fliege } from './bot.js';
import { neuesGehirn, zahlDerGewichte } from '../../gehirn/netz.js';
import { naechsteGeneration } from '../../gehirn/zuechten.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';
import { ZAHL_BOTS, ELTERN, MUTATIONS_STAERKE, VERSTECKTE, WELT_NUMMER, STARTWERT } from './zucht.js';

const GENERATIONEN = 50;
const MESSPUNKTE = [0, 10, 20, 50];
const EINZIEHEN = process.argv[2] !== 'aus';
const FREMDE_WELTEN = [2, 3, 4, 5, 6]; // am Ende: Wie weit kommt der beste Bot in Welten, die er nie gesehen hat?

const welt = W.baueWelt(WELT_NUMMER, { einziehen: EINZIEHEN });
const zufall = zufallsQuelle(STARTWERT);
let gehirne = Array.from({ length: ZAHL_BOTS }, () => neuesGehirn(zufall, ZAHL_EINGABEN, VERSTECKTE, ZAHL_AUSGABEN));

const m = (x) => `${x.toFixed(0).padStart(5)} m`;
console.log(`Welt 2, Einziehen ${EINZIEHEN ? 'an' : 'aus'}: ${ZAHL_BOTS} Bots, ${ELTERN} Eltern, Mutation ±${MUTATIONS_STAERKE}, ${VERSTECKTE} versteckte Neuronen (${zahlDerGewichte(gehirne[0])} Gewichte), Startwert ${STARTWERT}, höchstens ${MAX_FLUGZEIT} s je Flug\n`);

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
  const zaehle = (grund) => bewertet.filter((b) => (b.ende.ende ?? 'Zeit um') === grund).length;
  const gruende = `Lava ${zaehle('lava')}, Hindernis ${zaehle('hindernis')}, Geduld ${zaehle('geduld')}, Zeit um ${zaehle('Zeit um')}`;
  console.log(`Generation ${String(gen).padStart(2)}: bester ${m(best)} (${bester.ende.ende ?? 'Zeit um'}), Durchschnitt ${m(mittel)} · Enden: ${gruende}${MESSPUNKTE.includes(gen) ? '   ◄ Messpunkt' : ''}  [${((Date.now() - beginn) / 1000).toFixed(0)} s]`);
  if (gen < GENERATIONEN) gehirne = naechsteGeneration(bewertet, zufall, { eltern: ELTERN, mutationsStaerke: MUTATIONS_STAERKE });
}
console.log(`\nDauer: ${((Date.now() - beginn) / 1000).toFixed(0)} s`);

console.log(`\nDer beste Bot in Welten, die er nie gesehen hat:`);
for (const n of FREMDE_WELTEN) {
  const ende = fliege(bester.gehirn, W.baueWelt(n, { einziehen: EINZIEHEN }));
  console.log(`  Welt ${n}: ${m(ende.weite)} (${ende.ende ?? 'Zeit um'})`);
}
