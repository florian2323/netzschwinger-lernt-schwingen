// Zuschauen, wie die Bots lernen: alle Bots einer Generation fliegen gleichzeitig,
// danach wird gezüchtet und die nächste Generation fliegt. Gleiche Regeln wie npm run trainieren.
import * as W from './welt.js';
import { ZAHL_EINGABEN, MAX_FLUGZEIT, sieht, haeltFest } from './bot.js';
import { ZAHL_BOTS, ELTERN, MUTATIONS_STAERKE, VERSTECKTE, WELT_NUMMER, STARTWERT } from './zucht.js';
import { neuesGehirn, zahlDerGewichte } from '../../gehirn/netz.js';
import { naechsteGeneration } from '../../gehirn/zuechten.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';
import { zeichneWelt, zeichneBot, kameraFuer, zahl, FIGUR, PIXEL_JE_METER } from './zeichnen.js';

const DEINE_BESTWEITE = 700; // m, Florian selbst gespielt am 21.12. (Nachladezeit 0). Als Vergleichslinie in der Lernkurve.
const ALTE_SPUREN = 10;   // so viele frühere Generationen bleiben blass in der Übersicht stehen (Florian, 21.12.)
const SPUR_ABSTAND = 1.5; // m: so weit muss ein Bot sich bewegen, bis seine Spur einen neuen Punkt bekommt (spart Rechenzeit)
const ERSTE_PRUEFWELT = 1001; // Prüfwelten: 1001, 1002, … In ihnen wird nie geübt (geübt wird in Welt WELT_NUMMER).
const RECHENZEIT_JE_BILD = 25; // ms, bei „nur Ergebnis“: so lange wird je Bild gerechnet, dann gezeichnet

const ROT = FIGUR.rot, BLAU = FIGUR.blau, LILA = '#a78bfa';
const leinwand = document.getElementById('welt');
const kurve = document.getElementById('kurve');
const hirnBild = document.getElementById('gehirn');
const karte = document.getElementById('karte');

let tempo = 10;
let pausiert = false;
let nachladezeit = W.NACHLADEZEIT;
let welt, zufall, gehirne, zustaende, generation, verlauf, rekord, kameraX, vorrat;
let spuren;     // je Bot der aktuellen Generation: [x, y, x, y, …] in m
let alte;       // frühere Generationen: { spuren, enden }, die neueste zuletzt
let pruefung = null;          // während einer Prüfung: { nummer, welt, gehirn, z, spur, generation, uebungsWeite }; das Training pausiert
let naechstePruefwelt = ERSTE_PRUEFWELT;

function neuStart() {
  welt = W.baueWelt(WELT_NUMMER, { nachladezeit });
  zufall = zufallsQuelle(STARTWERT);
  gehirne = Array.from({ length: ZAHL_BOTS }, () => neuesGehirn(zufall, ZAHL_EINGABEN, VERSTECKTE, 1));
  generation = 0;
  verlauf = [];
  rekord = 0;
  alte = [];
  kartenCacheGueltig = false;
  starteGeneration();
}

function starteGeneration() {
  zustaende = gehirne.map(() => W.startZustand());
  spuren = zustaende.map((z) => [z.x, z.y]);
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
    const neu = (zustaende[i] = W.schritt(z, welt, haeltFest(gehirne[i], z, welt)));
    const s = spuren[i];
    if (!fliegtNoch(neu) || Math.abs(neu.x - s[s.length - 2]) + Math.abs(neu.y - s[s.length - 1]) >= SPUR_ABSTAND) s.push(neu.x, neu.y);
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
  alte.push({ spuren, enden: zustaende.map((z) => ({ x: z.x, lava: z.ende === 'lava' })) });
  if (alte.length > ALTE_SPUREN) alte.shift();
  kartenCacheGueltig = false;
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
  beendePruefung();
  neuStart();
}));
document.getElementById('neu').addEventListener('click', () => { beendePruefung(); neuStart(); });

// ── Prüfung: der beste Bot allein in einer fremden, neuen Welt ──
const pruefKnopf = document.getElementById('pruefen');
const zurueckKnopf = document.getElementById('zurueck');
function starteBotPruefung() {
  if (generation === 0) return; // noch kein Sieger
  const welt = W.baueWelt(naechstePruefwelt, { nachladezeit });
  pruefung = {
    nummer: naechstePruefwelt++, welt,
    gehirn: gehirne[0], // der Sieger der vorigen Generation
    z: W.startZustand(), spur: [0, W.START_HOEHE],
    generation: generation - 1, uebungsWeite: verlauf[verlauf.length - 1].best,
  };
  kameraX = kameraFuer(0);
  zurueckKnopf.hidden = false;
  pruefKnopf.textContent = 'Noch eine fremde, neue Welt';
}
function beendePruefung() {
  pruefung = null;
  zurueckKnopf.hidden = true;
  pruefKnopf.textContent = 'Der beste Bot in einer fremden, neuen Welt';
}
pruefKnopf.addEventListener('click', starteBotPruefung);

const pauseKnopf = document.getElementById('pause');
function schaltePause() {
  pausiert = !pausiert;
  pauseKnopf.textContent = pausiert ? 'Weiter' : 'Pause';
  pauseKnopf.classList.toggle('an', pausiert);
}
pauseKnopf.addEventListener('click', schaltePause);
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); schaltePause(); } });
zurueckKnopf.addEventListener('click', beendePruefung);

function rechnePruefSchritt() {
  const p = pruefung;
  if (!fliegtNoch(p.z)) return;
  p.z = W.schritt(p.z, p.welt, haeltFest(p.gehirn, p.z, p.welt));
  const s = p.spur;
  if (!fliegtNoch(p.z) || Math.abs(p.z.x - s[s.length - 2]) + Math.abs(p.z.y - s[s.length - 1]) >= SPUR_ABSTAND) s.push(p.z.x, p.z.y);
}

function zeichnePruefung() {
  const p = pruefung, z = p.z;
  const g = leinwand.getContext('2d');
  kameraX += (kameraFuer(z.x) - kameraX) * 0.15;
  zeichneWelt(g, p.welt, kameraX);
  zeichneBot(g, p.welt, kameraX, z, { augen: ROT });
  g.textAlign = 'left'; g.font = '14px system-ui'; g.fillStyle = '#dfe6ee';
  const stand = fliegtNoch(z) ? 'fliegt noch' : z.ende === 'lava' ? 'in die Lava gefallen' : z.ende === 'geduld' ? `${W.GEDULD} s ohne Fortschritt` : `Zeit um (${MAX_FLUGZEIT} s)`;
  [
    `Prüfung: der Sieger aus Generation ${p.generation} in der fremden Welt Nr. ${p.nummer} (nie dort geübt). Training pausiert.`,
    `Weite hier: ${zahl(z.weite, 0)} m · in seiner Übungswelt: ${zahl(p.uebungsWeite, 0)} m · ${stand}`,
    `Flugzeit: ${zahl(z.zeit)} von ${MAX_FLUGZEIT} s`,
  ].forEach((t, i) => g.fillText(t, 12, 52 + i * 19));
  if (!fliegtNoch(z)) {
    g.textAlign = 'center'; g.font = '18px system-ui';
    const anteil = Math.round((z.weite / p.uebungsWeite) * 100);
    g.fillText(`Fertig: ${zahl(z.weite, 0)} m, das sind ${anteil} % seiner Weite in der Übungswelt.`, leinwand.width / 2, leinwand.height / 2);
  }
}

function zeichnePruefKarte() {
  const p = pruefung;
  const breiteM = Math.max(500, Math.ceil((Math.max(p.z.weite, p.uebungsWeite) * 1.1 + 50) / 500) * 500);
  const m = kartenMassstab(breiteM);
  const g = karte.getContext('2d');
  const B = karte.width, H = karte.height;
  g.clearRect(0, 0, B, H);
  g.fillStyle = '#2c3646'; g.fillRect(0, 0, B, m.ky(W.DECKEN_HOEHE));
  g.fillStyle = '#7f1d3a'; g.fillRect(0, m.ky(0), B, 8);
  g.fillStyle = '#e11d48'; g.fillRect(0, m.ky(0), B, 2);
  g.fillStyle = '#94a3b8';
  for (const a of p.welt.anker) { if (a.x > breiteM) break; g.fillRect(m.kx(a.x) - 1, m.ky(a.y) - 1, 2, 2); }
  // gestrichelt: so weit kam er in seiner Übungswelt
  g.strokeStyle = '#ffffff88'; g.setLineDash([3, 3]);
  g.beginPath(); g.moveTo(m.kx(p.uebungsWeite), m.ky(W.DECKEN_HOEHE)); g.lineTo(m.kx(p.uebungsWeite), m.ky(0)); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = ROT; g.lineWidth = 1.5; zeichneSpur(g, m, p.spur);
  if (p.z.ende === 'lava') zeichneKreuz(g, m.kx(p.z.x), m.ky(0) - 4);
  g.fillStyle = '#9fb0c2'; g.font = '10px system-ui'; g.textAlign = 'center';
  const schritt = breiteM <= 1000 ? 100 : breiteM <= 3000 ? 500 : 1000;
  for (let x = 0; x <= breiteM; x += schritt) g.fillText(`${x} m`, m.kx(x), H - 4);
  g.textAlign = 'right'; g.fillText('gestrichelt: seine Weite in der Übungswelt', B - 10, 10);
}

// ── Zeichnen ──
function zeichneFlug() {
  const g = leinwand.getContext('2d');
  const inDerLuft = zustaende.filter(fliegtNoch);
  const vorne = Math.max(...(inDerLuft.length ? inDerLuft : zustaende).map((z) => z.x));
  // Die Kamera folgt dem roten Bot (Sieger der vorigen Generation). Gibt es keinen oder ist er tot: dem vordersten.
  const rotFliegt = generation > 0 && fliegtNoch(zustaende[0]);
  kameraX += (kameraFuer(rotFliegt ? zustaende[0].x : vorne) - kameraX) * 0.15;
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
    `Kamera folgt: ${rotFliegt ? 'dem roten Bot' : 'dem vordersten Bot'}${generation > 0 ? ` · Weite des roten in der vorigen Generation: ${zahl(verlauf[verlauf.length - 1].best, 0)} m` : ''}`,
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

// Übersicht: die ganze Strecke klein, mit den Spuren der Bots.
// Frühere Generationen ändern sich nicht mehr: Sie werden einmal in ein Hintergrundbild gezeichnet (schneller).
const kartenCache = document.createElement('canvas');
kartenCache.width = karte.width; kartenCache.height = karte.height;
let kartenCacheGueltig = false, kartenCacheBreite = 0;

function kartenMassstab(breiteM) {
  const B = karte.width, H = karte.height;
  return {
    kx: (x) => 10 + (x / breiteM) * (B - 20),
    ky: (y) => 12 + (W.DECKEN_HOEHE - y) * ((H - 34) / W.DECKEN_HOEHE), // Höhe gestaucht: 40 m → 76 px
  };
}
function zeichneSpur(g, m, p) {
  if (p.length < 4) return;
  g.beginPath(); g.moveTo(m.kx(p[0]), m.ky(p[1]));
  for (let i = 2; i < p.length; i += 2) g.lineTo(m.kx(p[i]), m.ky(p[i + 1]));
  g.stroke();
}
function zeichneKreuz(g, x, y) {
  g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.stroke();
}

function zeichneKartenHintergrund(breiteM, m) {
  const g = kartenCache.getContext('2d');
  const B = karte.width, H = karte.height;
  g.clearRect(0, 0, B, H);
  g.fillStyle = '#2c3646'; g.fillRect(0, 0, B, m.ky(W.DECKEN_HOEHE));
  g.fillStyle = '#7f1d3a'; g.fillRect(0, m.ky(0), B, 8);
  g.fillStyle = '#e11d48'; g.fillRect(0, m.ky(0), B, 2);
  g.fillStyle = '#94a3b8';
  for (const a of welt.anker) {
    if (a.x > breiteM) break;
    g.fillRect(m.kx(a.x) - 1, m.ky(a.y) - 1, 2, 2);
  }
  g.fillStyle = '#9fb0c2'; g.font = '10px system-ui'; g.textAlign = 'center';
  const schritt = breiteM <= 1000 ? 100 : breiteM <= 3000 ? 500 : 1000;
  for (let x = 0; x <= breiteM; x += schritt) g.fillText(`${x} m`, m.kx(x), H - 4);
  // frühere Generationen: je älter, desto blasser
  g.strokeStyle = LILA; g.lineWidth = 1;
  alte.forEach((gen, k) => {
    const alter = alte.length - k; // 1 = vorige Generation
    g.globalAlpha = 0.45 * (1 - (alter - 1) / ALTE_SPUREN);
    gen.spuren.forEach((s) => zeichneSpur(g, m, s));
    gen.enden.forEach((e) => e.lava && zeichneKreuz(g, m.kx(e.x), m.ky(0) - 4));
  });
  g.globalAlpha = 1;
}

function zeichneKarte() {
  const weitester = Math.max(rekord, ...zustaende.map((z) => z.weite));
  const breiteM = Math.max(500, Math.ceil((weitester * 1.1 + 50) / 500) * 500); // wächst mit dem Rekord
  const m = kartenMassstab(breiteM);
  if (!kartenCacheGueltig || breiteM !== kartenCacheBreite) {
    zeichneKartenHintergrund(breiteM, m);
    kartenCacheGueltig = true; kartenCacheBreite = breiteM;
  }
  const g = karte.getContext('2d');
  g.clearRect(0, 0, karte.width, karte.height);
  g.drawImage(kartenCache, 0, 0);

  g.lineWidth = 1; g.strokeStyle = BLAU; g.globalAlpha = 0.55;
  spuren.forEach((s, i) => { if (!(i === 0 && generation > 0)) zeichneSpur(g, m, s); });
  zustaende.forEach((z) => z.ende === 'lava' && zeichneKreuz(g, m.kx(z.x), m.ky(0) - 4));
  g.globalAlpha = 1;
  if (generation > 0) { g.strokeStyle = ROT; g.lineWidth = 1.5; zeichneSpur(g, m, spuren[0]); }

  // weißer Rahmen: was die große Ansicht gerade zeigt
  g.strokeStyle = '#ffffffaa'; g.lineWidth = 1;
  const links = m.kx(kameraX), rechts = m.kx(kameraX + leinwand.width / PIXEL_JE_METER);
  g.strokeRect(links, m.ky(W.DECKEN_HOEHE), Math.max(2, rechts - links), m.ky(0) - m.ky(W.DECKEN_HOEHE));
}

const EINGABE_NAMEN = ['Höhe', 'Tempo vorn', 'Tempo hoch', 'am Seil', 'Anker voraus'];

function zeichneGehirn(hirn = gehirne[0], z = zustaende[0], w = welt) {
  const g = hirnBild.getContext('2d');
  const B = hirnBild.width, H = hirnBild.height;
  g.clearRect(0, 0, B, H);
  const werte = sieht(z, w);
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
  const fest = haeltFest(hirn, z, w);
  g.fillText('festhalten?', ox - 10, oy - 16);
  g.fillStyle = fest ? ROT : '#9fb0c2';
  g.fillText(fest ? 'ja' : 'nein', ox + 12, oy + 4);

  g.fillStyle = '#dfe6ee'; g.font = '13px system-ui';
  g.fillText(`Gehirn des ${generation > 0 || pruefung ? 'roten' : 'ersten'} Bots: ${zahlDerGewichte(hirn)} Zahlen`, 10, 18);
  g.fillStyle = '#9fb0c2'; g.font = '11px system-ui';
  g.fillText('Linie dick = großes Gewicht · blau = plus · rot = minus', 10, 34);
}

// ── Ablauf ──
let letzteZeit = null;
function bild(jetzt) {
  const dt = letzteZeit === null ? 0 : Math.min((jetzt - letzteZeit) / 1000, 0.1);
  letzteZeit = jetzt;
  pruefKnopf.disabled = generation === 0 && !pruefung; // in Generation 0 gibt es noch keinen Sieger
  // Während einer Prüfung rechnet nur der Prüfling; das Training wartet.
  const rechne = pruefung ? rechnePruefSchritt : rechneSchritt;
  if (pausiert) {
    // nichts rechnen, nur das stehende Bild zeichnen
  } else if (tempo === 'ergebnis') {
    const ende = performance.now() + RECHENZEIT_JE_BILD;
    while (performance.now() < ende) for (let i = 0; i < 100; i++) rechne();
  } else {
    vorrat += dt * tempo;
    while (vorrat >= W.ZEITSCHRITT) { rechne(); vorrat -= W.ZEITSCHRITT; }
  }
  if (pruefung) {
    zeichnePruefung();
    zeichnePruefKarte();
    zeichneGehirn(pruefung.gehirn, pruefung.z, pruefung.welt);
  } else {
    zeichneFlug();
    zeichneKarte();
    zeichneGehirn();
  }
  zeichneKurve();
  requestAnimationFrame(bild);
}

knoepfeAuffrischen();
neuStart();
requestAnimationFrame(bild);
