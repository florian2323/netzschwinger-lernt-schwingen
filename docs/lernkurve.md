# Lernkurve

Messpaket: Je Experiment mit festem Zufallsstartwert die Weite des besten und des Durchschnitts-Bots nach 10, 50 und 200 Generationen. Vorher Florians Vermutung festhalten, danach vergleichen.

| Datum | Stufe | Experiment (geänderte Stellschraube) | Vermutung vorher | Bester 10 / 50 / 200 | Mittel 10 / 50 / 200 | Was wir gelernt haben |
|---|---|---|---|---|---|---|
| 2026-12-21 | 1 | Erster Lauf: 50 Bots, 10 Eltern, Mutation ±0,2, 6 versteckte Neuronen, Welt 1, Startwert 1, Nachladezeit 0 s (Seil sofort wieder einhängbar) | Gen. 0: etwa die Hälfte stirbt sofort, einige schaffen 100 m. Gen. 200: nicht unendlich weit, weil man immer Höhe verliert. (Florian; Bestweite selbst gespielt: 515 m, dann über 700 m) | 2128 / 2379 / 2498 m (Zeitgrenze 120 s erreicht) | 962 / 817 / 893 m | Gen. 0: 36 von 50 unter 20 m (17 Lava, 19 pendeln auf der Stelle), 4 über 100 m, der beste schon 1301 m. Die Bots **flattern**: loslassen und neu einhängen fast in jedem Rechenschritt (9 208 Wechsel in 120 s), so gleiten sie fast waagrecht. Schlupfloch der Regeln, kein Schwingen. In fremden Welten 2–6: 150–2258 m, alle in der Lava, also zum großen Teil Welt 1 auswendig gelernt. |
| 2026-12-21 | 1 | Wie oben, aber Nachladezeit 0,3 s (Variante, nicht Standard) | wie oben | 1301 / 1365 / 1365 m (Zeitgrenze erreicht) | 647 / 537 / 561 m | Ab Gen. 10 stößt der Beste an die Zeitgrenze von 120 s, die Messung zeigt danach keinen Fortschritt mehr. In fremden Welten 2–6: 15–724 m, alle in der Lava, also auswendig gelernt. |
