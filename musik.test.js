"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const quelltext = fs.readFileSync("musik.js", "utf8");
const { komponiere, themen, mischeTakt, spieleSong, spieleSet, neuePlatte } = vm.runInNewContext(
    quelltext + "\n;({komponiere, themen, mischeTakt, spieleSong, spieleSet, neuePlatte})",
    {}, {filename:require.resolve("./musik.js")}
);

test("Auch ohne Transposition unterscheiden sich Rhythmus und Tonbewegung aufeinanderfolgender Songs", () => {
    let platte = neuePlatte();
    const letzte = new Map();
    const dichten = new Set();
    for (let nummer = 0; nummer < 64; nummer++) {
        let stand = spieleSong(null, 8, 2, platte);
        const noten = new Map();
        while (!noten.has("Refrain") || noten.get("Refrain").length < 4) {
            if (!noten.has(stand.teil)) noten.set(stand.teil, []);
            noten.get(stand.teil).push(stand.spuren[4]);
            stand = spieleSong(stand, 8, 2);
        }
        for (const teil of ["Intro", "Strophe 1", "Refrain"]) {
            const melodie = noten.get(teil).slice(0, 4).join("");
            assert.match(melodie, /^[1-9.]{64}$/);
            const rhythmus = melodie.replace(/\d/g, "x");
            const toene = [...melodie.replaceAll(".", "")].map(Number);
            const bewegung = toene.slice(1).map((ton, index) => Math.sign(ton - toene[index]));
            dichten.add(toene.length);
            assert.notEqual(rhythmus, letzte.get(teil)?.rhythmus);
            assert.notDeepEqual(bewegung, letzte.get(teil)?.bewegung);
            letzte.set(teil, {rhythmus, bewegung});
        }
        platte = neuePlatte(platte);
    }
    assert.ok(Math.max(...dichten) >= 20);
    assert.ok(Math.min(...dichten) <= 10);
});

test("Neue Songs unterscheiden sich musikalisch, nicht nur durch ihre Namen", () => {
    let vorher = neuePlatte();
    const motive = new Set();
    for (let nummer = 0; nummer < 256; nummer++) {
        const platte = neuePlatte(vorher);
        assert.notEqual(platte.halbtoene, vorher.halbtoene);
        assert.notEqual(platte.folge.length, vorher.folge.length);
        assert.notDeepEqual(platte.hook, vorher.hook);
        assert.notEqual(platte.strophe.bass, vorher.strophe.bass);
        motive.add(JSON.stringify(platte.hook));
        vorher = platte;
    }
    assert.ok(motive.size > 240);
});

for (const tempo of [140, 174, 200]) {
    test(`DJ-Set bei ${tempo} BPM: vier verschiedene Songs, taktgenaue Überleitungen`, () => {
        let stand = spieleSet(null, 0, tempo);
        const titel = new Set();
        const laengen = new Set();
        const tonarten = new Set();
        let ueberleitung = 0;
        for (let takt = 1; takt <= 650 && stand.nummer <= 4; takt++) {
            const zeit = takt * 240 / tempo;
            titel.add(stand.nummer);
            for (const spur of mischeTakt(stand, true).spuren) assert.match(spur, /^[1-9.-]{16}$/);
            tonarten.add(stand.platte.halbtoene);
            laengen.add(stand.folge.length);
            const vorher = stand;
            stand = spieleSet(stand, zeit, tempo, 8, 2);
            if (stand.teil === "Überleitung") ueberleitung++;
            if (stand.nummer !== vorher.nummer) {
                assert.equal(ueberleitung, 4);
                assert.ok(Math.abs(zeit - vorher.startzeit - 180) < 4);
                assert.equal(stand.teil, "Intro");
                assert.equal(stand.platte, vorher.danachPlatte);
                assert.notEqual(stand.platte, vorher.platte);
                assert.notEqual(stand.platte.titel, vorher.platte.titel);
                assert.notEqual(stand.platte.halbtoene, vorher.platte.halbtoene);
                ueberleitung = 0;
            }
        }
        assert.equal(stand.nummer, 5);
        assert.equal(titel.size, 4);
        assert.ok(tonarten.size >= 2);
        assert.ok(laengen.size >= 2);
    });
}

test("Manueller Wechsel führt über vier Takte zum angekündigten Song", () => {
    let stand = spieleSet(null, 0, 174);
    const ziel = stand.danachPlatte;
    for (let takt = 1; takt <= 4; takt++) {
        stand = spieleSet(stand, takt * 240 / 174, 174, 8, 2, takt === 1);
        assert.equal(stand.teil, "Überleitung");
        assert.equal(stand.abschnittTakt, takt);
        assert.match(stand.spuren[2], /\d/);
    }
    stand = spieleSet(stand, 5 * 240 / 174, 174, 8, 2);
    assert.equal(stand.platte, ziel);
    assert.equal(stand.abschnittTakt, 1);
});

test("Song läuft über mehrere Formen, kündigt Wechsel an und bringt denselben Refrain zurück", () => {
    let stand = spieleSong(null, 4, 2);
    assert.equal(stand.teil, "Intro");
    const refrains = new Map();
    const laengen = new Set();
    const bassfarben = new Set();
    for (let takt = 1; takt <= 1024; takt++) {
        const vorher = stand;
        stand = spieleSong(vorher, 4, 2);
        const wechsel = vorher.abschnittTakt === vorher.form.laenge;
        if (wechsel) {
            assert.equal(stand.teil, vorher.danach);
            assert.equal(stand.abschnittTakt, 1);
            assert.equal(stand.position, 0);
            assert.notEqual(stand.form.bassfarbe, vorher.form.bassfarbe);
        } else {
            assert.equal(stand.teil, vorher.teil);
            assert.equal(stand.abschnittTakt, vorher.abschnittTakt + 1);
            assert.equal(stand.form.bassfarbe, vorher.form.bassfarbe);
        }
        laengen.add(stand.form.laenge);
        bassfarben.add(stand.form.bassfarbe.name);
        if (stand.teil === "Refrain" && stand.abschnittTakt === 1) {
            if (refrains.has(stand.runde)) assert.deepEqual(stand.spuren.slice(3, 5), refrains.get(stand.runde));
            refrains.set(stand.runde, stand.spuren.slice(3, 5));
        }
    }
    assert.ok(refrains.size >= 10);
    assert.ok(laengen.size >= 2);
    assert.ok(bassfarben.size >= 2);
});

for (const intervall of [1, 2, 4, 8, 16, 32]) {
    test(`Ein Spurwechsel nach jeweils ${intervall} Takten`, () => {
        let stand = komponiere(null, intervall, 1);
        for (let takt = 1; takt <= 256; takt++) {
            const vorher = stand.gruppen;
            stand = komponiere(stand, intervall, 1);
            const wechsel = stand.gruppen.filter((muster, index) => muster !== vorher[index]);
            assert.equal(wechsel.length, Number(takt % intervall === 0));
        }
    });
}

test("DJ-Pausen enden, Repeats verändern nur die Drums, der Originalmix bleibt abrufbar", () => {
    let stand = komponiere(null);
    for (let takt = 0; takt < 80; takt++) {
        const original = stand.spuren.slice();
        const mix = mischeTakt(stand, true);
        if (stand.position === 3) {
            assert.ok(mix.spuren.includes("................"));
        }
        if (stand.position === 4) assert.deepEqual(mix.spuren, original);
        if (stand.position === 7) {
            stand.plan.repeat = true;
            const wiederholung = mischeTakt(stand, true);
            assert.equal(wiederholung.spuren[1].slice(8, 12), wiederholung.spuren[1].slice(12));
            assert.notEqual(wiederholung.spuren[1], original[1]);
            assert.deepEqual(wiederholung.spuren.slice(3), original.slice(3));
            stand.plan.repeat = false;
            const pause = mischeTakt(stand, true);
            assert.doesNotMatch(pause.spuren[3].slice(8), /\d/);
        }
        assert.deepEqual(mischeTakt(stand, false).spuren, original);
        stand = komponiere(stand, 8, 2);
    }
});

test("Die Zweitstimme antwortet in der Strophe und harmonisiert im Refrain mit dem Chor", () => {
    let stand = spieleSong(null);
    const phasen = new Set();
    for (let takt = 0; takt < 48; takt++) {
        const [solo, antwort, chor] = stand.spuren.slice(5);
        assert.equal(antwort.length, 16);
        assert.equal(chor.length, 16);
        if (stand.teil === "Intro" || stand.rolle === "Rap") assert.doesNotMatch(antwort + chor, /\d/);
        if (stand.teil.startsWith("Strophe") && !/\d/.test(solo) && /\d/.test(antwort)) phasen.add("Antwort");
        if (stand.teil === "Refrain" && stand.abschnittTakt === 1) {
            assert.match(chor, /^\d/);
            for (const [schritt, ton] of [...solo].entries()) {
                if (ton === ".") continue;
                assert.match(antwort[schritt], /\d/);
                assert.notEqual(Number(antwort[schritt]) % 7, Number(ton) % 7);
            }
            phasen.add("Duett");
        }
        stand = spieleSong(stand, 8, 2);
    }
    assert.equal(phasen.size, 2);
});

test("Die Stimme lässt Platz, singt Akkordtöne und wechselt gelegentlich in den Rap", () => {
    let stand = komponiere(null);
    const rollen = new Set();
    for (let takt = 0; takt < 32; takt++) {
        const stimme = stand.spuren[5];
        assert.equal(stimme.length, 16);
        rollen.add(stand.rolle);
        if (stand.rolle === "Rap") assert.match(stimme, /^\d\.\d\.\d\.\d\.\d\d\d\d/);
        if (stand.rolle === "Gesang") {
            const toene = {"Fm":"1468", "Des":"2469", "As":"1368", "Es":"357", "Cm":"1358"};
            for (const note of stimme.replaceAll(".", "")) assert.ok(toene[stand.akkord].includes(note));
        }
        stand = komponiere(stand, 4, 2);
    }
    assert.deepEqual(rollen, new Set(["Pause", "Rap", "Gesang"]));
});

test("Bei jedem Taktwechsel variieren alle Drums, das Thema erst nach acht Takten", () => {
    let stand = komponiere(null);
    for (let runde = 0; runde < 12; runde++) {
        const thema = stand.gruppen[3];
        const melodie = [];
        for (let takt = 0; takt < 8; takt++) {
            assert.equal(stand.gruppen[3], thema);
            melodie.push(stand.spuren[4]);
            const vorher = stand.spuren;
            stand = komponiere(stand, 1, 4);
            for (const index of [0, 1, 2]) assert.notEqual(stand.spuren[index], vorher[index]);
        }
        assert.deepEqual(melodie.slice(0, 3), melodie.slice(4, 7));
        assert.notEqual(melodie[3], melodie[7]);
        assert.notEqual(stand.gruppen[3], thema);
    }
});

test("Bass und Melodie treffen in jedem Takt denselben Akkord", () => {
    const akkordtoene = {"Fm":"1468", "Des":"2469", "As":"1368", "Es":"357", "Cm":"1358"};
    for (const thema of themen) {
        let stand = komponiere(null);
        stand.gruppen[3] = thema;
        stand.position = 7;
        const grundtoene = new Set();
        for (let takt = 0; takt < 8; takt++) {
            stand = komponiere(stand, 32, 1);
            const [bass, synth] = stand.spuren.slice(3);
            grundtoene.add(bass[0]);
            for (const folge of [bass, synth]) {
                assert.equal(folge.length, 16);
                assert.ok(folge.replaceAll(".", "").length >= 3);
                for (const note of folge.replaceAll(".", "")) {
                    assert.ok(akkordtoene[stand.akkord].includes(note), `${stand.akkord}: ${folge}`);
                }
            }
        }
        assert.ok(grundtoene.size >= 3);
    }
});
