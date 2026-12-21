// Züchten (Neuroevolution): Die Besten bleiben und werden Eltern, die übrigen Plätze füllen ihre Kinder.
// Für alle Welten gleich: Was „gut“ heißt, sagt die Bewertung, die die Welt liefert.
import { mutiere } from './netz.js';

// bewertet: Liste von { gehirn, bewertung }. Ergebnis: die Gehirne der nächsten Generation.
export function naechsteGeneration(bewertet, zufall, { eltern, mutationsStaerke }) {
  const sortiert = [...bewertet].sort((a, b) => b.bewertung - a.bewertung);
  const besten = sortiert.slice(0, eltern).map((b) => b.gehirn);
  const neue = [...besten]; // die Eltern selbst bleiben unverändert dabei, so geht nichts Gutes verloren
  while (neue.length < bewertet.length) {
    const elternteil = besten[Math.floor(zufall() * besten.length)];
    neue.push(mutiere(elternteil, zufall, mutationsStaerke));
  }
  return neue;
}
