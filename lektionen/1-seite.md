# Stufe 1: Was Florian verstanden hat

Aus dem Quiz, notiert von Claude. ✅ sitzt, 🟡 teilweise, ❌ Lücke (wird nachgefragt).

## Runde 1 (2026-12-23): Das Gehirn

- ✅ **Gewichte:** Jede Eingabe wird mit einem Gewicht malgenommen; ob 0,3 oder −0,3 besser ist, findet das Ausprobieren heraus.
- ✅ **Züchten:** Die Besten werden Eltern, die Kinder sind mutierte Kopien, die Schlechten fliegen raus.
- ✅ **Glück in Generation 0:** Ein Zufallsgehirn kann zufällig gute Gewichte haben (der 1301-m-Bot).
- 🟡 **„Gewichte werden belohnt“:** Beim Züchten ändert sich während des Flugs nichts am Gehirn; es wird nur ausgewählt, wer Eltern wird (wie die Giraffe). Wichtig für den späteren Vergleich mit RL, wo die Gewichte beim Üben verschoben werden.
- 🟡 **Bewertung:** Gezählt wird die Weite, nicht die Überlebensdauer.
- ❌ **Aufbau des Netzes und die 43 Zahlen:** Florian kannte die mittlere Schicht nicht (dachte: 5 Eingaben, 5 Gewichte). Erklärt: 6 versteckte Neuronen × (5 Gewichte + 1 Neigung) = 36, Ausgabe 6 + 1 = 7, zusammen 43. Wozu die mittlere Schicht: Sie erlaubt Regeln mit „und“. Wird in Runde 2 nachgefragt.

## Runde 2 (2026-12-23): Netz, Mischen, Schlupfloch

- ✅ **Wozu versteckte Neuronen:** „Damit das Gehirn mehrere Muster lernen kann, nicht nur eins … je nach Ausgangslage gewinnt ein anderes Set von Inputs.“ Eigenes Beispiel „Anker weit genug vorn, aber nicht zu weit“ ist ein Fenster, das erst mit mittlerer Schicht geht. Lücke aus Runde 1 damit geschlossen.
- ✅ **Zwei Eltern mischen:** Florian sah selbst das Problem: Mittelwerte zweier Netze mit verschieden verteilten Aufgaben ergeben Quark. (In der Forschung bekannt; Lösung z. B. ganze Neuronen übernehmen statt mitteln.)
- 🟡 **Schlupfloch:** „Für die Bots gibt es kein Richtig und Falsch“ sitzt. Ergänzt: Die KI nutzt jedes Schlupfloch der Bewertung, darum hinschauen, wie ein Ergebnis zustande kommt, und Regeln oder Bewertung reparieren, nicht den Bot.
- offen: Was ändern 12 statt 6 versteckte Neuronen? (Runde 3)

## Runde 3 (2026-12-23): Netzgröße, fremde Welten, Mutation

- ✅ **12 statt 6 Neuronen:** „Kann mehr verschiedene Situationen lernen, aber das Lernen dauert länger, weil viel mehr Müll rausgeworfen werden muss.“ Ergänzt: Ein größeres Gehirn kann auch mehr auswendig lernen. Ob es wirklich langsamer wird, ist offen; als Vermutung fürs Experiment notiert.
- ✅ **Wozu fremde Welten:** „Testen, ob sie generelle Prinzipien gelernt haben oder nur die eine Strecke optimiert.“
- 🟡 **Warum 120 s versagt und 300 s nicht:** Florian vermutete eine zufällige Regelmäßigkeit der Strecke. Ergänzt: Es geht um die Menge an Abwechslung (rund 1300 m statt 2800 m gesehen, etwa 140 verschiedene Ankerabstände). Faustregel: mehr verschiedene Übungsbeispiele, weniger Auswendiglernen.
- ✅ **Mutationsstärke:** „Kleinere Spannen: weniger Zufall, aber auch weniger neue Ideen; größere das Gegenteil.“ Ergänzt mit Größen: ±2 macht aus Kindern Zufallsgehirne, ±0,002 bleibt stecken.

## Runde 4 (2026-12-23): Startwert, Messdeckel, Eltern behalten

- ✅ **Fester Startwert:** „Sonst kann man nicht sicher sein, dass es an den Gehirnen lag.“ Ergänzt: Ein einzelner Startwert kann selbst Glück sein; sicher ist ein Vergleich erst mit mehreren Startwerten.
- ❌ **Flache Lernkurve bei 3000 m:** Florian deutete es als „Gen. 10 war schon optimal“. Tatsächlich endete die Welt bei 3000 m: Die Messung hatte einen Deckel. Lehre: Flache Kurve heißt entweder „lernt nicht mehr“ oder „Messung kann es nicht zeigen“; prüfen, welches.
- ✅ **Eltern unverändert behalten:** „Man könnte eine optimale Variante verlieren.“ Ergänzt: Die Kurve des Besten könnte sonst auf und ab springen.

## Stand nach dem Quiz

Sitzt: Gewichte, Züchten, Glück in Gen. 0, wozu versteckte Neuronen, Mischen zweier Eltern (selbst das Problem gesehen), fremde Welten als Test, Mutationsstärke, fester Startwert, Eltern behalten.
Noch wacklig: Messdeckel (Frage 11); dass beim Züchten nur ausgewählt und nichts „belohnt“ wird (wichtig für RL).
