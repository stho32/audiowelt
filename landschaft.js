"use strict";
(() => {
    const bildDomElement = document.querySelector("canvas");
    const pinsel = bildDomElement.getContext("2d");

    function zeichne() {
        const breite = bildDomElement.clientWidth;
        const hoehe = bildDomElement.clientHeight;
        const dichte = Math.min(2, devicePixelRatio);
        bildDomElement.width = breite * dichte;
        bildDomElement.height = hoehe * dichte;
        pinsel.scale(dichte, dichte);
        const mitte = breite * .753;
        const horizont = hoehe * .55;
        const radius = Math.min(hoehe * .212, breite * .16);
        const oben = horizont - radius * .85;
        himmel(breite, hoehe, mitte, oben);
        sonne(mitte, oben, radius);
        berge(breite, hoehe, mitte, horizont);
    }

    function himmel(breite, hoehe, mitte, oben) {
        const licht = pinsel.createRadialGradient(mitte, oben, 0, mitte, oben, hoehe * 1.24);
        licht.addColorStop(0, "#ff986e");
        licht.addColorStop(.24, "#ae356d");
        licht.addColorStop(.55, "#512168");
        licht.addColorStop(1, "#211535");
        pinsel.fillStyle = licht;
        pinsel.fillRect(0, 0, breite, hoehe);
        for (let stern = 1; stern < 380; stern++) {
            const x = (stern * 177.321) % breite;
            const y = Math.abs(Math.sin(stern * 14.19)) * hoehe * .69;
            pinsel.fillStyle = `rgba(255,230,242,${.4 + .35 * Math.cos(stern)})`;
            pinsel.fillRect(x, y, 1.35, 1.35);
            if (stern % 29 === 0) {
                pinsel.fillRect(x - 2, y, 5, 1);
                pinsel.fillRect(x, y - 2, 1, 5);
            }
        }
    }

    function sonne(mitte, oben, radius) {
        pinsel.save();
        pinsel.beginPath();
        pinsel.arc(mitte, oben, radius, 0, Math.PI * 2);
        pinsel.clip();
        const farbe = pinsel.createLinearGradient(0, oben - radius, 0, oben + radius);
        farbe.addColorStop(0, "#ffe09d");
        farbe.addColorStop(.5, "#ff947d");
        farbe.addColorStop(1, "#ff4992");
        pinsel.fillStyle = farbe;
        pinsel.fillRect(mitte - radius, oben - radius, radius * 2, radius * .85);
        for (let streifen = 0; streifen < 10; streifen++) {
            const y = oben + radius * (streifen * .12 - .15);
            pinsel.fillRect(mitte - radius, y, radius * 2, radius * (.109 - streifen * .008));
        }
        pinsel.restore();
    }

    function berge(breite, hoehe, mitte, horizont) {
        const farbe = pinsel.createLinearGradient(0, 0, breite, 0);
        farbe.addColorStop(.28, "#7936fd");
        farbe.addColorStop(.55, "#dc50ee");
        farbe.addColorStop(.75, "#ff97ac");
        farbe.addColorStop(1, "#b555ff");
        pinsel.strokeStyle = farbe;
        pinsel.lineWidth = .85;
        for (let reihe = 0; reihe < 76; reihe++) {
            const tiefe = reihe / 75;
            pinsel.beginPath();
            for (let x = 0; x <= breite + 2; x += 2) {
                const abstand = (x - mitte) / hoehe;
                const phase = abstand * 6 + tiefe * 8;
                const welle = Math.sin(phase) * .063 + Math.cos(phase * 2.45 + tiefe * 2) * .029;
                const gipfel = Math.exp(-((Math.abs(abstand) - .59 - tiefe * .34) ** 2) * 13);
                const tal = Math.min(1, Math.abs(abstand) * 3);
                const y = horizont + hoehe * (tiefe * .64 - gipfel * .19 + tal * (welle + .013 * Math.sin(phase * 5 + tiefe * 7)));
                pinsel.lineTo(x, y);
            }
            pinsel.lineTo(breite, hoehe);
            pinsel.lineTo(0, hoehe);
            pinsel.fillStyle = `hsl(266 58% ${19 - tiefe * 10}%)`;
            pinsel.fill();
            pinsel.globalAlpha = .68 + .27 * Math.cos(reihe * .3);
            pinsel.stroke();
            pinsel.globalAlpha = 1;
        }
    }
    new ResizeObserver(zeichne).observe(bildDomElement);
})();
