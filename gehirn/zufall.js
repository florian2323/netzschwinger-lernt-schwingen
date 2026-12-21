// Zufallszahlen mit festem Startwert: Gleicher Startwert ergibt immer dieselbe Folge.
// So lassen sich Welten und später Lernkurven genau wiederholen.
// Verfahren: „Mulberry32“, ein kleiner, bekannter Zufallsgenerator (kein Lernstoff, nur Werkzeug).
export function zufallsQuelle(startwert) {
  let s = startwert >>> 0;
  return function zufall() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; // Zahl zwischen 0 und 1
  };
}
