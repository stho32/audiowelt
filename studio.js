"use strict";
(() => {
    const tempoDomElement = document.querySelector("#tempo");
    const variationDomElement = document.querySelector("#variation");
    const spielenDomElement = document.querySelector("#spielen");
    const fortschrittDomElement = document.querySelector("#fortschritt");
    const musterListe = [];
    const pegelListe = [];
    let intervall = 8;
    let stand = spieleSet(null, 0);
    let mix = stand;
    let ton;
    let studio;
    let laeuft = false;
    let neuMischen = false;
    let weiterschalten = false;
    let songbeginn = 0;
    let anzahlSchritte = 0;
    let zeit = 0;
    const anzeige = [];

    function init() {
        verbindePegel(document.querySelector(".pegel"));
        const namen = ["Kick", "Snare", "Hi-Hat", "Bass", "Synth", "Hauptstimme", "Zweitstimme", "Chor"];
        const farben = ["#ff76ac", "#ffa779", "#ffd675", "#59e1ca", "#b99aff", "#80caff", "#ef99ee", "#9edeff"];
        const pegel = [88, 76, 58, 84, 64, 72, 54, 57];
        namen.forEach((name, index) => baueSpur(name, farben[index], pegel[index]));
        verbindeGenerator();
        zeigeTakt(stand, -1);
        spielenDomElement.onclick = schalteWiedergabe;
        const djDomElement = document.querySelector("#dj");
        djDomElement.onclick = () => {
            const aktiv = djDomElement.ariaPressed !== "true";
            djDomElement.ariaPressed = String(aktiv);
            djDomElement.textContent = "Aus";
            if (aktiv) djDomElement.textContent = "An";
            zeigeAktion(mix, -1);
        };
        document.querySelector("#mischen").onclick = mische;
        const weiterDomElement = document.querySelector("#weiter");
        weiterDomElement.onclick = () => {
            if (!ton || anzahlSchritte === 0) {
                stand = legeAuf(stand.danachPlatte, stand.nummer + 1, 0);
                mix = stand;
                zeigeTakt(stand, -1);
                return;
            }
            weiterschalten = true;
            weiterDomElement.disabled = true;
        };
    }

    function baueSpur(name, farbe, pegel) {
        const spurDomElement = document.querySelector("template").content.firstElementChild.cloneNode(true);
        spurDomElement.style.setProperty("--farbe", farbe);
        spurDomElement.querySelector("label").textContent = name;
        spurDomElement.querySelector("button").setAttribute("aria-label", `${name} stummschalten`);
        const reglerDomElement = spurDomElement.querySelector("input");
        reglerDomElement.setAttribute("aria-label", `Lautstärke ${name}`);
        reglerDomElement.value = pegel;
        const musterDomElement = spurDomElement.querySelector(".muster");
        musterDomElement.innerHTML = "<i></i>".repeat(16);
        musterListe.push(musterDomElement);
        let bereich = "#spuren";
        if (musterListe.length > 5) bereich = "#gesang";
        document.querySelector(bereich).append(spurDomElement);
        verbindePegel(spurDomElement);
    }

    function verbindePegel(zeileDomElement) {
        const tasteDomElement = zeileDomElement.querySelector("button");
        const reglerDomElement = zeileDomElement.querySelector("input");
        pegelListe.push({tasteDomElement, reglerDomElement});
        tasteDomElement.onclick = () => {
            const stumm = tasteDomElement.ariaPressed !== "true";
            tasteDomElement.ariaPressed = String(stumm);
            let symbol = "#laut";
            if (stumm) symbol = "#stumm";
            tasteDomElement.querySelector("use").setAttribute("href", symbol);
            stellePegelEin();
        };
        verbindeRegler(reglerDomElement, wert => `${wert} %`, stellePegelEin);
    }

    function stellePegelEin() {
        if (!studio) return;
        const verstaerker = [studio.ausgang, ...studio.spuren];
        pegelListe.forEach(({tasteDomElement, reglerDomElement}, index) => {
            let wert = reglerDomElement.valueAsNumber / 100;
            if (tasteDomElement.ariaPressed === "true") wert = 0;
            verstaerker[index].gain.setTargetAtTime(wert, ton.currentTime, .012);
        });
    }

    function verbindeGenerator() {
        verbindeRegler(tempoDomElement, wert => `${wert} BPM`);
        const [wenigerDomElement, mehrDomElement] = document.querySelectorAll(".tempo button");
        wenigerDomElement.onclick = () => verschiebeTempo(-1);
        mehrDomElement.onclick = () => verschiebeTempo(1);
        for (const anzahl of [1, 2, 4, 8, 16, 32]) {
            const tasteDomElement = document.createElement("button");
            tasteDomElement.type = "button";
            tasteDomElement.textContent = anzahl;
            tasteDomElement.onclick = () => waehleIntervall(anzahl);
            document.querySelector("#wahl").append(tasteDomElement);
        }
        waehleIntervall(intervall);
        verbindeRegler(variationDomElement, wert => {
            if (wert === 1) return "1 Gruppe";
            if (wert === 4) return "Alle Gruppen";
            return `${wert} Gruppen`;
        });
    }

    function verschiebeTempo(delta) {
        tempoDomElement.valueAsNumber += delta;
        tempoDomElement.oninput();
    }

    function verbindeRegler(reglerDomElement, formatiere, anwenden) {
        const ausgabeDomElement = document.querySelector(`output[for="${reglerDomElement.id}"]`) ||
            reglerDomElement.parentElement.querySelector("output");
        reglerDomElement.oninput = () => {
            const minimum = Number(reglerDomElement.min);
            const maximum = Number(reglerDomElement.max || 100);
            const wert = reglerDomElement.valueAsNumber;
            reglerDomElement.style.setProperty("--wert", `${100 * (wert - minimum) / (maximum - minimum)}%`);
            ausgabeDomElement.value = formatiere(wert);
            if (anwenden) anwenden();
        };
        reglerDomElement.oninput();
    }

    function waehleIntervall(anzahl) {
        intervall = anzahl;
        for (const tasteDomElement of document.querySelectorAll("#wahl button")) {
            tasteDomElement.ariaPressed = String(Number(tasteDomElement.textContent) === intervall);
        }
        document.querySelector("#intervall").textContent = `${anzahl} Takte`;
        if (anzahl === 1) document.querySelector("#intervall").textContent = "1 Takt";
        fortschrittDomElement.innerHTML = "<i></i>".repeat(anzahl);
        zeigeTakt(stand, -1);
    }

    function mische() {
        if (laeuft) {
            neuMischen = true;
            document.querySelector("#mischen").disabled = true;
            return;
        }
        if (ton) {
            ton.close();
            ton = undefined;
            studio = undefined;
            anzeige.length = 0;
            anzahlSchritte = 0;
            zeit = 0;
            document.querySelector("time").textContent = "00:00";
            spielenDomElement.querySelector("span").textContent = "Starten";
        }
        stand = spieleSet(null, 0);
        mix = stand;
        weiterschalten = false;
        neuMischen = false;
        document.querySelector("#mischen").disabled = false;
        zeigeTakt(stand, -1);
    }

    async function schalteWiedergabe() {
        spielenDomElement.disabled = true;
        try {
            if (!ton) {
                ton = new AudioContext();
                studio = erzeugeStudio(ton);
                stellePegelEin();
            }
            if (laeuft) await ton.suspend();
            else await ton.resume();
            laeuft = !laeuft;
            zeigeWiedergabe();
            if (laeuft) requestAnimationFrame(aktualisiere);
            document.querySelector("[role=alert]").textContent = "";
        } catch (fehler) {
            document.querySelector("[role=alert]").textContent = `Audiofehler: ${fehler.message}`;
        } finally {
            spielenDomElement.disabled = false;
        }
    }

    function zeigeWiedergabe() {
        document.querySelector(".pult").classList.toggle("spielt", laeuft);
        zeigeAktion(mix, -1);
        let text = "Weiter";
        let symbol = "#start";
        if (laeuft) {
            text = "Pause";
            symbol = "#pause";
        }
        spielenDomElement.querySelector("span").textContent = text;
        spielenDomElement.querySelector("use").setAttribute("href", symbol);
    }

    function plane() {
        if (!laeuft) return;
        const jetzt = ton.currentTime;
        let vorlauf = .14;
        if (document.hidden) vorlauf = 2.5;
        zeit = Math.max(zeit, jetzt + .01);
        while (zeit < jetzt + vorlauf) {
            const schritt = anzahlSchritte % 16;
            if (schritt === 0) beginneTakt();
            const dauer = 15 / tempoDomElement.valueAsNumber;
            studio.spiele(mix, schritt, zeit, dauer);
            anzeige.push({zeit, stand:mix, schritt});
            zeit += dauer;
            anzahlSchritte++;
        }
        if (document.hidden) anzeige.splice(0, Math.max(0, anzeige.length - 40));
    }

    function beginneTakt() {
        if (neuMischen) stand = spieleSet(null, zeit);
        else if (anzahlSchritte > 0) {
            stand = spieleSet(stand, zeit, tempoDomElement.valueAsNumber, intervall, variationDomElement.valueAsNumber, weiterschalten);
        }
        weiterschalten = false;
        mix = mischeTakt(stand, document.querySelector("#dj").ariaPressed === "true");
        neuMischen = false;
        document.querySelector("#mischen").disabled = false;
    }

    function aktualisiere() {
        if (!laeuft) return;
        const jetzt = ton.currentTime;
        while (anzeige.length && anzeige[0].zeit <= jetzt) {
            const eintrag = anzeige.shift();
            zeigeTakt(eintrag.stand, eintrag.schritt);
        }
        const laufzeit = Math.max(0, jetzt - songbeginn);
        const minuten = Math.floor(laufzeit / 60);
        const sekunden = Math.floor(laufzeit % 60);
        document.querySelector("time").textContent = `${zweistellig(minuten)}:${zweistellig(sekunden)}`;
        requestAnimationFrame(aktualisiere);
    }

    function zweistellig(zahl) {
        return String(zahl).padStart(2, "0");
    }

    function zeigeTakt(komposition, position) {
        zeigeAktion(komposition, position);
        if (position <= 0) zeigeSong(komposition);
        const takt = Math.min(komposition.takt, intervall);
        document.querySelector("#takt").textContent = `Takt ${zweistellig(takt)} / ${zweistellig(intervall)}`;
        Array.from(fortschrittDomElement.children).forEach((teilDomElement, index) => {
            teilDomElement.classList.toggle("aktiv", index < takt);
        });
        zeigeSpuren(komposition, position);
    }

    function zeigeSong(komposition) {
        songbeginn = komposition.startzeit;
        const {platte, danachPlatte, folge} = komposition;
        document.querySelector("#titel").textContent = `${zweistellig(komposition.nummer)} · ${platte.titel}`;
        document.querySelector("#tonart").textContent = akkordname("Fm", platte.halbtoene).slice(0, -1) + "-Moll";
        document.querySelector("#warteschlange").textContent = `Als Nächstes: ${danachPlatte.titel}`;
        document.querySelector("#weiter").disabled = weiterschalten || komposition.teil === "Überleitung";
        document.querySelector("#teil").textContent = `${komposition.teil} · ${komposition.abschnittTakt}/${komposition.form.laenge}`;
        document.querySelector("#bassfarbe").textContent = komposition.form.bassfarbe.name;
        document.querySelector("#danach").textContent = `Danach: ${komposition.danach}`;
        const folgeDomElement = document.querySelector("#akkordfolge");
        folgeDomElement.replaceChildren();
        folge.forEach((akkord, index) => {
            const akkordDomElement = document.createElement("b");
            akkordDomElement.textContent = akkordname(akkord, platte.halbtoene);
            akkordDomElement.classList.toggle("aktiv", index === komposition.akkordIndex);
            folgeDomElement.append(akkordDomElement);
        });
        document.querySelector("#klang").textContent = komposition.farbe.name;
    }

    function zeigeSpuren(komposition, position) {
        musterListe.forEach((musterDomElement, index) => {
            musterDomElement.parentElement.classList.toggle("pausiert", !/\d/.test(komposition.spuren[index]));
            Array.from(musterDomElement.children).forEach((teilDomElement, schlag) => {
                teilDomElement.classList.toggle("aktiv", /\d/.test(komposition.spuren[index][schlag]));
                teilDomElement.classList.toggle("jetzt", schlag === position);
            });
        });
    }

    function zeigeAktion(komposition, position) {
        const pultDomElement = document.querySelector(".pult");
        pultDomElement.classList.toggle("schlag", position >= 0 && position % 4 < 2);
        pultDomElement.classList.toggle("dreht", komposition.position === 7 ||
            (komposition.position >= komposition.plan.beginn && komposition.position < 4));
        let text = komposition.aktion || "Bereit";
        const aktiv = document.querySelector("#dj").ariaPressed === "true";
        if (!laeuft) text = "Bereit für Breaks und Repeats";
        if (!aktiv) text = "Manueller Mix";
        const aktionDomElement = document.querySelector("#aktion");
        if (aktionDomElement.textContent !== text) aktionDomElement.textContent = text;
    }

    init();
    document.addEventListener("visibilitychange", plane);
    setInterval(plane, 25);
})();
