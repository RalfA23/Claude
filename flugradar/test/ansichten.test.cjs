// Lädt views.js mit Attrappen für DOM und Canvas und spielt jede Ansicht mit Beispieldaten durch. Prüft auf Ausnahmen, nicht auf das Aussehen.
const fs = require("fs");
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
function proxyCtx() {
  const grad = {addColorStop() {}};
  const base = {canvas: null, measureText: (s) => ({width: String(s).length * 6})};
  return new Proxy(base, {get(t, k) { if (k in t) return t[k]; if (k === "createLinearGradient" || k === "createRadialGradient") return () => grad; if (k === "getImageData") return () => ({data: new Uint8ClampedArray(16)}); return () => {}; }, set() { return true; }});
}
function el(tag) {
  const e = {tag, children: [], style: {setProperty() {}}, dataset: {}, className: "", textContent: "", listeners: {}, attrs: {},
    classList: {add() {}, remove() {}, toggle() {}, contains() { return false; }},
    appendChild(c) { this.children.push(c); return c; }, replaceChildren(...c) { this.children = c; }, remove() {},
    setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); },
    getBoundingClientRect() { return {width: 1000, height: 700, left: 0, top: 0}; },
    querySelectorAll() { return []; }, querySelector() { return null; }, scrollIntoView() {}, getContext() { return proxyCtx(); },
    get firstChild() { return this.children[0]; }, offsetWidth: 1, value: "0", hidden: false, innerText: ""};
  if (tag === "canvas") { e.width = 400; e.height = 160; }
  return e;
}
const byId = {};
["viewbox", "tabs", "rotate", "places", "placesave", "placedel", "stage", "status"].forEach((i) => { byId[i] = el("div"); byId[i].id = i; });
global.window = global; global.document = {getElementById: (i) => byId[i] || (byId[i] = el("div")), createElement: el, createElementNS: el, body: el("body"), hidden: false, addEventListener() {}};
global.navigator = {}; global.localStorage = {getItem() { return null; }, setItem() {}};
global.requestAnimationFrame = (f) => { global.__raf = f; return 1; }; global.addEventListener = () => {}; global.MutationObserver = class { observe() {} };
global.history = {replaceState() {}}; global.location = {hash: ""}; global.devicePixelRatio = 1; global.confirm = () => true;
global.Image = class { set src(v) { this._s = v; } get src() { return this._s; } };
global.fetch = () => Promise.resolve({ok: true, json: () => Promise.resolve({})});
global.setTimeout = (f) => 0; global.clearTimeout = () => {}; global.setInterval = () => 0; global.clearInterval = () => {};
const S = {lat: 53.55, lon: 9.99, name: "Hamburg", radius: 20, units: "metric", view: null};
const route = {from: "BSL", to: "SAW", fromCity: "Basel", toCity: "Istanbul", fromLat: 47.59, fromLon: 7.53, toLat: 40.9, toLon: 29.3, op: {name: "Pegasus Airlines", iata: "PC", icao: "PGT"}};
function plane(o) { return Object.assign({hex: "3c6444", flight: "DLH2NA", cs: "DLH2NA", reg: "D-AIBD", type: "A319", cat: "A3", lat: 53.6, lon: 10.1, alt: 4100, gs: 217, trk: 263, vs: -1080, dist: 9.5, dir: 40, squawk: "1000", route, op: route.op, info: {type: "A319", owner: "Lufthansa", mfr: "Airbus", country: "Germany", photo: "x.jpg"}}, o); }
const list = [plane(), plane({hex: "a", cs: "EZY1", type: "A20N", alt: 23000, vs: 1600, dist: 12, dir: 200, route: null, op: null}), plane({hex: "b", cs: "CHX2", reg: "D-HXXX", type: "EC35", cat: "A7", heli: true, alt: 1200, vs: 0, dist: 3, dir: 90}), plane({hex: "c", cs: "FOO3", type: "ZZZZ", cat: "A5", alt: null, gs: null, trk: null, vs: null, ground: true})];
const F = {num: (n, d) => Number(n).toFixed(d || 0), alt: (a) => a.alt == null ? "–" : a.alt + " ft", speed: (a) => a.gs + " km/h", vrate: (a) => a.vs + "", km: (d) => d + " km", dir: () => "N", type: (a) => a.type, airline: (a) => (a.op && a.op.name) || "Airline", route: (a) => a.cs};
let after = null;
global.FR = {$: (i) => byId[i] || (byId[i] = el("div")), S, PROXY: "p", ADSBDB: "a/", BRAND: {PGT: ["#ffcc00", "#333"]}, TYPES: {}, routes: {}, infos: {}, logos: {}, fmt: F,
  list: () => list, current: () => list[0], enrich: (a) => a, dist: () => 100, bearing: () => 0, lookup() {}, lookupAircraft() {}, opOf: () => null, logoFor: () => null, hashColor: () => "#345",
  save() {}, setPlace() {}, poll() {}, idx: () => 0, pinnedHex: () => null, isDemo: () => false, pin() {}, next() {}, setTracked() {}, tracked: () => null, onData(fn) { this.hook = fn; },
  redrawAll() {}, statusText: () => "live", set afterRedraw(f) { after = f; }, get afterRedraw() { return after; }};
const errors = [];
console.error = (...a) => errors.push(a.map(String).join(" "));
const code = fs.readFileSync(path.join(__dirname, "..", "public", "views.js"), "utf8");
new Function(code)();
FR.hook(list);
const ids = ["flap", "poster", "radar", "duo", "suche", "board", "karte", "profil", "tower", "cockpit", "bauplan", "spotter", "kids"];
test("jede Ansicht läuft mit Flugzeug, Hubschrauber, Boden und ohne Flugzeug ohne Fehler", () => {
  for (const id of ids) {
    for (const variant of ["plane", "heli", "ground", "none"]) {
      const L = variant === "none" ? [] : list, a = variant === "heli" ? list[2] : variant === "ground" ? list[3] : variant === "none" ? null : list[0];
      FR.list = () => L; FR.current = () => a;
      FR.setView(id);
      FR.afterRedraw();
      for (let t = 1; t <= 4; t++) global.__raf(t * 250);
    }
  }
  assert.deepStrictEqual(errors, []);
});
