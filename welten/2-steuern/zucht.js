// Stellschrauben fürs Züchten in Welt 2. Training (npm run trainieren2) und Zuschauen (zuschauen2.html) nutzen dieselben.
// Startwerte wie in Welt 1, damit der Vergleich fair ist. Florian dreht hier.
export const ZAHL_BOTS = 50;          // je Generation. Mehr: mehr verschiedene Versuche, aber langsamer.
export const ELTERN = 10;             // so viele der Besten bleiben und werden Eltern. Wenige: schneller Fortschritt, aber alle werden sich ähnlich.
export const MUTATIONS_STAERKE = 0.2; // jedes Gewicht der Kinder verschiebt sich um bis zu ± so viel. Größer: mutigere Sprünge, aber Gutes geht leichter kaputt.
export const VERSTECKTE = 6;          // Neuronen in der Mitte. Mehr: kann kompliziertere Regeln lernen, braucht aber mehr Gewichte zum Einstellen.
export const WELT_NUMMER = 1;         // in dieser Welt wird geübt
export const STARTWERT = 1;           // Zufall für Gehirne und Mutation. Gleicher Wert = gleiche Lernkurve.
