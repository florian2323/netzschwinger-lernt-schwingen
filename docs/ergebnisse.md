# Was ich herausgefunden habe (Stufe 1)

Kleine Spinnen-Bots lernen, sich an Seilen über Lava zu schwingen, ohne dass ihnen jemand sagt, wie. Sie lernen durch Züchten (Neuroevolution): Viele Bots probieren es, die besten werden Eltern der nächsten Generation. Mir geht es dabei nicht um den besten Bot, sondern darum zu verstehen, wie maschinelles Lernen funktioniert und woran es scheitert.

## Der Aufbau in einer Minute

- **Welt:** Seitenansicht, Ankerpunkte an der Decke im Abstand von 10 bis 30 m, 40 m tiefer Lava. Bewertet wird, wie weit ein Bot nach rechts kommt.
- **Was ein Bot sieht:** 5 Zahlen: Höhe, Tempo nach vorn und nach oben, ob er am Seil hängt, wo der nächste Anker ist.
- **Was er tut:** eine einzige Entscheidung, immer wieder: am Seil festhalten oder loslassen.
- **Gehirn:** ein kleines neuronales Netz aus 43 Zahlen, selbst geschrieben, ohne KI-Bibliothek.
- **Züchten:** 50 Bots je Generation. Die 10 besten bleiben und bekommen 40 Kinder mit kleinen zufälligen Änderungen (Mutation).

## Wie ich vorgegangen bin

Vor jedem Experiment habe ich aufgeschrieben, was ich erwarte, und es danach mit der Messung verglichen. Alle Läufe nutzen einen festen Zufallsstartwert, sind also genau wiederholbar. Gemessen wird die Weite des besten Bots und der Durchschnitt aller Bots nach 10, 50 und 200 Generationen. Alle Läufe stehen in der [Lernkurve](lernkurve.md).

## Erkenntnis 1: Der Bot macht, was belohnt wird, nicht, was gemeint war

Schon nach wenigen Generationen kamen die Bots über 2000 m weit. Das sah nach einem Erfolg aus, war aber ein Schlupfloch. Die Bots ließen das Seil fast in jedem Rechenschritt los und hängten es sofort neu ein: 9 208 Wechsel in 120 Sekunden. So glitten sie fast waagrecht durch die Welt, statt zu schwingen. Ein Mensch schafft mit der Taste höchstens 5 bis 7 Drücke pro Sekunde.

**Was ich geändert habe:** Nach dem Loslassen braucht das Seil 0,3 s, bevor es wieder greift. Die Regel gilt für Bots und Menschen gleich. Mit 0,15 s, 0,2 s und 0,3 s kamen die besten Bots ähnlich weit. Mit 0,3 s ist aber jedes Loslassen eine echte Entscheidung.

**Gelernt:** Ein gutes Ergebnis beweist noch nicht, dass das Richtige gelernt wurde. Man muss hinschauen, *wie* es zustande kommt.

## Erkenntnis 2: Auswendiglernen hängt von der Abwechslung im Training ab

Alle Bots üben in derselben Welt. Haben sie das Schwingen gelernt oder nur diese eine Welt auswendig? Das zeigt sich nur in Welten, in denen nie geübt wurde.

| Training | Weite in der Übungswelt | Weite in 5 fremden Welten |
|---|---|---|
| Flüge bis 120 s (sie sehen etwa 1300 m der Welt) | 1365 m | 15 bis 724 m, alle in der Lava |
| Flüge bis 300 s (sie sehen etwa 2800 m der Welt) | 2802 m | 2461 bis 2871 m |

Mit kurzen Flügen sahen die Bots nur einen Teil der Welt und versagten in fremden Welten. Mit längeren Flügen sahen sie rund 140 verschiedene Ankerabstände. Dann lohnte sich Auswendiglernen nicht mehr, sie lernten wirklich schwingen.

Zum Vergleich habe ich in jeder fremden Welt frische Bots 10 Generationen lang nur dort trainiert. Sie kamen 1456 bis 2085 m weit, also weniger weit als der Bot, der die Welt nie gesehen hatte. Fair ist dieser Vergleich nicht: Er hatte 200 Generationen Übung, sie nur 10.

**Gelernt:** Prüfen immer mit Daten, die im Training nie vorkamen. Und mehr Abwechslung im Training hilft gegen Auswendiglernen.

## Erkenntnis 3: Die Messung selbst kann täuschen

Zweimal zeigte die Lernkurve keinen Fortschritt mehr, obwohl die Bots besser wurden. Einmal stießen sie an die Zeitgrenze eines Flugs, einmal ans Ende der Welt bei 3000 m. Eine Messung mit Obergrenze kann nicht zeigen, was darüber liegt.

## Wo ich mich verschätzt habe

| Vermutung vorher | Gemessen |
|---|---|
| In Generation 0 (reiner Zufall) stirbt etwa die Hälfte sofort, einige schaffen 100 m. | 36 von 50 bleiben unter 20 m, 4 schaffen über 100 m, einer zufällig sogar 1301 m. |
| Ein Bot aus Welt 1 schneidet in fremden Welten gut ab, aber schlechter als Bots, die 10 Generationen dort trainiert haben. | Erster Teil stimmt, zweiter nicht: Er war überall besser. |

## Was als Nächstes kommt

- **Wie viele Eltern?** Meine Vermutung: 2 Eltern werden schnell gut, kommen aber am Ende weniger weit, weil weniger ausprobiert wird. 10 sind ebenfalls nicht optimal, 5 könnten der beste Mittelweg sein.
- **Fair gegenüber dem Menschen:** Der Bot bekommt sein Tempo als exakte Zahlen, ein Mensch muss es aus der Bewegung schätzen. Ich will testen, wie gut der Bot ist, wenn er das auch muss.
- **Stufe 2:** dieselben Gehirne in einer Welt, die wie 3D aussieht.

## Selbst ansehen

```
npm install
npm run dev
```

Dann im Browser: `http://localhost:5174` zum Selbstspielen und `http://localhost:5174/zuschauen.html`, um den Bots beim Lernen zuzusehen. Dort gibt es eine Lernkurve, das Gehirn des besten Bots als Bild, die Spuren der letzten 10 Generationen und einen Knopf, der den besten Bot in eine fremde Welt schickt.

**Werkzeuge:** JavaScript, Vite, Vitest (13 Tests, die Eigenschaften prüfen, zum Beispiel „ein Pendel verliert in 20 s höchstens 3 % Energie“). Den Code habe ich mit Claude Code geschrieben. Vermutungen, Experimente und Entscheidungen sind meine.
