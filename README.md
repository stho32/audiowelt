# Audiowelt

**[Musikplayer auf GitHub Pages öffnen](https://stho32.github.io/audiowelt/)** und auf **Starten** klicken.

Audiowelt erzeugt ein endloses Drum-&-Bass-Set direkt im Browser. Nach etwa drei Minuten mischt der Auto-DJ über vier Takte den nächsten Song ein. Mit **Nächster Song** kannst du den Übergang vorziehen.

## Was bleibt, was wechselt?

Jeder Song hat eigene Melodien für Strophe und Refrain. Beim nächsten Titel wechseln Tonart, Länge der Akkordfolge und Spielweise der Melodie. Auf lange, gehaltene Töne können zum Beispiel schnelle Arpeggios oder ein versetzter Rhythmus folgen.

Der Synthesizer erzeugt auch die Stimmen: Eine zweite Stimme antwortet dem wortlosen Gesang, im Refrain kommt ein Chor dazu. Gelegentlich übernimmt eine tiefe Rap-Stimme.

## Den Mix steuern

| Bedienelement | Funktion |
| --- | --- |
| Tempo | Zwischen 140 und 200 BPM einstellen. |
| Wechsel nach | Festlegen, nach wie vielen Takten der Generator den Beat variiert. |
| Variation | Bestimmen, wie viele Gruppen pro Wechsel variieren dürfen. |
| Auto-DJ | Zusätzliche Breaks und Wiederholungen ein- oder ausschalten. |
| Gesang und Spurmixer | Die acht Spuren einzeln regeln oder stummschalten. |
| Neu mischen | Ein neues Set beginnen. |

## Lokal starten

Das Repository herunterladen und `index.html` in einem aktuellen Browser öffnen. Die Anwendung nutzt die Web Audio API und läuft ohne Installation, Server oder externe Audiodateien.

Die Tests des Musikgenerators laufen mit Node.js 20 oder neuer:

```sh
node --test musik.test.js
```
