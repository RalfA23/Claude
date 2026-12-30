/* Reine Logik für den Supplement-Plan (ohne Browser, wird auch im Test geladen). Setzt regeln.js voraus.
   Datumsrechnung läuft über UTC-Tage ("JJJJ-MM-TT"), damit Zeitumstellung und Jahreswechsel nichts verschieben. */

var SLOTS = ["breakfast", "lunch", "dinner"];
var SLOT_NAMES = { breakfast: "Frühstück", lunch: "Mittagessen", dinner: "Abendessen", none: "Ohne feste Zeit" };
var TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
var STATI = ["active", "paused", "excluded"];

/* ---------- Datum ---------- */
function pad2(n) { return (n < 10 ? "0" : "") + n; }
function parseDate(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
  if (!m) return null;
  var t = Date.UTC(+m[1], +m[2] - 1, +m[3]), d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
}
function fmtDate(t) { var d = new Date(t); return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate()); }
function addDays(s, n) { return fmtDate(parseDate(s) + n * 86400000); }
function daysBetween(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
function weekday(s) { var w = new Date(parseDate(s)).getUTCDay(); return w === 0 ? 7 : w; } /* 1 = Mo … 7 = So */
function mondayOf(s) { return addDays(s, 1 - weekday(s)); }
function weekDates(montag) { var r = []; for (var i = 0; i < 7; i++) r.push(addDays(montag, i)); return r; }
/* Ab Samstag zeigt die Wochenansicht die kommende Woche. */
function planWeekStart(heute) { return weekday(heute) >= 6 ? addDays(mondayOf(heute), 7) : mondayOf(heute); }
function localToday(d) { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function lastDayOfMonth(ym) { /* "JJJJ-MM" → "JJJJ-MM-TT" */
  var m = /^(\d{4})-(\d{2})$/.exec(String(ym));
  if (!m || +m[2] < 1 || +m[2] > 12) return null;
  return fmtDate(Date.UTC(+m[1], +m[2], 0));
}
function fmtNum(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
function fmtDeutsch(s) { return s.slice(8, 10) + "." + s.slice(5, 7) + "." + s.slice(0, 4); }

/* ---------- Plan und Produkte ---------- */
function emptyPlan() { return { version: 1, title: "Mein Plan", products: [], notes: [] }; }
function isNum(x) { return typeof x === "number" && isFinite(x); }

/* Prüft ein Produkt. errors verhindern das Speichern, warnings sind Hinweise. */
function validateProduct(p) {
  var errors = [], warnings = [], i;
  if (!p || typeof p !== "object") return { errors: ["Kein Produkt."], warnings: warnings };
  if (typeof p.id !== "string" || !p.id) errors.push("Das Produkt hat keine Kennung.");
  if (typeof p.name !== "string" || !p.name.trim()) errors.push("Bitte gib einen Namen ein.");
  if (!isNum(p.amount) || p.amount <= 0) errors.push("Die Menge pro Einnahme muss größer als 0 sein.");
  if (typeof p.unit !== "string" || !p.unit.trim()) errors.push("Bitte gib die Einheit an, zum Beispiel Kapsel oder Tablette.");
  if (!(p.slot === null || SLOTS.indexOf(p.slot) >= 0)) errors.push("Die Tageszeit ist ungültig.");
  if (!Array.isArray(p.weekdays) || !p.weekdays.length) errors.push("Wähle mindestens einen Wochentag.");
  else for (i = 0; i < p.weekdays.length; i++) if (!(p.weekdays[i] >= 1 && p.weekdays[i] <= 7 && p.weekdays[i] % 1 === 0)) { errors.push("Ein Wochentag ist ungültig."); break; }
  if (STATI.indexOf(p.status) < 0) errors.push("Der Status ist ungültig.");
  if (p.maxPerDay != null) {
    if (!isNum(p.maxPerDay) || p.maxPerDay <= 0) errors.push("Die Höchstmenge pro Tag muss größer als 0 sein.");
    else if (isNum(p.amount) && p.amount > p.maxPerDay) errors.push("Du nimmst " + fmtNum(p.amount) + " " + (p.unit || "Stück") + " pro Tag, erlaubt sind höchstens " + fmtNum(p.maxPerDay) + ". Verringere die Menge.");
  }
  if (p.minIntervalDays != null) {
    if (!isNum(p.minIntervalDays) || p.minIntervalDays < 1 || p.minIntervalDays % 1 !== 0) errors.push("Der Mindestabstand muss eine ganze Zahl ab 1 sein.");
    else if (Array.isArray(p.weekdays) && p.weekdays.length && p.minIntervalDays <= 7) {
      var w = p.weekdays.slice().sort(function (a, b) { return a - b; });
      for (i = 0; i < w.length; i++) {
        var next = i + 1 < w.length ? w[i + 1] : w[0] + 7, gap = next - w[i];
        if (gap < p.minIntervalDays) { errors.push("Zwischen " + TAGE[w[i] - 1] + " und " + TAGE[(next - 1) % 7] + " liegen nur " + gap + (gap === 1 ? " Tag" : " Tage") + ", gefordert sind mindestens " + p.minIntervalDays + ". Wähle weniger oder weiter auseinander liegende Tage."); break; }
      }
    }
  }
  if (p.bestBefore != null && lastDayOfMonth(p.bestBefore) === null) errors.push("Das Haltbarkeitsdatum muss die Form JJJJ-MM haben.");
  if (p.ingredients != null) {
    if (!Array.isArray(p.ingredients)) errors.push("Die Inhaltsstoffe sind ungültig.");
    else for (i = 0; i < p.ingredients.length; i++) {
      var g = p.ingredients[i];
      if (!g || typeof g.stoff !== "string" || !g.stoff.trim() || !isNum(g.amount) || g.amount < 0 || typeof g.unit !== "string" || !g.unit) { errors.push("Ein Inhaltsstoff braucht Name, Menge und Einheit."); break; }
    }
  }
  if (p.group != null && p.group !== "" && p.groupOrder != null && !isNum(p.groupOrder)) errors.push("Die Reihenfolge in der Gruppe muss eine Zahl sein.");
  return { errors: errors, warnings: warnings };
}

var PRODUKT_FELDER = ["id", "name", "amount", "unit", "slot", "weekdays", "status", "strength", "ingredients", "note", "group", "groupOrder", "maxPerDay", "minIntervalDays", "withFat", "storage", "packSize", "bestBefore", "strictExpiry", "optional", "remaining", "depleted"];

/* Prüft eine Importdatei. Gibt den bereinigten Plan zurück (nur bekannte Felder). */
function validatePlan(obj) {
  var errors = [], plan = emptyPlan(), seen = {};
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { ok: false, errors: ["Die Datei ist kein Plan."], plan: null };
  if (obj.version !== 1) errors.push("Unbekannte Version: " + String(obj.version) + ". Erwartet wird 1.");
  if (!Array.isArray(obj.products)) errors.push("Es fehlt die Liste „products“.");
  if (obj.notes != null && !Array.isArray(obj.notes)) errors.push("„notes“ muss eine Liste sein.");
  plan.title = typeof obj.title === "string" && obj.title.trim() ? obj.title.trim().slice(0, 80) : "Mein Plan";
  (Array.isArray(obj.products) ? obj.products : []).forEach(function (p, i) {
    var c = {};
    PRODUKT_FELDER.forEach(function (k) { if (p && p[k] !== undefined && p[k] !== null) c[k] = p[k]; });
    if (c.slot === undefined) c.slot = null;
    var v = validateProduct(c);
    v.errors.forEach(function (e) { errors.push("Produkt " + (i + 1) + (c.name ? " („" + c.name + "“)" : "") + ": " + e); });
    if (c.id && seen[c.id]) errors.push("Produkt " + (i + 1) + ": Die Kennung " + c.id + " kommt doppelt vor.");
    if (c.id) seen[c.id] = 1;
    plan.products.push(c);
  });
  (Array.isArray(obj.notes) ? obj.notes : []).forEach(function (n, i) {
    if (!n || typeof n.name !== "string" || !n.name.trim()) { errors.push("Eintrag " + (i + 1) + " bei „Bleibt weg“ braucht einen Namen."); return; }
    plan.notes.push({ id: typeof n.id === "string" && n.id ? n.id : "n" + i, name: n.name.trim(), reason: typeof n.reason === "string" ? n.reason : "" });
  });
  return { ok: errors.length === 0, errors: errors, plan: plan };
}

/* ---------- Haltbarkeit, Vorrat ---------- */
function abgelaufen(p, datum) { var e = p.bestBefore ? lastDayOfMonth(p.bestBefore) : null; return !!e && datum > e; }

/* Hinweise zu Vorrat und Haltbarkeit eines Produkts, Stand heute. */
function vorratHinweise(p, heute) {
  var h = [];
  if (p.status === "excluded") return h;
  if (p.bestBefore) {
    var e = lastDayOfMonth(p.bestBefore);
    if (e && heute > e) h.push({ art: "abgelaufen", text: "Haltbarkeit überschritten (" + p.bestBefore.slice(5, 7) + "/" + p.bestBefore.slice(0, 4) + ")." + (p.strictExpiry ? " Wird nicht mehr zur Einnahme angezeigt." : "") });
    else if (e && daysBetween(heute, e) <= 30) h.push({ art: "bald", text: "Haltbar bis Ende " + p.bestBefore.slice(5, 7) + "/" + p.bestBefore.slice(0, 4) + "." });
  }
  if (p.depleted) h.push({ art: "leer", text: "Aufgebraucht." });
  else if (isNum(p.remaining) && p.status === "active") {
    var pro = tagesVerbrauch(p);
    if (p.remaining <= 0) h.push({ art: "leer", text: "Vorrat leer." });
    else if (pro > 0 && p.remaining / pro < 14) h.push({ art: "knapp", text: "Vorrat reicht noch etwa " + Math.floor(p.remaining / pro) + " Tage." });
  }
  return h;
}
function tagesVerbrauch(p) { return (p.weekdays || []).length * (p.amount || 0) / 7; }

/* ---------- Tagesplan ---------- */
function letzteEinnahme(checks, id, vorDatum) {
  var best = null;
  for (var d in checks) if (d < vorDatum && checks[d] && checks[d][id] != null && (best === null || d > best)) best = d;
  return best;
}
function geplant(p, datum) {
  if (p.status !== "active" || p.depleted) return false;
  if (p.weekdays.indexOf(weekday(datum)) < 0) return false;
  if (p.strictExpiry && abgelaufen(p, datum)) return false;
  return true;
}
/* Gleiche Gruppe = Alternativen: pro Tag nur das Produkt mit der kleinsten groupOrder. */
function gruppenSieger(plan, datum, gruppe) {
  var c = plan.products.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return x.p.group === gruppe && geplant(x.p, datum); });
  c.sort(function (a, b) { return (isNum(a.p.groupOrder) ? a.p.groupOrder : 999) - (isNum(b.p.groupOrder) ? b.p.groupOrder : 999) || a.i - b.i; });
  return c.length ? c[0].p : null;
}
/* Einnahmen eines Tages. extraLast: geplante frühere Einnahmen (Wochensimulation), überschreiben die Historie. */
function tagesEinnahmen(plan, datum, checks, extraLast) {
  checks = checks || {}; extraLast = extraLast || {};
  var out = [];
  plan.products.forEach(function (p) {
    if (!geplant(p, datum)) return;
    if (p.group) { var s = gruppenSieger(plan, datum, p.group); if (!s || s.id !== p.id) return; }
    var item = { product: p, slot: p.slot || "none", amount: p.amount, taken: !!(checks[datum] && checks[datum][p.id] != null), wartetBis: null };
    if (p.minIntervalDays) {
      var last = letzteEinnahme(checks, p.id, datum), ex = extraLast[p.id];
      if (ex && (!last || ex > last)) last = ex;
      if (last && !item.taken && daysBetween(last, datum) < p.minIntervalDays) item.wartetBis = addDays(last, p.minIntervalDays);
    }
    out.push(item);
  });
  var order = { breakfast: 0, lunch: 1, dinner: 2, none: 3 };
  out.sort(function (a, b) { return order[a.slot] - order[b.slot] || a.product.name.localeCompare(b.product.name, "de"); });
  return out;
}

/* Abhaken: Restmenge sinkt, Zurücknehmen stellt sie wieder her. Gibt neue checks zurück und ändert plan.products[].remaining. */
function abhaken(plan, checks, datum, id, an) {
  var p = plan.products.filter(function (x) { return x.id === id; })[0];
  if (!p) return checks;
  var day = Object.assign({}, checks[datum] || {});
  if (an && day[id] == null) {
    day[id] = p.amount;
    if (isNum(p.remaining)) p.remaining = Math.max(0, Math.round((p.remaining - p.amount) * 1000) / 1000);
  } else if (!an && day[id] != null) {
    if (isNum(p.remaining)) p.remaining = Math.round((p.remaining + day[id]) * 1000) / 1000;
    delete day[id];
  }
  var neu = Object.assign({}, checks);
  if (Object.keys(day).length) neu[datum] = day; else delete neu[datum];
  return neu;
}

/* ---------- Wochenplan ---------- */
/* Gesamtmengen zum Bereitlegen und alle Tage einer Woche (ab Montag). */
function wochenPlan(plan, montag, checks) {
  var tage = [], summen = {}, last = {};
  weekDates(montag).forEach(function (d) {
    var items = tagesEinnahmen(plan, d, checks, last).filter(function (it) { return !it.wartetBis; });
    items.forEach(function (it) {
      last[it.product.id] = d;
      var s = summen[it.product.id] || (summen[it.product.id] = { product: it.product, menge: 0, tage: 0 });
      s.menge += it.amount; s.tage++;
    });
    tage.push({ datum: d, items: items });
  });
  var liste = Object.keys(summen).map(function (k) { return summen[k]; }).sort(function (a, b) { return a.product.name.localeCompare(b.product.name, "de"); });
  return { montag: montag, tage: tage, summen: liste };
}

/* ---------- Tageszeit vorschlagen ---------- */
var FETTLOESLICH = ["vitamin d", "vitamin k", "vitamin a", "vitamin e", "epa", "dha", "omega", "coenzym q10", "q10"];
function istFettloeslich(p) {
  if (p.withFat) return true;
  return (p.ingredients || []).some(function (g) { var n = g.stoff.toLowerCase(); return FETTLOESLICH.some(function (f) { return n.indexOf(f) === 0; }); });
}
function tageszeitVorschlag(p) {
  if (istFettloeslich(p)) return { slot: "lunch", grund: "Fettlösliche Stoffe nimmst du am besten zu einer Mahlzeit mit Fett. Mittags passt das meist." };
  return { slot: "breakfast", grund: "Ohne besonderen Grund passt das Frühstück. Du kannst die Zeit jederzeit ändern." };
}

/* ---------- Mengencheck ---------- */
function limitFuer(stoff) {
  var n = String(stoff).trim().toLowerCase();
  for (var i = 0; i < LIMITS.length; i++) for (var j = 0; j < LIMITS[i].aliases.length; j++) if (n.indexOf(LIMITS[i].aliases[j]) === 0) return LIMITS[i];
  return null;
}
/* Rechnet eine Wirkstoffmenge in die Einheit der Höchstmenge um. null = Einheit unbekannt. */
function umrechnen(menge, einheit, limit) {
  var u = String(einheit).trim().toLowerCase().replace(/\./g, "");
  var inMg; /* alles über Milligramm */
  if (u === "ie" || u === "iu") { if (limit.key !== "vitamin d") return null; inMg = menge * 0.025 / 1000; }
  else if (u === "µg" || u === "ug" || u === "mcg") inMg = menge / 1000;
  else if (u === "mg") inMg = menge;
  else if (u === "g") inMg = menge * 1000;
  else return null;
  var f = { "µg": 1000, mg: 1, g: 0.001 }[limit.unit];
  return inMg * f;
}
/* Wirkstoffsummen je Tag über alle Produkte (nur Einnahmen, die an dem Tag wirklich anstehen). */
function tagesSummen(einnahmen) {
  var res = {}, unbekannt = [];
  einnahmen.forEach(function (it) {
    (it.product.ingredients || []).forEach(function (g) {
      var lim = limitFuer(g.stoff);
      if (!lim) return;
      var v = umrechnen(g.amount * it.amount, g.unit, lim);
      if (v === null) { unbekannt.push(it.product.name + ": " + g.stoff + " (" + g.unit + ")"); return; }
      var r = res[lim.key] || (res[lim.key] = { limit: lim, total: 0, teile: [] });
      r.total += v;
      r.teile.push({ product: it.product, text: dosisText(it.product, it.amount) + ", " + fmtNum(v) + " " + lim.unit + " " + lim.name });
    });
  });
  return { summen: res, unbekannt: unbekannt };
}
function dosisText(p, menge) { return fmtNum(menge == null ? p.amount : menge) + " " + p.unit + (p.strength ? " (" + p.strength + ")" : ""); }

/* Mengencheck für eine Woche: höchste Tagessumme je Stoff gegen die Höchstmenge, dazu der Wochendurchschnitt.
   Der Durchschnitt entschärft nichts: geprüft wird immer der Tag mit der höchsten Einnahme. */
function mengenCheck(plan, montag, checks) {
  var tage = weekDates(montag), last = {}, proTag = [], res = {}, unbekannt = {};
  tage.forEach(function (d) {
    var items = tagesEinnahmen(plan, d, checks, last).filter(function (it) { return !it.wartetBis; });
    items.forEach(function (it) { last[it.product.id] = d; });
    var t = tagesSummen(items);
    t.unbekannt.forEach(function (u) { unbekannt[u] = 1; });
    proTag.push(t.summen);
  });
  proTag.forEach(function (sum, i) {
    Object.keys(sum).forEach(function (k) {
      var r = res[k] || (res[k] = { limit: sum[k].limit, perDay: [0, 0, 0, 0, 0, 0, 0], peak: 0, peakDay: -1, avg: 0, teile: [] });
      r.perDay[i] = sum[k].total;
      if (sum[k].total > r.peak + 1e-9) { r.peak = sum[k].total; r.peakDay = i; r.teile = sum[k].teile; }
    });
  });
  var liste = Object.keys(res).map(function (k) {
    var r = res[k]; r.avg = r.perDay.reduce(function (a, b) { return a + b; }, 0) / 7;
    r.over = r.peak > r.limit.max + 1e-9; r.nah = !r.over && r.peak >= r.limit.max * 0.8;
    return r;
  });
  return { stoffe: liste, unbekannt: Object.keys(unbekannt), ueber: liste.filter(function (r) { return r.over; }) };
}

/* ---------- Fragebogen, Stopp-Regeln, Vorschläge ---------- */
function beantwortet(v) { return v !== undefined && v !== null && v !== "skip" && v !== ""; }

/* Keine Vorschläge, sondern Verweis an Praxis oder Apotheke. */
function stoppCheck(a) {
  a = a || {};
  var gruende = [];
  var fehlt = function (id, text) { if (!beantwortet(a[id])) gruende.push({ id: id + "-fehlt", text: text }); };
  if (!beantwortet(a.alter)) gruende.push({ id: "alter-fehlt", text: "Ohne dein Alter kann ich keine Vorschläge machen." });
  else if (a.alter < 18) gruende.push({ id: "minderjaehrig", text: "Unter 18 Jahren sollte eine Arztpraxis oder Apotheke beraten." });
  fehlt("geschlecht", "Ohne die Angabe zum Geschlecht kann ich keine Vorschläge machen.");
  fehlt("schwanger", "Ohne die Angabe zu Schwangerschaft, Stillzeit und Kinderwunsch kann ich keine Vorschläge machen.");
  if (a.schwanger === "ja") gruende.push({ id: "schwanger", text: "In Schwangerschaft, Stillzeit und bei Kinderwunsch gelten eigene Werte. Bitte lass dich in der Arztpraxis oder Apotheke beraten." });
  fehlt("medikamente", "Ohne die Angabe zu Medikamenten kann ich keine Vorschläge machen.");
  if (a.medikamente === "ja") gruende.push({ id: "medikamente", text: "Bei regelmäßigen Medikamenten können sich Stoffe gegenseitig beeinflussen. Bitte frag in der Arztpraxis oder Apotheke." });
  fehlt("erkrankung", "Ohne die Angabe zu Erkrankungen kann ich keine Vorschläge machen.");
  if (a.erkrankung === "ja") gruende.push({ id: "erkrankung", text: "Bei Erkrankungen an Niere, Leber, Herz oder Schilddrüse, Nierensteinen oder anderen chronischen Erkrankungen sollte die Praxis entscheiden." });
  if (!a.allergien || a.allergien === "skip" || typeof a.allergien !== "object") gruende.push({ id: "allergien-fehlt", text: "Ohne die Angabe zu Allergien kann ich keine Vorschläge machen." });
  return { stopp: gruende.length > 0, gruende: gruende };
}

function sichtbareRegeln(regeln) {
  return (regeln || VORSCHLAG_REGELN).filter(function (r) { return r.quelle && typeof r.quelle.url === "string" && /^https:\/\//.test(r.quelle.url) && r.quelle.name && r.geprueft; });
}

/* Vorschläge. kontext: {heute, bestand: {limitKey: höchste Tagesmenge aus eigenen Produkten}}. */
function vorschlaege(a, kontext, regeln) {
  a = a || {}; kontext = kontext || { heute: localToday() };
  var st = stoppCheck(a);
  if (st.stopp) return { stopp: true, gruende: st.gruende, liste: [], nichtsNoetig: false };
  var rang = {}; EINSTUFUNGEN.forEach(function (e, i) { rang[e] = i; });
  var liste = sichtbareRegeln(regeln).filter(function (r) { return r.gilt(a, kontext); }).map(function (r) {
    var out = {
      id: r.id, stoff: r.stoff, einstufung: r.einstufung, bedingung: r.bedingung,
      warum: typeof r.warum === "function" ? r.warum(a, kontext) : r.warum,
      dagegen: typeof r.dagegen === "function" ? r.dagegen(a, kontext) : r.dagegen,
      hoechst: r.hoechst, quelle: r.quelle, geprueft: r.geprueft, limit: r.limit || null, bereits: null
    };
    if (r.limit && kontext.bestand && kontext.bestand[r.limit]) {
      var lim = LIMITS.filter(function (l) { return l.key === r.limit; })[0], b = kontext.bestand[r.limit];
      out.bereits = "Mit deinen Produkten nimmst du schon " + fmtNum(b) + " " + lim.unit + " pro Tag (Höchstmenge " + fmtNum(lim.max) + " " + lim.unit + ").";
      if (b >= lim.max - 1e-9 && (r.einstufung === "sinnvoll" || r.einstufung === "möglich")) { out.einstufung = "nicht empfohlen"; out.warum = "Du erreichst die Höchstmenge schon mit deinen Produkten. " + out.warum; }
    }
    return out;
  });
  liste.sort(function (x, y) { return rang[x.einstufung] - rang[y.einstufung]; });
  var nichtsNoetig = !liste.some(function (v) { return v.einstufung === "sinnvoll" || v.einstufung === "möglich"; });
  return { stopp: false, gruende: [], liste: liste, nichtsNoetig: nichtsNoetig };
}

/* Höchste Tagesmenge je Stoff aus den eigenen Produkten (für „bereits“-Hinweise bei Vorschlägen). */
function bestandAusPlan(plan, heute) {
  var mc = mengenCheck(plan, planWeekStart(heute), {}), r = {};
  mc.stoffe.forEach(function (s) { r[s.limit.key] = s.peak; });
  return r;
}

/* Fragen der Reihe nach; liefert die Nummer der nächsten Frage oder -1. */
function frageNr(id) { for (var i = 0; i < FRAGEN.length; i++) if (FRAGEN[i].id === id) return i; return -1; }
function antwortText(frage, a) {
  var v = a[frage.id];
  if (v === undefined) return "noch offen";
  if (v === "skip") return "nicht angegeben";
  if (frage.typ === "zahl") return v + (frage.einheit ? " " + frage.einheit : "");
  if (frage.typ === "mehrfach") { var t = frage.optionen.filter(function (o) { return v[o.v]; }).map(function (o) { return o.t; }); return t.length ? t.join(", ") : frage.keine; }
  if (frage.typ === "wahl") { var o = frage.optionen.filter(function (x) { return x.v === v; })[0]; return o ? o.t : String(v); }
  return String(v);
}
