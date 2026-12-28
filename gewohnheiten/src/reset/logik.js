/* Neustart (/gewohnheiten/reset/): 66-Tage-Programm mit Einstiegsfragen, persönlichem Plan,
   Tagesquests, XP, Serie mit Schutztagen, Hard Mode und Motivationskarten.
   Reine Logik ohne DOM (Browser und node --test). Nutzt GW (logik.js) und HELD (held.js) für Datum, Stufen und Ränge.
   Alle Texte sind selbst geschrieben. Gespeichert wird nur das Profil und pro Tag die Haken; Quests und Stand werden berechnet. */
(function (root) {
  "use strict";
  const GW = root.GW, HELD = root.HELD;
  const {iso, parse, addDays} = GW;

  const DAUER = 66;
  const BEREICHE = [
    {k: "sel", t: "Selbstvertrauen", i: "🦁", farbe: "#ff9a3c", bild: "sel.jpg"},
    {k: "sta", t: "Stärke", i: "💪", farbe: "#ff6a3c", bild: "sta.jpg"},
    {k: "dis", t: "Disziplin", i: "🧱", farbe: "#8f7bf0", bild: "dis.jpg"},
    {k: "wei", t: "Weisheit", i: "🦉", farbe: "#e8c24f", bild: "wei.jpg"},
    {k: "fok", t: "Fokus", i: "🎯", farbe: "#4fb6e8", bild: "fok.jpg"}
  ];
  const XP_TIER = {1: 10, 2: 20, 3: 35};
  const BONUS_PERFEKT = 25;
  const STRAFE_HARD = 40;
  const MAX_FREEZE = 2;
  const ZEITEN = {15: 3, 30: 4, 60: 5}; // Quests pro Tag (ohne Tagebuch)

  /* ---------- Einstiegsfragen ---------- */
  const FRAGEN = [
    {k: "sel", f: "Ich traue mir auch dann etwas zu, wenn andere zuschauen."},
    {k: "sta", f: "Mein Körper fühlt sich kräftig an und ich bewege mich regelmäßig."},
    {k: "dis", f: "Was ich mir für den Tag vornehme, ziehe ich auch durch."},
    {k: "wei", f: "Ich lerne jede Woche bewusst etwas Neues und denke darüber nach."},
    {k: "fok", f: "Ich kann eine halbe Stunde konzentriert an einer Sache bleiben."}
  ];
  const SKALA = ["Gar nicht", "Eher nicht", "Teils teils", "Meistens", "Voll und ganz"];
  const ZEIT_TEXT = {15: "Kurz: etwa 15 Minuten am Tag", 30: "Normal: etwa 30 Minuten am Tag", 60: "Intensiv: eine Stunde am Tag"};
  const BEFUND = {
    sel: {stark: "Du tauchst auf, wenn es zählt. Das trägt dich durch schwierige Phasen.", blind: "Du unterschätzt dich eher. Kleine Mutproben jeden Tag bauen das auf."},
    sta: {stark: "Dein Körper macht mit. Das ist die Grundlage für alles andere.", blind: "Der Körper bleibt zu oft auf der Strecke. Bewegung wird dein Hebel."},
    dis: {stark: "Du hältst durch, auch ohne Lust. Das ist selten.", blind: "Vorsätze zerbröseln zu schnell. Feste Abläufe und kleine Pflichten helfen."},
    wei: {stark: "Du lernst und reflektierst. Daraus wird über die Jahre viel.", blind: "Zum Nachdenken und Lernen fehlt Raum. Kurze feste Lernhäppchen füllen ihn."},
    fok: {stark: "Du kannst dich in etwas vertiefen. Nutze das für das Wichtige.", blind: "Aufmerksamkeit zerfasert. Fokus-Blöcke ohne Handy sind dein Training."}
  };

  /* Einstufung aus den fünf Antworten (1 bis 5 je Bereich). */
  function befund(scores) {
    const arr = BEREICHE.map(b => ({k: b.k, w: Number(scores[b.k]) || 3}));
    const sorted = arr.slice().sort((a, b) => b.w - a.w || BEREICHE.findIndex(x => x.k === a.k) - BEREICHE.findIndex(x => x.k === b.k));
    const stark = sorted[0], blind = sorted[sorted.length - 1];
    return {
      stark: Object.assign({text: BEFUND[stark.k].stark}, stark),
      blind: Object.assign({text: BEFUND[blind.k].blind}, blind),
      mittel: arr.reduce((s, x) => s + x.w, 0) / arr.length
    };
  }

  /* ---------- Quests ---------- */
  /* [id, Bereich, Stufe 1-3, Minuten, Titel, Erklärung, Verweis oder Automatik] */
  const Q = [
    ["s1", "sel", 1, 2, "Aufrecht stehen", "Zwei Minuten aufrecht stehen, Schultern zurück, ruhig atmen. Der Körper sendet das Signal an den Kopf."],
    ["s2", "sel", 1, 3, "Drei Dinge, die du gut gemacht hast", "Schreib auf, was dir gestern gelungen ist, auch Kleines."],
    ["s3", "sel", 1, 2, "Ein Satz im Spiegel", "Sag dir laut einen wahren, freundlichen Satz über dich. Zum Beispiel: Ich bin bereit für heute."],
    ["s4", "sel", 1, 5, "Zügig und aufrecht gehen", "Geh heute fünf Minuten mit offenem Blick und festem Schritt, ohne aufs Handy zu schauen."],
    ["s5", "sel", 2, 3, "Jemanden ansprechen", "Sprich bewusst eine Person an, die du nicht kennst, mit Blickkontakt und einem Lächeln."],
    ["s6", "sel", 2, 5, "Nein sagen", "Lehne heute eine Kleinigkeit freundlich ab, die du eigentlich nicht willst."],
    ["s7", "sel", 2, 5, "Ehrliche Meinung", "Sag in einem Gespräch klar und höflich, was du wirklich denkst."],
    ["s8", "sel", 2, 3, "Lob annehmen", "Wenn dich jemand lobt, sag nur Danke. Nichts kleinreden."],
    ["s9", "sel", 3, 15, "Das Unbequeme zuerst", "Erledige die Aufgabe, vor der du dich am meisten drückst, als Erstes am Tag."],
    ["s10", "sel", 3, 5, "Um etwas bitten", "Bitte heute um etwas, bei dem du eher ein Nein erwartest. Das Fragen ist die Übung."],
    ["s11", "sel", 3, 5, "Drei Minuten laut erklären", "Erkläre laut ein Thema, das du gut kannst, so als hättest du Publikum. Nimm es am besten auf."],
    ["s12", "sel", 3, 10, "Kleine Mutprobe", "Tu etwas, das dich ein wenig Überwindung kostet, und das du bisher aufgeschoben hast."],

    ["k1", "sta", 1, 5, "Dehnen und lockern", "Fünf Minuten Schultern, Hüfte und Rücken lockern.", "../../gesundheit/workouts/"],
    ["k2", "sta", 1, 10, "Zehn Minuten gehen", "Geh zehn Minuten an der frischen Luft, so zügig, dass du etwas schneller atmest."],
    ["k3", "sta", 1, 3, "Zwei Gläser Wasser", "Trink morgens zwei große Gläser Wasser, bevor du etwas anderes trinkst."],
    ["k4", "sta", 1, 5, "20 Kniebeugen", "Zwanzig saubere Kniebeugen, gern in zwei Sätzen."],
    ["k5", "sta", 2, 10, "Liegestütze-Runde", "Drei Sätze Liegestütze, jeweils bis kurz vor Erschöpfung. Knie auf dem Boden sind erlaubt."],
    ["k6", "sta", 2, 20, "Workout nach Plan", "Mach heute ein Workout aus deinem Trainingsplan.", "../../gesundheit/workouts/"],
    ["k7", "sta", 2, 20, "Zügiger Spaziergang", "Zwanzig Minuten flott gehen oder locker laufen, am besten ohne Kopfhörer.", "../../schritte/"],
    ["k8", "sta", 2, 3, "Plank halten", "Halte den Unterarmstütz so lange wie möglich, dreimal mit Pause."],
    ["k9", "sta", 3, 30, "Intensive Einheit", "Eine halbe Stunde Kraft oder Intervalle, die dich wirklich fordern.", "../../gesundheit/"],
    ["k10", "sta", 3, 3, "Kaltes Duschende", "Die letzten 30 Sekunden kalt duschen. Ruhig atmen, nicht flüchten."],
    ["k11", "sta", 3, 10, "100 Wiederholungen", "Verteile 100 Wiederholungen einer Übung deiner Wahl über den Tag, so wenige Sätze wie möglich."],
    ["k12", "sta", 3, 40, "Draußen bewegen", "Eine längere Runde draußen, mindestens 40 Minuten, ohne Pause im Sitzen."],

    ["d1", "dis", 1, 3, "Bett machen", "Mach direkt nach dem Aufstehen das Bett. Der erste Sieg des Tages."],
    ["d2", "dis", 1, 5, "Plan für den Tag", "Schreib drei Dinge auf, die heute erledigt sein müssen."],
    ["d3", "dis", 1, 5, "Fünf Minuten aufräumen", "Räum fünf Minuten lang einen Bereich auf, der dich stört."],
    ["d4", "dis", 1, 2, "Handy aus beim Essen", "Iss eine Mahlzeit heute ohne Bildschirm."],
    ["d5", "dis", 2, 5, "Gewohnheiten abhaken", "Geh deine Gewohnheiten durch und hake ab, was heute dran war.", "../"],
    ["d6", "dis", 2, 10, "Die lästigste Kleinigkeit", "Erledige das eine Ding, das seit Tagen auf deiner Liste liegt."],
    ["d7", "dis", 2, 5, "Früh ins Bett", "Leg dir heute Abend eine feste Schlafenszeit fest und halte sie."],
    ["d8", "dis", 2, 5, "Zehn Minuten Finanzen", "Wirf zehn Minuten einen Blick auf Konto, Abos oder Belege."],
    ["d9", "dis", 3, 20, "Zeit-Block mit Regeln", "Arbeite 20 Minuten an etwas Wichtigem. Keine Ausnahmen, kein Wechsel, kein Handy."],
    ["d10", "dis", 3, 0, "Verzicht für einen Tag", "Verzichte heute auf etwas, das du sonst automatisch tust: Zucker, Social Media oder Snooze."],
    ["d11", "dis", 3, 15, "Wochenplan", "Plane die kommende Woche: drei Ziele, feste Termine für Sport und Lernen.", "../../rueckblick/"],
    ["d12", "dis", 3, 10, "Ordnung am Arbeitsplatz", "Räume deinen Arbeitsplatz komplett auf, bis nur das Nötige liegt."],

    ["w1", "wei", 1, 10, "Eine Kurzfassung hören", "Hör oder lies eine Kurzfassung aus der Bibliothek und merk dir einen Gedanken.", "../../buecher/#kurz"],
    ["w2", "wei", 1, 5, "Ein neues Wort lernen", "Lerne ein Wort oder einen Begriff, den du noch nicht kanntest, und benutze ihn im Satz."],
    ["w3", "wei", 1, 10, "Zehn Seiten lesen", "Lies zehn Seiten in einem Buch deiner Wahl. Papier oder Reader, kein Feed."],
    ["w4", "wei", 1, 5, "Fünf-Minuten-Lernen", "Mach ein kurzes Lernhäppchen zu einem Thema, das dich interessiert.", "../../fuenfminuten/"],
    ["w5", "wei", 2, 15, "Sprache üben", "Übe fünfzehn Minuten eine Sprache, die du lernst.", "../../sprachen/"],
    ["w6", "wei", 2, 10, "Geschichte lesen", "Lies über eine Persönlichkeit oder ein Ereignis und frag dich, was du daraus lernst.", "../../geschichte/"],
    ["w7", "wei", 2, 10, "Gelerntes erklären", "Erkläre jemandem in drei Sätzen, was du zuletzt gelernt hast. Zur Not laut für dich allein."],
    ["w8", "wei", 2, 10, "Frage des Tages", "Stell dir eine große Frage, zum Beispiel: Was ist mir wirklich wichtig? Notiere drei Antworten."],
    ["w9", "wei", 3, 30, "Dreißig Minuten Tiefe", "Lies oder lerne dreißig Minuten am Stück an einem anspruchsvollen Thema.", "../../lernen/"],
    ["w10", "wei", 3, 15, "Wissen aufschreiben", "Fass ein Kapitel oder einen Artikel mit eigenen Worten auf einer Seite zusammen."],
    ["w11", "wei", 3, 20, "Gegenposition verstehen", "Such dir eine Meinung, die du nicht teilst, und schreib die stärksten Argumente dafür auf."],
    ["w12", "wei", 3, 15, "Eine Entscheidung durchdenken", "Nimm eine offene Entscheidung und schreib Vor- und Nachteile, Ziele und Risiken auf."],

    ["f1", "fok", 1, 4, "Boxatmung", "Vier Minuten Boxatmung: vier Sekunden ein, halten, aus, halten.", "../../entspannung/"],
    ["f2", "fok", 1, 10, "Handy außer Reichweite", "Leg dein Handy für zehn Minuten in einen anderen Raum, während du etwas erledigst."],
    ["f3", "fok", 1, 5, "Eine Sache zur Zeit", "Mach eine Aufgabe heute fünf Minuten lang ohne zu wechseln, ohne nebenbei etwas zu hören."],
    ["f4", "fok", 1, 5, "Schreibtisch frei", "Räume vor der Arbeit alles weg, was nicht zur Aufgabe gehört."],
    ["f5", "fok", 2, 25, "Fokus-Timer 25 Minuten", "Eine Arbeitsphase von 25 Minuten ohne Unterbrechung.", "timer"],
    ["f6", "fok", 2, 10, "Geführte Meditation", "Zehn Minuten sitzen und die Aufmerksamkeit immer wieder zum Atem holen.", "../../entspannung/"],
    ["f7", "fok", 2, 15, "Benachrichtigungen aus", "Schalte für eine Stunde alle Benachrichtigungen aus und arbeite am Wichtigsten."],
    ["f8", "fok", 2, 10, "Brain-Dump", "Schreib alles auf, was dir im Kopf herumgeht, und streich danach alles Unwichtige."],
    ["f9", "fok", 3, 50, "Zwei Fokus-Blöcke", "Zwei Phasen zu 25 Minuten mit fünf Minuten Pause. Danach schreibst du auf, was du geschafft hast.", "timer"],
    ["f10", "fok", 3, 30, "Eine Aufgabe zu Ende bringen", "Wähle die wichtigste Aufgabe und arbeite nur daran, bis sie fertig ist."],
    ["f11", "fok", 3, 20, "Leseblock ohne Ablenkung", "Lies zwanzig Minuten am Stück etwas Anspruchsvolles, ohne Handy in Reichweite.", "../../speedreading-trainer/"],
    ["f12", "fok", 3, 30, "Digitale Pause", "Verbring dreißig Minuten komplett ohne Bildschirm, nur Spazieren, Schreiben oder Denken."]
  ];
  const QUESTS = Q.map(q => ({id: q[0], a: q[1], tier: q[2], min: q[3], t: q[4], x: q[5], link: q[6] || null, timer: q[6] === "timer"}));
  QUESTS.forEach(q => { if (q.timer) q.link = null; });
  const QID = {}; QUESTS.forEach(q => { QID[q.id] = q; });
  const TAGEBUCH = {id: "journal", a: "wei", tier: 1, min: 5, t: "Abendnotiz", x: "Schreib ein paar Sätze: Was lief gut? Was lernst du daraus? Sobald du speicherst, ist die Quest erledigt.", link: null, journal: true};

  /* ---------- Zufall (stabil pro Programm und Tag) ---------- */
  function hash(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function rng(seed) { let a = hash(String(seed)) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* Höchste Stufe in dieser Phase (Tag 1 bis 66): erst leicht, dann mittel, am Ende schwer. */
  function phase(tag) { return tag <= 21 ? 1 : tag <= 44 ? 2 : 3; }
  const PHASEN = [
    {bis: 21, t: "Aufbau", x: "Tage 1 bis 21: kleine Schritte, die Kette beginnt."},
    {bis: 44, t: "Festigen", x: "Tage 22 bis 44: die Aufgaben werden anspruchsvoller."},
    {bis: 66, t: "Meistern", x: "Tage 45 bis 66: volle Stufe, jetzt wird es zur zweiten Natur."}
  ];

  function profilNeu(o) {
    const scores = {}; for (const b of BEREICHE) scores[b.k] = Math.min(5, Math.max(1, Number(o.scores && o.scores[b.k]) || 3));
    const zeit = ZEITEN[o.zeit] ? Number(o.zeit) : 30;
    return {start: o.start, scores, zeit, hard: !!o.hard, seed: o.seed || o.start, runde: o.runde || 1, alt: o.alt || [], fokus: o.fokus || null};
  }

  /* Quests eines Programmtags (1 bis 66), immer gleich für dasselbe Profil. Zuletzt das Tagebuch. */
  const cache = new Map();
  function tagesQuests(p, tag) {
    const key = [p.seed, p.runde, p.zeit, p.fokus, BEREICHE.map(b => p.scores[b.k]).join("")].join("|");
    let f = cache.get(key);
    if (!f) { f = []; cache.set(key, f); if (cache.size > 20) cache.delete(cache.keys().next().value); }
    /* Jeder Tag hängt vom Vortag ab (keine Wiederholung), daher von Tag 1 an aufbauen. */
    while (f.length < tag) f.push(tagPlanen(p, f.length + 1, f.length ? new Set(f[f.length - 1].map(q => q.id)) : new Set()));
    return f[tag - 1];
  }
  function tagPlanen(p, tag, gestern) {
    const maxStufe = phase(tag);
    const n = ZEITEN[p.zeit] || 4;
    const r = rng(p.seed + "|" + p.runde + "|" + tag);
    /* Gewicht je Bereich: schwache Bereiche kommen öfter, der Wunschbereich zusätzlich. */
    const gew = {}; for (const b of BEREICHE) gew[b.k] = 1 + (5 - (p.scores[b.k] || 3)) * 0.5 + (p.fokus === b.k ? 1 : 0);
    const gewaehlt = [], benutzt = new Set();
    for (let i = 0; i < n; i++) {
      /* Bereiche ohne Wiederholung, bis alle fünf dran waren. */
      const frei = BEREICHE.filter(b => !benutzt.has(b.k));
      const pool = frei.length ? frei : BEREICHE;
      let sum = pool.reduce((s, b) => s + gew[b.k], 0), x = r() * sum, bereich = pool[pool.length - 1];
      for (const b of pool) { x -= gew[b.k]; if (x <= 0) { bereich = b; break; } }
      benutzt.add(bereich.k);
      /* Stufe: Phase begrenzt, starke Bereiche dürfen eine Stufe höher beginnen, schwache bleiben leicht. */
      const sc = p.scores[bereich.k] || 3;
      const grenze = Math.max(1, Math.min(3, maxStufe + (sc >= 4 ? 1 : 0) - (sc <= 2 && maxStufe > 1 ? 1 : 0)));
      let kand = QUESTS.filter(q => q.a === bereich.k && q.tier <= grenze && !gestern.has(q.id) && !gewaehlt.includes(q));
      /* In der Phase bevorzugt die jeweils höchste erlaubte Stufe, sonst wird es nie schwer. */
      const hoch = kand.filter(q => q.tier === grenze);
      if (hoch.length && r() < 0.65) kand = hoch;
      if (!kand.length) kand = QUESTS.filter(q => q.a === bereich.k && !gewaehlt.includes(q));
      gewaehlt.push(kand[Math.floor(r() * kand.length)]);
    }
    gewaehlt.sort((a, b) => a.tier - b.tier || BEREICHE.findIndex(x => x.k === a.a) - BEREICHE.findIndex(x => x.k === b.a));
    return gewaehlt.concat([TAGEBUCH]);
  }

  /* ---------- Auswertung ---------- */
  const tagVon = (start, d) => Math.round((d - parse(start)) / 864e5) + 1;
  const fertig = (tagDoc, q) => q.journal ? !!(tagDoc && tagDoc.j && tagDoc.j.trim()) : !!(tagDoc && tagDoc.d && tagDoc.d.includes(q.id));
  /* Mindestens so viele Quests müssen erledigt sein, damit der Tag zählt. */
  const benoetigt = (anzahl, hard) => hard ? anzahl : Math.ceil(anzahl * 0.7);

  /* tage: {"JJJJ-MM-TT": {d: [ids], j: "Text", t: Minuten}}; heute: Date. Liefert den Gesamtstand für die Runde. */
  function auswerten(p, tage, heute) {
    const start = parse(p.start);
    const heuteTag = Math.max(0, tagVon(p.start, heute));
    const bis = Math.min(heuteTag, DAUER);
    let xp = (p.xpAlt || 0), streak = 0, best = 0, freeze = 0, perfekt = 0, ok = 0, frei = 0, verpasst = 0;
    const areaXp = {}; for (const b of BEREICHE) areaXp[b.k] = 0;
    const liste = [];
    for (let tag = 1; tag <= DAUER; tag++) {
      const d = addDays(start, tag - 1), k = iso(d);
      const qs = tagesQuests(p, tag), doc = tage[k] || {};
      const erl = qs.filter(q => fertig(doc, q)), need = benoetigt(qs.length, p.hard);
      const e = {tag, datum: k, n: qs.length, c: erl.length, need, status: "zukunft"};
      if (tag > bis) { liste.push(e); continue; }
      let tagXp = 0;
      for (const q of erl) { tagXp += XP_TIER[q.tier]; areaXp[q.a] += XP_TIER[q.tier]; }
      const istHeute = tag === heuteTag;
      if (erl.length >= need) {
        e.status = "ok"; ok++; streak++; if (streak > best) best = streak;
        if (erl.length === qs.length) { perfekt++; tagXp += BONUS_PERFEKT; e.perfekt = true; }
        tagXp += Math.min(10, Math.floor(streak / 7) * 2);
        if (streak % 7 === 0 && freeze < MAX_FREEZE) freeze++;
      } else if (istHeute) {
        e.status = "offen";
      } else if (!p.hard && freeze > 0) {
        freeze--; frei++; e.status = "frei";
      } else {
        e.status = "verpasst"; verpasst++; streak = 0;
        if (p.hard) tagXp -= STRAFE_HARD;
      }
      xp = Math.max(0, xp + tagXp);
      liste.push(e);
    }
    const st = HELD.stufeAus(xp);
    return {xp, stufe: st, rang: HELD.rang(st.lv), streak, best, freeze, perfekt, ok, frei, verpasst, areaXp, tage: liste, tag: Math.min(Math.max(heuteTag, 0), DAUER), vorbei: heuteTag > DAUER, noch: Math.max(0, DAUER - heuteTag), vorStart: heuteTag < 1};
  }

  /* ---------- Karten ---------- */
  const KARTEN = {
    sel: ["Du musst nicht bereit sein. Du musst nur anfangen.", "Mut ist, trotz Zweifel zu gehen.", "Du bist nicht dein schlechtester Tag.", "Wer sich selbst vertraut, braucht weniger Applaus.", "Jedes Mal, wenn du es tust, wird es leichter.", "Du darfst Raum einnehmen.", "Ruhige Sicherheit überzeugt mehr als laute Worte.", "Heute zählt die nächste mutige Kleinigkeit."],
    sta: ["Der Körper tut, was du ihm regelmäßig beibringst.", "Stärke wächst im Widerstand.", "Ein kurzes Training schlägt ein perfektes, das ausfällt.", "Müde sein ist kein Grund, es nicht zu versuchen.", "Du trainierst nicht für heute, sondern für die nächsten vierzig Jahre.", "Bewegung ist die billigste Medizin.", "Fang an, der Rest folgt.", "Jede Wiederholung ist eine Stimme für den Menschen, der du werden willst."],
    dis: ["Disziplin ist eine Form von Selbstachtung.", "Mach es, bis es sich normal anfühlt.", "Motivation startet dich, Gewohnheit trägt dich.", "Eine kleine Pflicht, jeden Tag, schlägt den großen Plan, der liegen bleibt.", "Tu es zuerst, dann hast du den Kopf frei.", "Was du jetzt vermeidest, kommt als Zinsen zurück.", "Der Weg ist langweilig, das Ergebnis nicht.", "Heute nicht verhandeln. Einfach machen."],
    wei: ["Wer täglich ein Stück lernt, überholt jeden, der auf den großen Moment wartet.", "Fragen sind die schärfsten Werkzeuge.", "Weisheit ist, aus Fehlern zu lernen, bevor man sie wiederholt.", "Lies, was dich herausfordert.", "Wissen, das du nicht anwendest, ist nur Gepäck.", "Wer erklären kann, hat verstanden.", "Neugier hält jung.", "Denk lange nach, handle dann klar."],
    fok: ["Dort, wo deine Aufmerksamkeit ist, wächst dein Leben.", "Eine Sache. Ganz. Jetzt.", "Aufmerksamkeit ist dein wertvollstes Gut. Verschenk sie nicht.", "Tiefe Arbeit braucht Stille.", "Wer alles gleichzeitig macht, macht nichts richtig.", "Das Handy kann warten. Dein Ziel nicht.", "Atme ein. Wähle das Wichtigste. Beginne.", "Konzentration ist wie ein Muskel."]
  };
  /* Karte des Tages: stabil pro Tag, wechselt durch die Bereiche, schwache Bereiche öfter. */
  function tageskarte(p, tag) {
    const r = rng("karte|" + p.seed + "|" + p.runde + "|" + tag);
    const gew = BEREICHE.map(b => 1 + (5 - (p.scores[b.k] || 3)) * 0.5);
    let x = r() * gew.reduce((s, v) => s + v, 0), i = 0;
    for (; i < gew.length - 1; i++) { x -= gew[i]; if (x <= 0) break; }
    const b = BEREICHE[i], liste = KARTEN[b.k];
    return {a: b.k, bereich: b, text: liste[Math.floor(r() * liste.length)], nr: Math.floor(r() * 1e6)};
  }
  /* Zufällige weitere Karte, wenn man sich mehr Zuspruch zieht. */
  function zufallskarte(zufall) {
    const b = BEREICHE[Math.floor(zufall() * BEREICHE.length)], l = KARTEN[b.k];
    return {a: b.k, bereich: b, text: l[Math.floor(zufall() * l.length)]};
  }

  /* Nach 66 Tagen: weitere Runde mit demselben Profil, XP und Serie werden mitgenommen. */
  function naechsteRunde(p, stand, heute) {
    const alt = p.alt.concat([{start: p.start, runde: p.runde, xp: stand.xp, ok: stand.ok, perfekt: stand.perfekt}]);
    return Object.assign({}, p, {start: iso(heute), runde: p.runde + 1, alt, xpAlt: stand.xp});
  }

  root.RESET = {DAUER, BEREICHE, XP_TIER, BONUS_PERFEKT, STRAFE_HARD, MAX_FREEZE, ZEITEN, FRAGEN, SKALA, ZEIT_TEXT, QUESTS, QID, TAGEBUCH, PHASEN, KARTEN, phase, profilNeu, befund, tagesQuests, auswerten, fertig, benoetigt, tagVon, tageskarte, zufallskarte, naechsteRunde};
})(typeof window !== "undefined" ? window : globalThis);
