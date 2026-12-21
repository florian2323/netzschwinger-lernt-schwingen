// Das Gehirn: ein kleines neuronales Netz. Für alle Welten gleich.
// Es ist nur eine Liste von Zahlen (Gewichten). Lernen heißt: bessere Zahlen finden.
//
//   Eingaben (was der Bot sieht) ──► versteckte Neuronen ──► Ausgaben (was er tut)
//
// Jedes Neuron rechnet: jede Eingabe × ihr Gewicht, alles zusammenzählen, plus ein eigener Grundwert
// (die „Neigung“), dann mit tanh in den Bereich −1 bis +1 stauchen.

// Ein neues Gehirn mit zufälligen Gewichten zwischen −1 und +1.
export function neuesGehirn(zufall, eingaben, versteckte, ausgaben) {
  const zufaellig = (n) => Array.from({ length: n }, () => zufall() * 2 - 1);
  return {
    eingaben, versteckte, ausgaben,
    // je verstecktes Neuron: ein Gewicht je Eingabe plus eine Neigung
    schicht1: zufaellig(versteckte * (eingaben + 1)),
    // je Ausgabe: ein Gewicht je verstecktem Neuron plus eine Neigung
    schicht2: zufaellig(ausgaben * (versteckte + 1)),
  };
}

export const zahlDerGewichte = (g) => g.schicht1.length + g.schicht2.length;

// Eine Schicht: aus Werten vorne werden Werte hinten.
function schicht(gewichte, werte, anzahl) {
  const breite = werte.length + 1;
  const ergebnis = new Array(anzahl);
  for (let n = 0; n < anzahl; n++) {
    let summe = gewichte[n * breite + werte.length]; // Neigung
    for (let i = 0; i < werte.length; i++) summe += werte[i] * gewichte[n * breite + i];
    ergebnis[n] = Math.tanh(summe);
  }
  return ergebnis;
}

// Denken: Eingaben rein, Ausgaben raus (je zwischen −1 und +1).
export function denke(g, eingaben) {
  return schicht(g.schicht2, schicht(g.schicht1, eingaben, g.versteckte), g.ausgaben);
}

// Kopie mit kleinen zufälligen Änderungen: jedes Gewicht um bis zu ±staerke verschoben.
export function mutiere(g, zufall, staerke) {
  const verschiebe = (w) => w + (zufall() * 2 - 1) * staerke;
  return { ...g, schicht1: g.schicht1.map(verschiebe), schicht2: g.schicht2.map(verschiebe) };
}
