"use strict";

const akkorde = {
    Fm: {grundton:"4", quinte:"1", lage:"146"},
    Des: {grundton:"2", quinte:"6", lage:"246"},
    As: {grundton:"6", quinte:"3", lage:"136"},
    Es: {grundton:"3", quinte:"7", lage:"357"},
    Cm: {grundton:"1", quinte:"5", lage:"135"}
};

const themen = [
    {
        folge:["Fm", "Des", "As", "Es"],
        bass:"G.....G...Q..G..",
        melodie:["4..6..8...6.4...", "4..6..9...6.....", "3..6..8...6.3...", "5.....3..5..7...", "7..5..3.....5..."]
    },
    {
        folge:["Fm", "Es", "Des", "Cm"],
        bass:"G..G...Q..G.....",
        melodie:["..8.6..4....1...", "..7.5..3....5...", "..9.6..4....2...", "..8.5..3..1.....", "..3.5..8..5.3..."]
    },
    {
        folge:["Fm", "As", "Des", "Es"],
        bass:"G....Q..G....G..",
        melodie:["4.....6.4..1..4.", "6.....8.6..3..6.", "6.....9.6..4..6.", "7.....5.3..5....", "3..5..7...5....."]
    },
    {
        folge:["Des", "Es", "Fm", "Cm"],
        bass:"G......G..Q.G...",
        melodie:["..2..4..6.....4.", "..3..5..7.....5.", "..4..6..8.....6.", "5..3....1.....3.", "8....5..3..1...."]
    },
    {
        folge:["Fm", "Cm", "Des", "As"],
        bass:"G..Q..G...G...Q.",
        melodie:["8...6.4....6....", "8...5.3....5....", "9...6.4....6....", "8...6.3....1....", "3..6..8.....6..."]
    }
];

const klangfarben = [
    {name:"Samt", welle:"triangle", oberton:2, anteil:.16, dauer:1.6},
    {name:"Glas", welle:"sine", oberton:3, anteil:.38, dauer:1.9},
    {name:"Neon", welle:"triangle", oberton:2, anteil:.46, dauer:1.15},
    {name:"Perle", welle:"sine", oberton:4, anteil:.29, dauer:.86}
];

const muster = [
        ["9.........9.....","9.....7...9.....","9........79....6","9..6......9..7..","9.....7..9......"],
        ["....9.......9...","....9..2....9..3","....9......39...","....9..3....9.2.","...29.......9..2"],
        ["5362536253625362","5.735.625.735.72","3.7.337.3.7.3372","5272527352725273","4.72527.4.725272"],
        themen
];

const bassfarben = [
    {name:"Sub", breite:.003, oberton:.085, grenze:320, resonanz:0},
    {name:"Reese", breite:.036, oberton:.18, grenze:940, resonanz:2},
    {name:"Wobble", breite:.015, oberton:.16, grenze:1350, resonanz:5},
    {name:"Pluck", breite:.007, oberton:.19, grenze:1750, resonanz:4}
];

function neuePlatte(vorher) {
    const halbtoene = waehle([-2,-1,0,1,2,3,4].filter(wert => wert !== vorher?.halbtoene));
    const laenge = waehle([2,4,6,8].filter(wert => wert !== vorher?.folge.length));
    const folge = akkordfolge(laenge, "Fm");
    const refrain = akkordfolge(laenge, waehle(["As", "Des"]));
    const strophe = neuesMotiv(folge, vorher?.strophe);
    const hook = neuesMotiv(refrain, vorher?.hook, strophe.art);
    const titel = waehle(["Nacht", "Sternen", "Wellen", "Morgen", "Mond", "Sonnen", "Neon", "Polar", "Sommer", "Regen"].filter(wort => !vorher?.titel.startsWith(wort))) +
        waehle(["licht", "flug", "wind", "strom", "puls", "rauschen", "tanz", "spur", "meer", "klang"]);
    const kick = waehle(muster[0].filter(folge => folge !== vorher?.kick));
    const becken = waehle(muster[2].filter(folge => folge !== vorher?.becken));
    const klang = waehle(klangfarben.filter(farbe => farbe !== vorher?.klang));
    const bass = waehle(bassfarben.filter(farbe => farbe !== vorher?.bass));
    return {titel, halbtoene, folge, refrain, strophe, hook, kick, becken, klang, bass};
}

function akkordfolge(laenge, beginn) {
    const anschluss = {
        Fm:["Des","As","Es","Cm"], Des:["Es","As","Fm"],
        As:["Es","Cm","Des"], Es:["Fm","Cm","As"], Cm:["Des","Fm","Es"]
    };
    const folge = [beginn];
    while (folge.length < laenge - 1) folge.push(waehle(anschluss[folge.at(-1)]));
    folge.push(waehle(["Es","Cm","Fm"].filter(ton => ton !== beginn && ton !== folge.at(-1))));
    return folge;
}

function neuesMotiv(folge, vorher, andereArt) {
    const arten = ["Bogen", "Synkope", "Kaskade", "Arpeggio", "Ruf"];
    const art = waehle(arten.filter(wert => wert !== vorher?.art && wert !== andereArt));
    const melodie = komponiereMelodie(folge, art);
    const bass = bassfigur(vorher);
    return {folge, melodie, bass, art};
}

function komponiereMelodie(folge, art) {
    const {ruf, antwort, schluss, richtung} = melodiebauplan(art);
    const saetze = [ruf, antwort, ruf, schluss, ruf, antwort, schluss, ruf];
    if (folge.length === 6) saetze.push(ruf, antwort, ruf, schluss);
    const motiv = waehle([0, 1, 2]);
    let vorher = waehle([2, 4, 6, 8]);
    return saetze.map((einsatz, takt) => {
        const noten = Array(16).fill(".");
        const akkord = akkorde[folge[takt % folge.length]];
        const toene = [...akkord.lage].map(Number);
        for (const ton of [1, 2]) {
            if (toene.includes(ton)) toene.push(ton + 7);
        }
        einsatz.forEach((schritt, index) => {
            const bewegung = richtung[index % richtung.length];
            let ziel = vorher + bewegung;
            if (index === 0 && einsatz === ruf) ziel = toene[motiv];
            if (einsatz === antwort) ziel = vorher - bewegung;
            if (ziel > 9 || ziel < 1) ziel = vorher - (ziel - vorher);
            let ton = naechsterAkkordton(toene, ziel, vorher);
            const durchgang = index > 0 && schritt % 4 !== 0 && einsatz[index + 1] - schritt <= 2;
            if (durchgang && art === "Kaskade") ton = vorher + Math.sign(ziel - vorher);
            if (einsatz === schluss && index === einsatz.length - 1) ton = Number(akkord.grundton);
            noten[schritt] = String(ton);
            vorher = ton;
        });
        return noten.join("");
    });
}

function melodiebauplan(art) {
    const richtung = waehle([-1, 1]);
    switch (art) {
        case "Bogen":
            return {ruf:[0, waehle([7,10])], antwort:[waehle([2,4])], schluss:[0,6,12], richtung:[2,4,-2]};
        case "Synkope":
            return {ruf:[waehle([1,3]),6,11,14], antwort:[2,5,10], schluss:[3,7,10,13], richtung:[-2,3,-4,2]};
        case "Kaskade":
            return {ruf:[0,2,4,6,8,waehle([10,11]),12], antwort:[4,6,8,10,12,14], schluss:[0,2,4,8,12], richtung:[richtung,richtung,richtung,-richtung]};
        case "Arpeggio":
            return {ruf:[0,3,6,9,12,14], antwort:[0,3,6,10,waehle([12,14])], schluss:[0,3,6,12], richtung:[2,2,2,-2,-2,-2]};
        case "Ruf":
            return {ruf:[waehle([0,2]),4,7], antwort:[8,11,14], schluss:[0,10], richtung:[-4,5,-2]};
        default: throw new Error("Unbekannte Melodieart");
    }
}

function naechsterAkkordton(toene, ziel, vorher) {
    let auswahl = toene;
    if (ziel !== vorher) auswahl = toene.filter(ton => ton !== vorher);
    return auswahl.reduce((bester, ton) => {
        if (Math.abs(ton - ziel) < Math.abs(bester - ziel)) return ton;
        return bester;
    });
}

function bassfigur(vorher) {
    const bass = Array(16).fill(".");
    bass[0] = "G";
    bass[waehle([3,5,6,7])] = waehle(["G","Q"]);
    bass[waehle([8,10,11])] = "G";
    bass[waehle([13,14,15])] = waehle(["G","Q"]);
    if (bass.join("") === vorher?.bass) bass[2] = "Q";
    return bass.join("");
}

function akkordname(akkord, halbtoene) {
    const namen = ["C","Des","D","Es","E","F","Fis","G","As","A","B","H"];
    const grundton = {Fm:5, Des:1, As:8, Es:3, Cm:0};
    const name = namen[(grundton[akkord] + halbtoene + 12) % 12];
    if (akkord.endsWith("m")) return name + "m";
    return name;
}

function spieleSet(vorher, zeit, tempo, intervall, variation, weiterschalten = false) {
    if (!vorher) return legeAuf(neuePlatte(), 1, zeit);
    if (vorher.teil === "Überleitung" && vorher.ende) {
        return legeAuf(vorher.danachPlatte, vorher.nummer + 1, zeit);
    }
    const takt = spieleSong(vorher, intervall, variation, vorher.platte);
    const stand = {...takt, nummer:vorher.nummer, startzeit:vorher.startzeit,
        danachPlatte:vorher.danachPlatte, songTakt:vorher.songTakt + 1};
    if (vorher.teil === "Überleitung") return blendeUeber(stand, vorher.abschnittTakt + 1);
    // Vier Takte Überleitung, auf die nächste Vierergruppe gerundet.
    const wechselFaellig = vorher.songTakt % 4 === 0 && zeit - vorher.startzeit >= 180 - 6 * 240 / tempo;
    if (weiterschalten || wechselFaellig) return blendeUeber(stand, 1);
    return stand;
}

function legeAuf(platte, nummer, startzeit) {
    const danachPlatte = neuePlatte(platte);
    return {...spieleSong(null, undefined, undefined, platte), nummer, startzeit, danachPlatte, songTakt:1};
}

function blendeUeber(stand, abschnittTakt) {
    const {platte, danachPlatte} = stand;
    const stille = ".".repeat(16);
    const spuren = [platte.kick, "....9.......9...", danachPlatte.becken, stille, stille, stille, stille, stille];
    if (abschnittTakt <= 2) {
        spuren[3] = akkorde[stand.akkord].grundton + ".....-.........";
        spuren[4] = stand.spuren[4];
    }
    if (abschnittTakt === 3) spuren[0] = danachPlatte.kick;
    if (abschnittTakt === 4) {
        spuren[0] = stille;
        spuren[1] = "7...7...7.7.89..";
    }
    return {...stand, spuren, abschnittTakt, teil:"Überleitung", danach:danachPlatte.titel,
        ende:abschnittTakt === 4, rolle:"Pause", form:{...stand.form, laenge:4}};
}

function spieleSong(vorher, intervall, variation, platte) {
    if (!platte) platte = vorher?.platte || neuePlatte();
    const wechsel = vorher && vorher.abschnittTakt === vorher.form.laenge;
    const takt = komponiere(vorher, intervall, variation, wechsel);
    const form = bestimmeForm(vorher, platte, wechsel);
    let abschnittTakt = 1;
    if (vorher && !wechsel) abschnittTakt = vorher.abschnittTakt + 1;
    const [teil, danach] = form.teile;
    const ende = abschnittTakt === form.laenge;
    const partitur = setzeThemaEin(takt, form, teil, abschnittTakt, platte);
    return {...partitur, platte, form, runde:form.runde, teil, danach, abschnittTakt, ende};
}

function bestimmeForm(vorher, platte, wechsel) {
    if (!vorher) return { ...neueForm(1), laenge:4, bassfarbe:platte.bass };
    if (!wechsel) return vorher.form;
    const form = naechsterTeil(vorher.form);
    const teil = form.teile[0];
    let laenge = waehle([4, 8]);
    if (teil.startsWith("Strophe") || teil === "Refrain") {
        laenge = waehle([8, 8, 16]);
        if (platte.folge.length === 6) laenge = 12;
    }
    const auswahl = bassfarben.filter(farbe => farbe !== vorher.form.bassfarbe);
    return {...form, laenge, bassfarbe:waehle(auswahl)};
}

function neueForm(runde) {
    const teile = ["Strophe 1"];
    if (Math.random() < .4) teile.push("Aufbau");
    teile.push("Refrain");
    if (Math.random() < .65) teile.push(waehle(["Break", "Bridge"]));
    teile.push("Strophe 2");
    if (Math.random() < .55) teile.push("Aufbau");
    teile.push("Refrain", waehle(["Break", "Bridge"]), "Strophe 1");
    if (runde === 1) teile.unshift("Intro");
    return {runde, teile};
}

function naechsterTeil(form) {
    if (form.teile.length === 2) {
        return neueForm(form.runde + 1);
    }
    return {...form, teile:form.teile.slice(1)};
}

function setzeThemaEin(takt, form, teil, abschnittTakt, platte) {
    const gruppen = takt.gruppen.slice();
    const hook = teil === "Refrain" || teil === "Aufbau";
    let folge = platte.folge;
    if (hook) {
        folge = platte.refrain;
        gruppen[3] = platte.hook;
    } else if (teil === "Intro" || teil.startsWith("Strophe")) {
        gruppen[3] = platte.strophe;
    }
    const akkordIndex = (abschnittTakt - 1) % folge.length;
    const partitur = arrangiere(gruppen, takt.position, takt.takt, takt.farbe, takt.plan, folge[akkordIndex], abschnittTakt - 1);
    partitur.folge = folge;
    partitur.akkordIndex = akkordIndex;
    const stille = ".".repeat(16);
    const spuren = partitur.spuren;
    if (teil === "Intro") {
        spuren[0] = platte.kick;
        spuren[2] = platte.becken;
        partitur.farbe = platte.klang;
        if (takt.position < 2) spuren[3] = stille;
        if (takt.position < 3) spuren[1] = stille;
        spuren[5] = stille;
        partitur.rolle = "Pause";
    }
    if (teil === "Break" || teil === "Bridge") {
        spuren[0] = stille;
        spuren[1] = stille;
        if (teil === "Break") spuren[3] = stille;
    }
    if (teil === "Aufbau") {
        spuren[3] = stille;
        const stufe = Math.floor((abschnittTakt - 1) * 4 / form.laenge);
        spuren[1] = ["....7.......7...", "7...7...7...7...", "7.5.7.5.7.5.7.5.", "7365736573657365"][stufe];
    }
    if (teil === "Refrain") {
        spuren[0] = platte.kick;
        spuren[2] = platte.becken;
        partitur.farbe = platte.klang;
        if (takt.position % 4 === 0) partitur.rolle = "Gesang";
    }
    if (partitur.rolle === "Gesang") spuren[5] = gesangslinie(partitur);
    ergaenzeEnsemble(partitur, teil);
    return partitur;
}

function gesangslinie({spuren, akkord}) {
    const lage = akkorde[akkord].lage;
    let letzterEinsatz = -4;
    return spuren[4].replace(/\d/g, (note, schritt) => {
        const tonklasse = (Number(note) - 1) % 7 + 1;
        if (!lage.includes(String(tonklasse)) || schritt - letzterEinsatz < 4) return ".";
        letzterEinsatz = schritt;
        return note;
    });
}

function ergaenzeEnsemble(partitur, teil) {
    const {rolle, position, spuren, akkord} = partitur;
    const stille = ".".repeat(16);
    if (teil === "Intro" || rolle === "Rap") {
        spuren.push(stille, stille);
        return;
    }
    const {lage, grundton} = akkorde[akkord];
    let antwort = stille;
    if (rolle === "Pause" && teil !== "Break") {
        antwort = gesangslinie(partitur).replace(/\d/g, note => gegenstimme(note, lage));
    }
    if (rolle === "Gesang" && (teil === "Refrain" || position === 5)) {
        antwort = spuren[5].replace(/\d/g, note => gegenstimme(note, lage));
    }
    let chor = stille;
    if (teil === "Refrain" || teil === "Bridge") chor = grundton + ".".repeat(15);
    if (teil === "Aufbau" && position % 4 === 3) chor = "........" + grundton + ".......";
    spuren.push(antwort, chor);
}

function gegenstimme(note, lage) {
    // Oktavierte Melodietöne auf die drei Akkordtöne zurückführen.
    const tonklasse = (Number(note) - 1) % 7 + 1;
    const index = lage.indexOf(String(tonklasse));
    return lage[(index + 2) % 3];
}

function komponiere(vorher, intervall, variation, wechsel = false) {
    if (!vorher) return arrangiere(muster.map(waehle), 0, 1, waehle(klangfarben), planeUebergang(true));
    let position = (vorher.position + 1) % 8;
    if (wechsel) position = 0;
    let farbe = vorher.farbe;
    let plan = vorher.plan;
    if (position === 0) {
        farbe = waehle(klangfarben.filter(klang => klang !== farbe));
        plan = planeUebergang(!vorher.plan.rap);
    }
    if (vorher.takt < intervall) {
        return arrangiere(vorher.gruppen, position, vorher.takt + 1, farbe, plan);
    }
    const gruppen = variiere(vorher.gruppen, position, variation);
    return arrangiere(gruppen, position, 1, farbe, plan);
}

function variiere(vorher, position, variation) {
    const gruppen = vorher.slice();
    const rest = [0, 1, 2];
    if (position === 0) rest.push(3);
    for (let nummer = 0; nummer < variation && rest.length; nummer++) {
        const index = waehle(rest);
        rest.splice(rest.indexOf(index), 1);
        gruppen[index] = waehle(muster[index].filter(folge => folge !== vorher[index]));
    }
    return gruppen;
}

function planeUebergang(rap) {
    return {rap, pause:waehle([0, 2, 3, 4]), beginn:waehle([2, 3, 3]), laenge:waehle([2, 4]), repeat:waehle([true, true, false])};
}

function arrangiere(gruppen, position, takt, farbe, plan, ziel, melodietakt = position) {
    const [kick, snare, becken, thema] = gruppen;
    const ursprung = thema.folge[melodietakt % thema.folge.length];
    const akkord = ziel || ursprung;
    const {grundton, quinte} = akkorde[akkord];
    const bass = thema.bass.replaceAll("G", grundton).replaceAll("Q", quinte);
    let melodie = thema.melodie[position % 4];
    let wirbel = snare;
    if (position === 7) {
        melodie = thema.melodie[4];
        wirbel = snare.slice(0, 12) + "9.35";
    }
    if (thema.art) melodie = thema.melodie[melodietakt % thema.melodie.length];
    if (akkord !== ursprung) melodie = harmonisiere(melodie, ursprung, akkord);
    const {rolle, stimme} = vokalfolge(akkorde[akkord], position, plan.rap);
    return {gruppen, position, takt, akkord, farbe, plan, rolle, spuren:[kick, wirbel, becken, bass, melodie, stimme]};
}

function harmonisiere(melodie, ursprung, ziel) {
    return melodie.replace(/\d/g, note => {
        const tonklasse = (Number(note) - 1) % 7 + 1;
        const platz = akkorde[ursprung].lage.indexOf(String(tonklasse));
        if (platz < 0) return note;
        const ton = Number(akkorde[ziel].lage[platz]);
        if (Number(note) >= 8 && ton <= 2) return String(ton + 7);
        return String(ton);
    });
}

function vokalfolge({lage, grundton, quinte}, position, rap) {
    if (position === 6 && rap) {
        const stimme = "G.G.G.Q.GGGG..Q.".replaceAll("G", grundton).replaceAll("Q", quinte);
        return {rolle:"Rap", stimme};
    }
    const antworten = ["", "....b.....c..b..", "a.......b.......", "", "", "..c.....b...a...", "b.....a.........", ""];
    if (!antworten[position]) return {rolle:"Pause", stimme:"................"};
    const stimme = antworten[position].replace(/[abc]/g, ton => lage["abc".indexOf(ton)]);
    return {rolle:"Gesang", stimme};
}

function mischeTakt(stand, aktiv) {
    if (stand.teil === "Überleitung") return {...stand, aktion:"Nächste Platte einblenden"};
    if (!aktiv) return {...stand, aktion:"Manueller Mix"};
    if (stand.ende && stand.danach === "Refrain") {
        const spuren = stand.spuren.map(folge => folge.slice(0, 14) + "-.");
        spuren[1] = "9.6.9.6.756789-.";
        return {...stand, spuren, aktion:"Wirbel vor dem Refrain"};
    }
    if (stand.teil === "Break" || stand.teil === "Bridge") return {...stand, aktion:"Drums ausgedünnt"};
    if (stand.teil === "Aufbau") return {...stand, aktion:"Snare verdichten"};
    const spuren = stand.spuren.slice();
    const {pause, beginn, laenge, repeat} = stand.plan;
    const namen = ["Kick", "Snare", "Hi-Hat", "Bass", "Synth"];
    if (stand.position >= beginn && stand.position < 4 && stand.teil !== "Intro" && !stand.ende) {
        spuren[pause] = ".".repeat(16);
        return {...stand, spuren, aktion:`${namen[pause]} pausiert`};
    }
    if (stand.position === 7) {
        if (!repeat) {
            spuren[0] = spuren[0].slice(0, 8) + "........";
            spuren[3] = spuren[3].slice(0, 8) + "-.......";
            return {...stand, spuren, aktion:"Kurzer Break vor dem Drop"};
        }
        for (const index of [1, 2]) {
            const ausschnitt = spuren[index].slice(12, 12 + laenge);
            spuren[index] = spuren[index].slice(0, 8) + ausschnitt.repeat(8 / laenge);
        }
        return {...stand, spuren, aktion:`Repeat: Snare & Hi-Hat · ${8 / laenge}×`};
    }
    if (stand.position === 4) return {...stand, aktion:"Zurück im Groove"};
    if (stand.rolle === "Rap") return {...stand, aktion:"Bass-Rap"};
    if (stand.teil === "Refrain") return {...stand, aktion:"Chor und Solostimmen"};
    if (stand.rolle === "Gesang") return {...stand, aktion:"Gesang im Mix"};
    return {...stand, aktion:"Groove läuft"};
}

function waehle(liste) {
    return liste[Math.floor(Math.random() * liste.length)];
}

function erzeugeStudio(ton) {
    const ausgang = ton.createGain();
    const begrenzer = ton.createDynamicsCompressor();
    begrenzer.threshold.value = -12;
    begrenzer.ratio.value = 6;
    begrenzer.attack.value = 0.001;
    begrenzer.release.value = .12;
    const reserve = ton.createGain();
    reserve.gain.value = .5;
    const spitzenschutz = ton.createWaveShaper();
    spitzenschutz.curve = Float32Array.from({length:4097}, (_, index) => {
        const signal = (index / 2048 - 1) * 2;
        if (Math.abs(signal) < .68) return signal;
        return Math.sign(signal) * (.68 + .28 * Math.tanh((Math.abs(signal) - .68) / .28));
    });
    begrenzer.connect(reserve).connect(spitzenschutz).connect(ausgang).connect(ton.destination);
    const djFilter = ton.createBiquadFilter();
    djFilter.type = "highpass";
    djFilter.frequency.value = 12;
    djFilter.Q.value = -.5;
    djFilter.connect(begrenzer);
    const spuren = Array.from({length:8}, () => {
        const regler = ton.createGain();
        regler.connect(djFilter);
        return regler;
    });
    const bassPegel = ton.createGain();
    bassPegel.connect(spuren[3]);
    const panorama = [-.62, .62].map(position => {
        const kanal = ton.createStereoPanner();
        kanal.pan.value = position;
        kanal.connect(spuren[4]);
        return kanal;
    });
    const rauschen = ton.createBuffer(1, ton.sampleRate, ton.sampleRate);
    const daten = rauschen.getChannelData(0);
    for (let index = 0; index < daten.length; index++) {
        daten[index] = Math.random() * 2 - 1;
    }

    let grundfrequenz;
    function spiele(stand, schritt, zeit, dauer) {
        grundfrequenz = 32.7032 * 2 ** (stand.platte.halbtoene / 12);
        if (schritt === 0) uebergang(stand, zeit, dauer);
        if (schritt === 0 && /\d/.test(stand.spuren[4])) {
            flaeche(stand.akkord, zeit, dauer);
        }
        const instrumente = [kick, snare, becken, bass, synth, stimme, zweiteStimme, chor];
        stand.spuren.forEach((folge, index) => {
            const zeichen = folge[schritt];
            if (!/\d/.test(zeichen)) return;
            instrumente[index](Number(zeichen), zeit, dauer, folge, schritt, stand);
        });
    }

    function uebergang(stand, zeit, dauer) {
        if (stand.teil === "Überleitung") {
            const grenze = djFilter.frequency;
            const verlauf = [12, 48, 155, 480, 1600];
            grenze.cancelScheduledValues(zeit);
            grenze.setValueAtTime(verlauf[stand.abschnittTakt - 1], zeit);
            grenze.exponentialRampToValueAtTime(verlauf[stand.abschnittTakt], zeit + dauer * 15);
        }
        if (stand.songTakt === 1) {
            djFilter.frequency.cancelScheduledValues(zeit);
            djFilter.frequency.setValueAtTime(12, zeit);
        }
        if (stand.abschnittTakt === 1 && stand.teil === "Refrain") {
            geraeusch(spuren[2], zeit, .94, .29, 4900);
        }
        if (!stand.ende) return;
        const laenge = dauer * 14;
        const quelle = ton.createBufferSource();
        quelle.buffer = rauschen;
        quelle.loop = true;
        const filter = ton.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(380, zeit);
        filter.frequency.exponentialRampToValueAtTime(7400, zeit + laenge);
        const pegel = ton.createGain();
        pegel.gain.setValueAtTime(.002, zeit);
        pegel.gain.exponentialRampToValueAtTime(.19, zeit + laenge - .04);
        pegel.gain.linearRampToValueAtTime(0, zeit + laenge);
        quelle.connect(filter).connect(pegel).connect(spuren[2]);
        quelle.start(zeit);
        quelle.stop(zeit + laenge);
    }

    function kick(staerke, zeit) {
        bassPegel.gain.setTargetAtTime(.32, zeit, .003);
        bassPegel.gain.setTargetAtTime(1, zeit + .036, .029);
        welle(spuren[0], zeit, .24, staerke * .105, "sine", 165, 48);
        geraeusch(spuren[0], zeit, .021, .1, 3500);
    }

    function snare(staerke, zeit) {
        welle(spuren[1], zeit, .14, staerke * .048, "triangle", 315, 176);
        geraeusch(spuren[1], zeit, .21, staerke * .060, 1450);
        geraeusch(spuren[1], zeit + .012, .095, staerke * .031, 4400);
    }

    function becken(staerke, zeit, dauer, folge, schritt) {
        let laenge = dauer * .72;
        if (schritt % 4 === 2) laenge = dauer * 1.65;
        const versatz = (schritt % 2) * dauer * .065;
        geraeusch(spuren[2], zeit + versatz, laenge, staerke * .026, 7500);
    }

    function bass(stufe, zeit, dauer, folge, schritt, {form}) {
        const laenge = dauer * notenSchritte(folge, schritt) * .94;
        const frequenz = moll(stufe);
        const farbe = form.bassfarbe;
        const filter = bassfilter(farbe, zeit, laenge, dauer);
        filter.connect(bassPegel);
        welle(filter, zeit, laenge, .56, "sine", frequenz, frequenz);
        for (const faktor of [2 - farbe.breite, 2 + farbe.breite]) {
            welle(filter, zeit, laenge, farbe.oberton, "sawtooth", frequenz * faktor, frequenz * faktor);
        }
    }

    function bassfilter(farbe, zeit, laenge, dauer) {
        const filter = ton.createBiquadFilter();
        filter.Q.value = farbe.resonanz;
        const grenze = filter.frequency;
        grenze.setValueAtTime(farbe.grenze, zeit);
        if (farbe.name === "Wobble") {
            for (let schritt = 1; schritt * dauer < laenge; schritt++) {
                let ziel = 165;
                if (schritt % 2 === 0) ziel = farbe.grenze;
                grenze.exponentialRampToValueAtTime(ziel, zeit + schritt * dauer);
            }
        }
        let abfall = laenge;
        if (farbe.name === "Pluck") abfall = Math.min(.09, laenge);
        grenze.exponentialRampToValueAtTime(140, zeit + abfall);
        return filter;
    }

    function notenSchritte(folge, schritt) {
        const abstand = folge.slice(schritt + 1).search(/[\d-]/);
        if (abstand >= 0) return abstand + 1;
        return 16 - schritt;
    }

    function moll(stufe) {
        const halbtoene = [0, 1, 3, 5, 7, 8, 10, 12, 13];
        return grundfrequenz * 2 ** (halbtoene[stufe - 1] / 12);
    }

    function synth(stufe, zeit, dauer, folge, schritt, {farbe, ende}) {
        const frequenz = moll(stufe) * 8;
        const laenge = Math.min(6, notenSchritte(folge, schritt)) * dauer * farbe.dauer;
        const oberton = frequenz * farbe.oberton;
        welle(spuren[4], zeit, laenge, .24, farbe.welle, frequenz, frequenz);
        welle(spuren[4], zeit, .19, .23 * farbe.anteil, "sine", oberton, oberton);
        welle(panorama[0], zeit + dauer * 3, .32, .043, "sine", frequenz, frequenz);
        welle(panorama[1], zeit + dauer * 6, .28, .023, "sine", frequenz, frequenz);
        if (ende && schritt >= 8) {
            welle(panorama[0], zeit + dauer * 9, .4, .024, "triangle", frequenz, frequenz);
            welle(panorama[1], zeit + dauer * 12, .5, .012, "triangle", frequenz, frequenz);
        }
    }

    function flaeche(akkord, zeit, dauer) {
        const ende = zeit + dauer * 16;
        const huelle = ton.createGain();
        huelle.gain.setValueAtTime(0, zeit);
        huelle.gain.linearRampToValueAtTime(.043, zeit + dauer * 2);
        huelle.gain.linearRampToValueAtTime(.029, ende - dauer);
        huelle.gain.linearRampToValueAtTime(0, ende + dauer);
        huelle.connect(spuren[4]);
        for (const stufe of akkorde[akkord].lage) {
            const quelle = ton.createOscillator();
            quelle.type = "triangle";
            quelle.frequency.value = moll(Number(stufe)) * 4;
            quelle.connect(huelle);
            quelle.start(zeit);
            quelle.stop(ende + dauer);
        }
    }

    function stimme(stufe, zeit, dauer, folge, schritt, {rolle}) {
        const frequenz = moll(stufe);
        const schritte = notenSchritte(folge, schritt);
        if (rolle === "Rap") {
            const laenge = dauer * Math.min(1.7, schritte * .95);
            rapSilbe(frequenz * 2, zeit, laenge, schritt >= 8);
            return;
        }
        let vokal = [470, 880, 2600];
        if (schritt >= 8) vokal = [760, 1250, 2750];
        singe(frequenz * 4, zeit, dauer * schritte, {ziel:spuren[5], vokal, pegel:.42, vibrato:5.3, anstieg:.052});
    }

    function zweiteStimme(stufe, zeit, dauer, folge, schritt) {
        const laenge = dauer * notenSchritte(folge, schritt);
        const ziel = ton.createStereoPanner();
        ziel.pan.value = .24;
        ziel.connect(spuren[6]);
        const profil = {ziel, vokal:[640, 1720, 2960], pegel:.33, vibrato:5.9, anstieg:.045};
        singe(moll(stufe) * 8, zeit + .014, laenge - .014, profil);
    }

    function chor(grundton, zeit, dauer, folge, schritt, {akkord}) {
        const laenge = dauer * notenSchritte(folge, schritt);
        const lage = akkorde[akkord].lage;
        const toene = [grundton, ...lage, lage[0], lage[1]];
        const oktaven = [2, 4, 4, 4, 8, 8];
        const positionen = [-.2, .5, -.72, .24, -.46, .74];
        toene.forEach((note, index) => {
            const ziel = ton.createStereoPanner();
            ziel.pan.value = positionen[index];
            ziel.connect(spuren[7]);
            const frequenz = moll(Number(note)) * oktaven[index] * (1 + positionen[index] * .006);
            const versatz = .009 * index;
            const vokal = [440 + index * 46, 830 + index * 96, 2350 + index * 122];
            const profil = {ziel, vokal, pegel:.14, vibrato:4.4 + index * .29, anstieg:.17};
            singe(frequenz, zeit + versatz, laenge - versatz, profil);
        });
    }

    function singe(frequenz, zeit, laenge, profil) {
        const kehle = ton.createOscillator();
        kehle.type = "sawtooth";
        kehle.frequency.setValueAtTime(frequenz * .97, zeit);
        kehle.frequency.exponentialRampToValueAtTime(frequenz, zeit + .065);
        const vibrato = ton.createOscillator();
        vibrato.frequency.value = profil.vibrato;
        const tiefe = ton.createGain();
        tiefe.gain.setValueAtTime(0, zeit);
        tiefe.gain.linearRampToValueAtTime(19, zeit + .22);
        vibrato.connect(tiefe).connect(kehle.detune);
        vibrato.start(zeit);
        vibrato.stop(zeit + laenge);
        const huelle = ton.createGain();
        huelle.gain.setValueAtTime(0, zeit);
        huelle.gain.linearRampToValueAtTime(profil.pegel, zeit + Math.min(profil.anstieg, laenge * .4));
        huelle.gain.linearRampToValueAtTime(profil.pegel * .76, zeit + laenge * .74);
        huelle.gain.linearRampToValueAtTime(0, zeit + laenge);
        huelle.connect(profil.ziel);
        formeVokal(kehle, huelle, profil.vokal, zeit, laenge);
    }

    function rapSilbe(frequenz, zeit, laenge, istBam) {
        const kehle = ton.createOscillator();
        kehle.type = "sawtooth";
        kehle.frequency.setValueAtTime(frequenz * 1.28, zeit);
        kehle.frequency.exponentialRampToValueAtTime(frequenz, zeit + .023);
        kehle.frequency.exponentialRampToValueAtTime(frequenz * .92, zeit + laenge);
        const huelle = ton.createGain();
        huelle.gain.setValueAtTime(0, zeit);
        huelle.gain.linearRampToValueAtTime(.74, zeit + .012);
        huelle.gain.exponentialRampToValueAtTime(.001, zeit + laenge);
        huelle.connect(spuren[5]);
        let vokal = [390, 790, 2250];
        if (istBam) vokal = [680, 1120, 2400];
        geraeusch(spuren[5], zeit, .018, .075, 1100);
        welle(spuren[5], zeit, laenge, .32, "triangle", frequenz * 1.35, frequenz);
        formeVokal(kehle, huelle, vokal, zeit, laenge);
    }

    function formeVokal(kehle, huelle, formanten, zeit, laenge) {
        // Parallele Resonanzen formen aus dem obertonreichen Signal einen Vokal.
        formanten.forEach((frequenz, index) => {
            const resonanz = ton.createBiquadFilter();
            resonanz.type = "bandpass";
            resonanz.Q.value = 4 + index * 2;
            resonanz.frequency.setValueAtTime(frequenz * .78, zeit);
            resonanz.frequency.linearRampToValueAtTime(frequenz, zeit + laenge * .28);
            resonanz.frequency.linearRampToValueAtTime(frequenz * .87, zeit + laenge);
            kehle.connect(resonanz).connect(huelle);
        });
        kehle.start(zeit);
        kehle.stop(zeit + laenge);
    }

    function welle(ziel, zeit, laenge, staerke, art, start, ende) {
        const quelle = ton.createOscillator();
        quelle.type = art;
        quelle.frequency.setValueAtTime(start, zeit);
        quelle.frequency.exponentialRampToValueAtTime(ende, zeit + .049);
        formeKlang(quelle, ziel, zeit, laenge, staerke, ziel.type === "lowpass");
    }

    function geraeusch(ziel, zeit, laenge, staerke, grenze) {
        const quelle = ton.createBufferSource();
        quelle.buffer = rauschen;
        const filter = ton.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.value = grenze;
        filter.connect(ziel);
        formeKlang(quelle, filter, zeit, laenge, staerke, false);
    }

    function formeKlang(quelle, ziel, zeit, laenge, staerke, halten) {
        const huelle = ton.createGain();
        huelle.gain.setValueAtTime(0, zeit);
        huelle.gain.linearRampToValueAtTime(staerke, zeit + .003);
        if (halten) huelle.gain.linearRampToValueAtTime(staerke * .72, zeit + laenge - .023);
        huelle.gain.exponentialRampToValueAtTime(.0001, zeit + laenge);
        quelle.connect(huelle).connect(ziel);
        quelle.start(zeit);
        quelle.stop(zeit + laenge);
    }

    return {ausgang, spuren, spiele};
}
