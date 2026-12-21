// Zuschauen, wie die Bots lernen: alle Bots einer Generation fliegen gleichzeitig,
// danach wird gezüchtet und die nächste Generation fliegt. Gleiche Regeln wie npm run trainieren.
import * as W from './welt.js';
import { ZAHL_EINGABEN, MAX_FLUGZEIT, sieht, haeltFest } from './bot.js';
import { ZAHL_BOTS, ELTERN, MUTATIONS_STAERKE, VERSTECKTE, WELT_NUMMER, STARTWERT } from './zucht.js';
import { neuesGehirn, zahlDerGewichte } from '../../gehirn/netz.js';
import { naechsteGeneration } from '../../gehirn/zuechten.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';
import { zeichneWelt, zeichneBot, kameraFuer, zahl, FIGUR } from './zeichnen.js';

const DEINE_BESTWEITE = 700; // m, Florian selbst gespielt am 21.12. (Nachladezeit 0). Als Vergleichslinie in der Lernkurve.
const RECHENZEIT_JE_BILD = 25; // ms, bei „nur Ergebnis“: so lange wird je Bild gerechnet, dann gezeichnet

const ROT = FIGUR.rot, BLAU = FIGUR.blau;
const leinwand = document.getElementById('welt');
const kurve = document.getElementById('kurve');
const hirnBild = document.getElementById('gehirn');

let tempo = 10;
let nachladezeit = W.NACHLADEZEIT;
let welt, zufall, gehirne, zustaende, generation, verlauf, rekord, kameraX, vorrat;

function neuStart() {
  welt = W.baueWelt(WELT_NUMMER, { nachladezeit });
  zufall = zufallsQuelle(STARTWERT);
  gehirne = Array.from({ length: ZAHL_BOTS }, () => neuesGehirn(zufall, ZAHL_EINGABEN, VERSTECKTE, 1));
  generation = 0;
  verlauf = [];
  rekord = 0;
  starteGeneration();
}

function starteGeneration() {
  zustaende = gehirne.map(() => W.startZustand());
  kameraX = kameraFuer(0);
  vorrat = 0;
}

const fliegtNoch = (z) => !z.ende && z.zeit < MAX_FLUGZEIT;

// Ein Rechenschritt für alle Bots. Ist keiner mehr in der Luft, wird gezüchtet.
function rechneSchritt() {
  let lebend = 0;
  for (let i = 0; i < zustaende.length; i++) {
    const z = zustaende[i];
    if (!fliegtNoch(z)) continue;
    zustaende[i] = W.schritt(z, welt, haeltFest(gehirne[i], z, welt));
    lebend++;
  }
  if (lebend === 0) generationFertig();
}

function generationFertig() {
  const bewertet = gehirne.map((gehirn, i) => ({ gehirn, bewertung: zustaende[i].weite }));
  const weiten = bewertet.map((b) => b.bewertung);
  const best = Math.max(...weiten);
  verlauf.push({ best, mittel: weiten.reduce((s, w) => s + w, 0) / weiten.length });
  rekord = Math.max(rekord, best);
  // Die nächste Generation beginnt mit den Eltern, der Beste steht vorn: Er ist der rote Bot.
  gehirne = naechsteGeneration(bewertet, zufall, { eltern: ELTERN, mutationsStaerke: MUTATIONS_STAERKE });
  generation++;
  starteGeneration();
}

// ── Bedienung ──
function knoepfeAuffrischen() {
  document.querySelectorAll('[data-tempo]').forEach((k) => k.classList.toggle('an', k.dataset.tempo === String(tempo)));
  document.querySelectorAll('[data-nachladen]').forEach((k) => k.classList.toggle('an', Number(k.dataset.nachladen) === nachladezeit));
}
document.querySelectorAll('[data-tempo]').forEach((k) => k.addEventListener('click', () => {
  tempo = k.dataset.tempo === 'ergebnis' ? 'ergebnis' : Number(k.dataset.tempo);
  knoepfeAuffrischen();
}));
document.querySelectorAll('[data-nachladen]').forEach((k) => k.addEventListener('click', () => {
  nachladezeit = Number(k.dataset.nachladen);
  knoepfeAuffrischen();
  neuStart();
}));
document.getElementById('neu').addEventListener('click', neuStart);

// ── Zeichnen ──
function zeichneFlug() {
  const g = leinwand.getContext('2d');
  const inDerLuft = zustaende.filter(fliegtNoch);
  const vorne = Math.max(...(inDerLuft.length ? inDerLuft : zustaende).map((z) => z.x));
  kameraX += (kameraFuer(vorne) - kameraX) * 0.15;
  zeichneWelt(g, welt, kameraX);

  for (let i = zustaende.length - 1; i >= 0; i--) {
    const z = zustaende[i];
    if (z.ende === 'lava') continue;
    const rot = i === 0 && generation > 0;
    zeichneBot(g, welt, kameraX, z, { augen: rot ? ROT : BLAU, deckkraft: rot ? 1 : fliegtNoch(z) ? 0.45 : 0.15 });
  }

  const weitesterJetzt = Math.max(...zustaende.map((z) => z.weite));
  g.textAlign = 'left';
  g.font = '14px system-ui';
  g.fillStyle = '#dfe6ee';
  [
    `Generation ${generation} · in der Luft: ${inDerLuft.length} von ${ZAHL_BOTS} · Flugzeit: ${zahl(zustaende[0].zeit)} von ${MAX_FLUGZEIT} s`,
    `Weitester in dieser Generation: ${zahl(weitesterJetzt, 0)} m · Rekord bisher: ${zahl(rekord, 0)} m`,
    generation > 0 ? 'Rote Augen: der Beste der vorigen Generation (fliegt unverändert wieder mit). Blaue Augen: die übrigen.' : 'Generation 0: alle Gehirne sind reiner Zufall.',
  ].forEach((t, i) => g.fillText(t, 12, 52 + i * 19));
  if (tempo === 'ergebnis') {
    g.textAlign = 'center'; g.font = '18px system-ui';
    g.fillText('Nur Ergebnis: Es wird so schnell wie möglich gerechnet', leinwand.width / 2, leinwand.height / 2);
  }
}

function zeichneKurve() {
  const g = kurve.getContext('2d');
  const B = kurve.width, H = kurve.height;
  const L = 56, R = 16, O = 30, U = 36; // Ränder
  g.clearRect(0, 0, B, H);
  const maxGen = Math.max(10, verlauf.length);
  const maxWeite = Math.ceil(Math.max(DEINE_BESTWEITE, ...verlauf.map((v) => v.best)) / 500) * 500;
  const px = (gen) => L + (gen / maxGen) * (B - L - R);
  const py = (m) => H - U - (m / maxWeite) * (H - O - U);

  g.font = '12px system-ui'; g.fillStyle = '#9fb0c2'; g.strokeStyle = '#2c3646'; g.lineWidth = 1;
  g.textAlign = 'right';
  for (let m = 0; m <= maxWeite; m += maxWeite / 5) {
    g.beginPath(); g.moveTo(L, py(m)); g.lineTo(B - R, py(m)); g.stroke();
    g.fillText(`${m} m`, L - 6, py(m) + 4);
  }
  g.textAlign = 'center';
  for (let n = 0; n <= 5; n++) g.fillText(String(Math.round((maxGen * n) / 5)), px((maxGen * n) / 5), H - U + 16);
  g.fillText('Generation', (L + B - R) / 2, H - 4);

  // Vergleichslinie: Florians eigene Bestweite
  g.setLineDash([4, 4]); g.strokeStyle = '#e2e8f0';
  g.beginPath(); g.moveTo(L, py(DEINE_BESTWEITE)); g.lineTo(B - R, py(DEINE_BESTWEITE)); g.stroke();
  g.setLineDash([]);
  g.textAlign = 'right'; g.fillStyle = '#e2e8f0';
  g.fillText(`deine Bestweite (${DEINE_BESTWEITE} m)`, B - R, py(DEINE_BESTWEITE) - 5);

  const linie = (feld, farbe) => {
    g.strokeStyle = farbe; g.lineWidth = 2; g.beginPath();
    verlauf.forEach((v, gen) => (gen ? g.lineTo(px(gen), py(v[feld])) : g.moveTo(px(gen), py(v[feld]))));
    g.stroke();
  };
  linie('mittel', BLAU);
  linie('best', ROT);

  g.textAlign = 'left'; g.font = '13px system-ui';
  g.fillStyle = ROT; g.fillText('■ Bester je Generation', L, 18);
  g.fillStyle = BLAU; g.fillText('■ Durchschnitt aller Bots', L + 170, 18);
}

const EINGABE_NAMEN = ['Höhe', 'Tempo vorn', 'Tempo hoch', 'am Seil', 'Anker voraus'];

function zeichneGehirn() {
  const g = hirnBild.getContext('2d');
  const B = hirnBild.width, H = hirnBild.height;
  g.clearRect(0, 0, B, H);
  const hirn = gehirne[0];
  const z = zustaende[0];
  const werte = sieht(z, welt);
  const spalten = [120, 240, 330];
  const ys = (n, i) => 50 + ((i + 0.5) * (H - 70)) / n;
  const knoten = [
    Array.from({ length: hirn.eingaben }, (_, i) => [spalten[0], ys(hirn.eingaben, i)]),
    Array.from({ length: hirn.versteckte }, (_, i) => [spalten[1], ys(hirn.versteckte, i)]),
    [[spalten[2], ys(1, 0)]],
  ];

  // Linien: dick = großes Gewicht; blau = verstärkt (plus), rot = hemmt (minus)
  const verbinde = (gewichte, von, nach) => {
    const breite = von.length + 1;
    nach.forEach(([x2, y2], n) => von.forEach(([x1, y1], i) => {
      const w = gewichte[n * breite + i];
      g.strokeStyle = w > 0 ? BLAU : '#f87171';
      g.globalAlpha = Math.min(1, 0.15 + Math.abs(w) * 0.4);
      g.lineWidth = Math.min(5, 0.5 + Math.abs(w) * 1.5);
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }));
    g.globalAlpha = 1;
  };
  verbinde(hirn.schicht1, knoten[0], knoten[1]);
  verbinde(hirn.schicht2, knoten[1], knoten[2]);

  g.fillStyle = '#dfe6ee';
  knoten.flat().forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 2 * Math.PI); g.fill(); });

  g.font = '12px system-ui'; g.textAlign = 'right';
  knoten[0].forEach(([x, y], i) => g.fillText(`${EINGABE_NAMEN[i]} ${zahl(werte[i], 2)}`, x - 12, y + 4));
  g.textAlign = 'left';
  const [ox, oy] = knoten[2][0];
  const fest = haeltFest(hirn, z, welt);
  g.fillText('festhalten?', ox - 10, oy - 16);
  g.fillStyle = fest ? ROT : '#9fb0c2';
  g.fillText(fest ? 'ja' : 'nein', ox + 12, oy + 4);

  g.fillStyle = '#dfe6ee'; g.font = '13px system-ui';
  g.fillText(`Gehirn des ${generation > 0 ? 'roten' : 'ersten'} Bots: ${zahlDerGewichte(hirn)} Zahlen`, 10, 18);
  g.fillStyle = '#9fb0c2'; g.font = '11px system-ui';
  g.fillText('Linie dick = großes Gewicht · blau = plus · rot = minus', 10, 34);
}

// ── Ablauf ──
let letzteZeit = null;
function bild(jetzt) {
  const dt = letzteZeit === null ? 0 : Math.min((jetzt - letzteZeit) / 1000, 0.1);
  letzteZeit = jetzt;
  if (tempo === 'ergebnis') {
    const ende = performance.now() + RECHENZEIT_JE_BILD;
    while (performance.now() < ende) for (let i = 0; i < 100; i++) rechneSchritt();
  } else {
    vorrat += dt * tempo;
    while (vorrat >= W.ZEITSCHRITT) { rechneSchritt(); vorrat -= W.ZEITSCHRITT; }
  }
  zeichneFlug();
  zeichneKurve();
  zeichneGehirn();
  requestAnimationFrame(bild);
}

knoepfeAuffrischen();
neuStart();
requestAnimationFrame(bild);
