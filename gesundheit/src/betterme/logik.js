/* Fit-Plan (BetterMe-artig, eigene Texte): Kalorien, Plan, Mahlzeiten, Challenges.
   Reine Logik ohne DOM (Browser und node --test). Nutzt WO aus ../workouts/logik.js. */
(function (root) {
  "use strict";

  const ZIELE = {
    abnehmen: {n: "Fett verlieren", kcal: -450, protein: 2.0, kats: ["Cardio", "Ganzkörper", "Beine", "Rumpf", "Oberkörper"]},
    muskeln: {n: "Muskeln aufbauen", kcal: 300, protein: 1.9, kats: ["Oberkörper", "Beine", "Ganzkörper", "Rumpf", "Oberkörper"]},
    fit: {n: "Fit und beweglich", kcal: 0, protein: 1.6, kats: ["Ganzkörper", "Cardio", "Mobilität", "Rumpf", "Beine"]}
  };
  const AKTIV = {1: ["Überwiegend sitzend", 1.3], 2: ["Etwas Bewegung im Alltag", 1.45], 3: ["Viel auf den Beinen", 1.6]};

  /* Grundumsatz nach Mifflin-St Jeor: Mann +5, Frau -161. Ohne Angabe wie bisher Mann. */
  const grundumsatz = (kg, cm, alter, g) => Math.round(10 * kg + 6.25 * cm - 5 * alter + (g === "w" ? -161 : 5));

  /* Zielwerte pro Tag. Untergrenze 1800 kcal (Frauen 1500), damit der Plan nicht zu streng wird. */
  function ziele(p) {
    const bmr = grundumsatz(p.kg, p.cm, p.alter, p.geschlecht);
    const tdee = Math.round(bmr * AKTIV[p.aktiv || 2][1]);
    const kcal = Math.max(p.geschlecht === "w" ? 1500 : 1800, tdee + ZIELE[p.ziel || "fit"].kcal);
    const protein = Math.round(p.kg * ZIELE[p.ziel || "fit"].protein);
    const fett = Math.round(kcal * 0.27 / 9);
    const kh = Math.max(0, Math.round((kcal - protein * 4 - fett * 9) / 4));
    const wasserMl = Math.round(p.kg * 35 / 100) * 100;
    return {bmr, tdee, kcal, protein, fett, kh, wasserMl};
  }

  function bmi(kg, cm) { return Math.round(kg / Math.pow(cm / 100, 2) * 10) / 10; }
  function bmiText(b) { return b < 18.5 ? "Untergewicht" : b < 25 ? "Normalbereich" : b < 30 ? "Übergewicht" : "Adipositas"; }

  /* Trainingstage je Woche: Verteilung über Mo..So. */
  const TAGE = {3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5]};
  const LEVELIDX = {1: 1, 2: 2, 3: 3};

  /* Übungen, die ein Gerät oder Möbelstück brauchen (Stange, Stuhl, Tisch, Seil, Stufe). Der Plan nutzt nur Workouts ohne sie. */
  const GERAET = ["klimmzug", "dips", "seilspringen", "bulgarisch", "aufsteiger", "tischrudern"];
  const ohneGeraet = w => !w.ue.some(([u]) => GERAET.includes(u));

  /* 4-Wochen-Plan: je Woche eine Liste {tag (0=Mo), id (Workout), stufe}. Woche 4 etwas leichter (Entlastung). */
  function plan(WO, p) {
    const z = ZIELE[p.ziel || "fit"], n = TAGE[p.tage] ? p.tage : 3, lvl = p.level || 1;
    const out = [];
    for (let w = 0; w < 4; w++) {
      const tage = TAGE[n].map((tag, i) => {
        const kat = i === n - 1 && w % 2 === 1 ? "Mobilität" : z.kats[(i + w) % z.kats.length];
        const wl = WO.WORKOUTS.filter(x => x.k === kat && ohneGeraet(x));
        const passend = wl.filter(x => x.l <= LEVELIDX[lvl]);
        const liste = passend.length ? passend : wl;
        const wk = liste[(w * 2 + i) % liste.length];
        const stufe = w === 3 ? Math.max(1, lvl - 1) : Math.min(3, lvl + (w >= 2 ? 0 : 0));
        return {tag, id: wk.id, stufe: Math.max(1, Math.min(3, stufe))};
      });
      out.push(tage);
    }
    return out;
  }

  /* Eigene Gerichte, Richtwerte je Portion. */
  const GERICHTE = [
    {id: "haferbrei", n: "Haferbrei mit Beeren und Quark", m: "Frühstück", kcal: 480, p: 32, z: "60 g Haferflocken in Milch kochen, 150 g Magerquark einrühren, Beeren darüber."},
    {id: "ruehrei", n: "Rührei auf Vollkornbrot", m: "Frühstück", kcal: 460, p: 29, z: "3 Eier, 2 Scheiben Vollkornbrot, Tomate dazu."},
    {id: "skyr", n: "Skyr mit Nüssen und Banane", m: "Frühstück", kcal: 420, p: 34, z: "250 g Skyr, 1 Banane, 20 g Nüsse."},
    {id: "huettenkaese", n: "Hüttenkäse-Brot mit Gurke", m: "Frühstück", kcal: 380, p: 30, z: "200 g Hüttenkäse auf 2 Scheiben Vollkornbrot, Gurke und Kresse."},
    {id: "haehnchenreis", n: "Hähnchen mit Reis und Brokkoli", m: "Mittag", kcal: 640, p: 55, z: "150 g Hähnchenbrust braten, 70 g Reis (roh), Brokkoli dämpfen."},
    {id: "linsen", n: "Linsensuppe mit Vollkornbrot", m: "Mittag", kcal: 560, p: 30, z: "Rote Linsen mit Möhre, Zwiebel, Gemüsebrühe und Curry kochen."},
    {id: "lachs", n: "Lachs mit Kartoffeln und Spinat", m: "Mittag", kcal: 680, p: 42, z: "150 g Lachs im Ofen, 250 g Pellkartoffeln, Blattspinat in der Pfanne."},
    {id: "pasta", n: "Vollkornnudeln mit Thunfisch-Tomatensoße", m: "Mittag", kcal: 620, p: 40, z: "80 g Nudeln (roh), 1 Dose Thunfisch, Tomaten, Zwiebel, Kapern."},
    {id: "bowl", n: "Bowl mit Kichererbsen und Quinoa", m: "Mittag", kcal: 590, p: 26, z: "Quinoa, geröstete Kichererbsen, Paprika, Gurke, Joghurt-Zitronen-Soße."},
    {id: "pute", n: "Putengeschnetzeltes mit Paprika", m: "Abend", kcal: 520, p: 48, z: "180 g Putenbrust in Streifen, Paprika, Zwiebel, wenig Sahne, dazu Salat."},
    {id: "omelett", n: "Gemüse-Omelett mit Salat", m: "Abend", kcal: 440, p: 30, z: "3 Eier, Champignons, Zucchini, Feta, grüner Salat."},
    {id: "tofu", n: "Tofu-Gemüse-Pfanne", m: "Abend", kcal: 480, p: 34, z: "200 g Tofu anbraten, Brokkoli, Möhren, Sojasoße, Ingwer."},
    {id: "thunsalat", n: "Thunfischsalat mit Ei", m: "Abend", kcal: 410, p: 44, z: "Thunfisch, 2 Eier, Mais, Tomaten, Blattsalat, Essig und Öl."},
    {id: "rinderpfanne", n: "Rindfleisch-Gemüse-Pfanne", m: "Abend", kcal: 560, p: 46, z: "150 g mageres Rindfleisch, Paprika, Pilze, Zwiebel, dazu etwas Reis."},
    {id: "quark", n: "Magerquark mit Obst", m: "Snack", kcal: 190, p: 24, z: "200 g Magerquark, Apfel oder Beeren."},
    {id: "nuesse", n: "Handvoll Nüsse und Apfel", m: "Snack", kcal: 230, p: 6, z: "25 g Mandeln oder Walnüsse, 1 Apfel."},
    {id: "shake", n: "Proteinshake mit Milch", m: "Snack", kcal: 260, p: 30, z: "30 g Proteinpulver, 300 ml fettarme Milch."},
    {id: "eier", n: "Zwei gekochte Eier mit Gemüsesticks", m: "Snack", kcal: 190, p: 14, z: "2 Eier, Möhren und Gurke."}
  ];
  const MAHLZEITEN = ["Frühstück", "Mittag", "Abend", "Snack"];

  /* Tagesvorschlag: Gerichte so wählen, dass die Kalorien ungefähr zum Ziel passen. datumSeed variiert die Auswahl. */
  function tagesvorschlag(zielKcal, seed) {
    const pick = (m, i) => { const l = GERICHTE.filter(g => g.m === m); return l[(seed + i) % l.length]; };
    const t = [pick("Frühstück", 0), pick("Mittag", 1), pick("Abend", 2)];
    let sum = t.reduce((a, g) => a + g.kcal, 0);
    let k = 0;
    while (sum < zielKcal - 120 && k < 3) { const s = pick("Snack", k + seed); if (t.includes(s)) { k++; continue; } t.push(s); sum += s.kcal; k++; }
    return {gerichte: t, kcal: sum, protein: t.reduce((a, g) => a + g.p, 0)};
  }

  /* 30-Tage-Challenges: Zielwert je Tag (Wiederholungen oder Sekunden), Erholungstage alle 4. Tag, Tag 30 = Test. */
  const CHALLENGES = [
    {id: "liegestuetz", n: "30 Tage Liegestütze", einheit: "Wdh.", start: 8, ende: 40, t: "Von acht auf vierzig Wiederholungen in einem Satz-Block pro Tag."},
    {id: "plank", n: "30 Tage Unterarmstütz", einheit: "Sek.", start: 30, ende: 180, t: "Von 30 Sekunden auf drei Minuten."},
    {id: "kniebeuge", n: "30 Tage Kniebeugen", einheit: "Wdh.", start: 20, ende: 100, t: "Von 20 auf 100 Kniebeugen, beliebig auf Sätze verteilt."},
    {id: "bauch", n: "30 Tage Sit-ups", einheit: "Wdh.", start: 10, ende: 60, t: "Von 10 auf 60 Sit-ups pro Tag."}
  ];
  function challengeTag(c, tag) {
    if (tag % 4 === 0 && tag !== 30) return {tag, frei: true, ziel: 0};
    const f = (tag - 1) / 29;
    const raw = c.start + (c.ende - c.start) * f;
    const step = c.einheit === "Sek." ? 5 : 1;
    return {tag, frei: false, ziel: Math.round(raw / step) * step};
  }

  function iso(d) { const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }

  /* Fasten: Stunden seit Start, 16:8 als Ziel. */
  function fastenStand(startMs, jetztMs, zielH) {
    const h = Math.max(0, (jetztMs - startMs) / 3600000);
    return {stunden: Math.round(h * 10) / 10, geschafft: h >= zielH, rest: Math.max(0, Math.round((zielH - h) * 10) / 10)};
  }

  const api = {GERAET, ohneGeraet, ZIELE, AKTIV, GERICHTE, MAHLZEITEN, CHALLENGES, grundumsatz, ziele, bmi, bmiText, plan, tagesvorschlag, challengeTag, iso, fastenStand, TAGE};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BM = api;
})(typeof window !== "undefined" ? window : globalThis);
