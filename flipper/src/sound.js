// Klang: alles per WebAudio erzeugt, keine Dateien. Jeder Tisch hat seine eigene Klangfarbe (chime, cartoon, soft, synth)
// und eine kleine Hintergrundmusik (swing, funk, ambient, synthwave), die sich getrennt abschalten lässt.
(function (root) {
  "use strict";
  var ctx = null, master, sfxBus, musBus, noiseBuf, on = true, musicOn = false, style = "chime", musicStyle = null, seqTimer = 0, step = 0, nextT = 0;
  var last = {};

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp); comp.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      musBus = ctx.createGain(); musBus.gain.value = 0.1; musBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }
  function now() { return ctx.currentTime; }
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  // Ein Ton: Frequenz f (optional Gleiten nach f2), Dauer, Wellenform, Lautstärke, Verzögerung, Ziel
  function tone(f, dur, type, vol, f2, delay, bus, attack) {
    var t = now() + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, attack || 0.005, vol || 0.2, dur);
    o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(dur, freq, vol, type, q, delay, f2, bus) {
    var t = now() + (delay || 0), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = type || "lowpass"; fl.frequency.setValueAtTime(freq, t); fl.Q.value = q || 1;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, 0.002, vol || 0.2, dur);
    s.connect(fl); fl.connect(g); g.connect(bus || sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  // Glocke: mehrere unharmonische Teiltöne wie bei den alten Glockenspielen in den Geräten
  function bell(f, vol, delay, len) {
    [1, 2.76, 5.4, 8.93].forEach(function (m, i) { tone(f * m, (len || 1.2) / (1 + i * 0.8), "sine", (vol || 0.18) / (1 + i * 1.4), 0, delay); });
  }
  function arp(notes, gap, type, vol, len, delay) { notes.forEach(function (n, i) { tone(n, len || 0.18, type || "square", vol || 0.1, 0, (delay || 0) + i * gap); }); }
  var N = function (semi) { return 440 * Math.pow(2, (semi - 9) / 12); }; // 0 = C4

  // Gezupfte Saite (Cembalo): Sägezahn mit schnell schließendem Filter
  function pluck(f, vol, delay) {
    var t = now() + (delay || 0), o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.setValueAtTime(f * 8, t); fl.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.3);
    env(g, t, 0.002, vol || 0.12, 0.6); o.connect(fl); fl.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.7);
  }
  function thunk(f) { noise(0.06, 900, 0.22, "lowpass"); tone(f || 95, 0.08, "sine", 0.3, 50); }

  // Klangrezepte pro Stil. Ereignisse ohne Rezept bleiben still.
  var V = {
    chime: {
      bumper: function () { bell(N(24 + [0, 4, 7][Math.floor(Math.random() * 3)]), 0.16); thunk(70); },
      sling: function () { thunk(110); bell(N(19), 0.08, 0, 0.5); },
      drop: function () { noise(0.05, 2400, 0.2, "bandpass", 3); bell(N(28), 0.12, 0, 0.6); },
      bank: function () { bell(N(24), 0.16); bell(N(28), 0.16, 0.12); bell(N(31), 0.16, 0.24); bell(N(36), 0.2, 0.36, 1.6); },
      standup: function () { bell(N(31), 0.1, 0, 0.5); },
      spin: function () { noise(0.015, 3500, 0.12, "highpass"); },
      lane: function () { bell(N(36), 0.1, 0, 0.6); },
      lanes: function () { [0, 4, 7, 12].forEach(function (s, i) { bell(N(24 + s), 0.12, i * 0.09, 0.9); }); },
      ramp: function () { [0, 7, 12, 16, 19].forEach(function (s, i) { bell(N(19 + s), 0.11, i * 0.06, 0.8); }); },
      rampEnter: function () { noise(0.4, 300, 0.08, "bandpass", 2, 0, 1600); },
      saucer: function () { thunk(60); bell(N(12), 0.14, 0.05, 1.5); },
      multiball: function () { [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach(function (s, i) { bell(N(19 + s), 0.13, i * 0.1, 0.9); }); },
      jackpot: function () { for (var i = 0; i < 8; i++) bell(N(24 + (i % 2) * 7), 0.14, i * 0.07, 0.6); },
      drain: function () { bell(N(12), 0.14, 0, 1.5); bell(N(7), 0.14, 0.3, 1.5); bell(N(0), 0.16, 0.6, 2); }
    },
    cartoon: {
      bumper: function () { var f = 260 + Math.random() * 140; tone(f, 0.18, "sine", 0.22, f * 2.6); tone(f / 2, 0.12, "triangle", 0.15, f); },
      sling: function () { tone(500, 0.08, "square", 0.08, 1400); },
      drop: function () { tone(240, 0.22, "triangle", 0.3, 70); noise(0.08, 600, 0.15); },
      bank: function () { arp([N(12), N(16), N(19), N(24)], 0.08, "square", 0.09, 0.15); noise(0.4, 4000, 0.12, "highpass", 1, 0.3); },
      standup: function () { tone(880, 0.07, "square", 0.08, 660); },
      spin: function () { tone(1800 + Math.random() * 400, 0.025, "square", 0.04); },
      lane: function () { tone(660, 0.12, "sine", 0.15, 1320); },
      lanes: function () { arp([N(24), N(28), N(31), N(36)], 0.07, "square", 0.08); },
      ramp: function () { tone(300, 0.5, "sine", 0.2, 1800); tone(303, 0.5, "triangle", 0.1, 1810); },
      rampEnter: function () { tone(200, 0.3, "sawtooth", 0.05, 600); },
      saucer: function () { tone(120, 0.3, "square", 0.12, 60); noise(0.3, 500, 0.15); },
      eject: function () { tone(150, 0.2, "sine", 0.25, 900); },
      multiball: function () { arp([N(12), N(12), N(12), N(16), N(19), N(24)], 0.11, "square", 0.1, 0.12); arp([N(0), N(4), N(7)], 0.33, "sawtooth", 0.06, 0.3); },
      jackpot: function () { arp([N(24), N(28), N(31), N(36), N(40), N(43)], 0.05, "square", 0.08); noise(0.5, 3000, 0.1, "highpass", 1, 0.3); },
      drain: function () { [N(7), N(6), N(5), N(4)].forEach(function (f, i) { var o = tone(f, i === 3 ? 0.9 : 0.35, "sawtooth", 0.12, i === 3 ? f * 0.9 : 0, i * 0.38, 0, 0.03); void o; }); }
    },
    soft: {
      bumper: function () { var p = [0, 2, 4, 7, 9]; tone(N(24 + p[Math.floor(Math.random() * 5)]), 0.5, "sine", 0.16); tone(N(36), 0.2, "triangle", 0.03); },
      sling: function () { tone(N(12), 0.12, "triangle", 0.12, 0, 0, 0, 0.002); },
      drop: function () { tone(N(31), 0.7, "sine", 0.14); tone(N(43), 0.3, "sine", 0.05); },
      bank: function () { [0, 4, 7, 11, 14].forEach(function (s, i) { tone(N(19 + s), 1.4, "sine", 0.1, 0, i * 0.12, 0, 0.05); }); },
      standup: function () { tone(N(28), 0.5, "sine", 0.1); },
      spin: function () { noise(0.02, 5000, 0.05, "highpass"); },
      lane: function () { tone(N(31), 0.6, "sine", 0.1); },
      lanes: function () { [0, 7, 12, 16].forEach(function (s, i) { tone(N(24 + s), 1, "sine", 0.09, 0, i * 0.1); }); },
      ramp: function () { for (var i = 0; i < 7; i++) tone(N(36 + [0, 2, 7, 9, 12, 14, 19][i]), 0.6, "sine", 0.06, 0, i * 0.05); noise(0.8, 6000, 0.05, "highpass"); },
      rampEnter: function () { noise(0.9, 8000, 0.06, "highpass", 1, 0, 2000); },
      saucer: function () { tone(N(-12), 1.6, "sine", 0.22, 0, 0, 0, 0.2); tone(N(-5), 1.6, "sine", 0.1, 0, 0.1, 0, 0.3); },
      multiball: function () { [0, 4, 7, 11, 14, 19].forEach(function (s, i) { tone(N(12 + s), 2.4, "sine", 0.08, 0, i * 0.15, 0, 0.4); }); },
      jackpot: function () { [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone(N(24 + s), 0.8, "sine", 0.08, 0, i * 0.06); }); },
      drain: function () { [12, 7, 4, 0].forEach(function (s, i) { tone(N(12 + s), 1, "sine", 0.1, 0, i * 0.25, 0, 0.05); }); }
    },
    pinball: {
      // Echter Flipper: Magnetschlag, Metallklack und Glockenspiel wie bei den alten Elektromechanik-Geräten
      bumper: function () {
        noise(0.025, 2600, 0.3, "bandpass", 1.2); tone(190, 0.09, "sine", 0.55, 55);
        bell(N(36 + [0, 4, 7, 9][Math.floor(Math.random() * 4)]), 0.22, 0.01, 0.9);
      },
      sling: function () { noise(0.02, 4200, 0.32, "highpass"); tone(130, 0.1, "sine", 0.6, 45); tone(520, 0.05, "square", 0.08, 260, 0.01); },
      drop: function () { noise(0.05, 1500, 0.35, "bandpass", 2); tone(300, 0.07, "triangle", 0.3, 120); bell(N(31), 0.1, 0.03, 0.5); },
      bank: function () { noise(0.2, 900, 0.3, "bandpass", 1); [0, 4, 7, 12].forEach(function (x, i) { bell(N(28 + x), 0.18, 0.06 + i * 0.11, 1.4); }); thunk(80); },
      standup: function () { noise(0.015, 3800, 0.3, "bandpass", 3); tone(1050, 0.12, "sine", 0.12, 900); },
      spin: function () { noise(0.012, 3000, 0.14, "bandpass", 4); tone(2100 + Math.random() * 200, 0.02, "square", 0.025); },
      lane: function () { noise(0.012, 3000, 0.1, "bandpass", 3); bell(N(40), 0.13, 0, 0.5); },
      lanes: function () { [0, 4, 7, 12].forEach(function (x, i) { bell(N(36 + x), 0.17, i * 0.1, 1); }); },
      ramp: function () { noise(0.5, 700, 0.18, "bandpass", 3, 0, 2500); [0, 4, 7, 12, 16].forEach(function (x, i) { bell(N(31 + x), 0.12, 0.15 + i * 0.06, 0.8); }); },
      rampEnter: function () { noise(0.5, 400, 0.22, "bandpass", 2, 0, 1800); tone(180, 0.3, "triangle", 0.1, 90); },
      saucer: function () { noise(0.04, 1200, 0.3, "lowpass"); tone(95, 0.15, "sine", 0.6, 40); bell(N(19), 0.14, 0.08, 1.3); },
      eject: function () { tone(120, 0.08, "sine", 0.5, 50); noise(0.05, 2500, 0.3, "highpass"); tone(900, 0.15, "triangle", 0.12, 300, 0.02); },
      mover: function () { noise(0.03, 3500, 0.25, "bandpass", 3); bell(N(43), 0.14, 0, 0.6); tone(160, 0.08, "sine", 0.4, 70); },
      multiball: function () { [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach(function (s, i) { bell(N(24 + s), 0.16, i * 0.1, 1); }); thunk(70); },
      jackpot: function () { for (var i = 0; i < 9; i++) bell(N(31 + [0, 4, 7, 12][i % 4]), 0.15, i * 0.06, 0.7); thunk(60); },
      drain: function () { noise(0.5, 500, 0.2, "bandpass", 1, 0, 120); [12, 7, 3, 0].forEach(function (x, i) { bell(N(x), 0.15, 0.1 + i * 0.25, 1.4); }); }
    },
    synth: {
      bumper: function () { tone(1400 + Math.random() * 500, 0.14, "square", 0.08, 180); },
      sling: function () { tone(900, 0.09, "sawtooth", 0.07, 2400); },
      drop: function () { noise(0.35, 1800, 0.25, "lowpass", 1, 0, 120); tone(90, 0.3, "sine", 0.25, 35); },
      bank: function () { noise(0.8, 3000, 0.22, "lowpass", 1, 0, 80); arp([N(24), N(31), N(36)], 0.1, "sawtooth", 0.07); },
      standup: function () { tone(2200, 0.06, "square", 0.05, 1800); },
      spin: function () { tone(3000, 0.02, "sine", 0.05); },
      lane: function () { tone(N(36), 0.12, "square", 0.06); tone(N(43), 0.12, "square", 0.05, 0, 0.06); },
      lanes: function () { arp([N(24), N(28), N(31), N(35), N(36)], 0.05, "sawtooth", 0.07); },
      ramp: function () { tone(120, 0.7, "sawtooth", 0.12, 1800); tone(121, 0.7, "sawtooth", 0.1, 1810); },
      rampEnter: function () { noise(0.5, 200, 0.12, "bandpass", 4, 0, 4000); },
      saucer: function () { tone(110, 1.2, "sine", 0.35, 28); noise(1, 400, 0.12, "lowpass", 1, 0, 60); },
      eject: function () { tone(60, 0.4, "sawtooth", 0.15, 900); },
      multiball: function () { for (var i = 0; i < 16; i++) tone(N(12 + [0, 7, 12, 15][i % 4] + (i > 7 ? 5 : 0)), 0.12, "sawtooth", 0.06, 0, i * 0.08); },
      jackpot: function () { for (var i = 0; i < 10; i++) tone(N(24 + i * 2), 0.1, "square", 0.06, 0, i * 0.04); },
      drain: function () { tone(800, 1.2, "sawtooth", 0.1, 40); noise(1, 1000, 0.1, "lowpass", 1, 0, 60); }
    }
,
    library: {
      // Cembalo-artig gezupft, Seitenrascheln, Schreibmaschine
      bumper: function () { pluck(N(19 + [0, 3, 7, 10][Math.floor(Math.random() * 4)]), 0.14); },
      sling: function () { noise(0.05, 3000, 0.12, "bandpass", 1.5); },
      drop: function () { noise(0.18, 1800, 0.18, "bandpass", 0.8, 0, 5000); tone(140, 0.08, "sine", 0.2, 70); },
      bank: function () { [0, 3, 7, 12, 15].forEach(function (x, i) { pluck(N(12 + x), 0.12, i * 0.09); }); },
      standup: function () { tone(1600, 0.03, "square", 0.05); noise(0.03, 4000, 0.08, "highpass"); },
      spin: function () { noise(0.02, 2400, 0.07, "bandpass", 2); },
      lane: function () { pluck(N(31), 0.1); },
      lanes: function () { [0, 4, 7, 12].forEach(function (x, i) { pluck(N(19 + x), 0.11, i * 0.07); }); },
      ramp: function () { [0, 2, 3, 5, 7, 8, 11, 12].forEach(function (x, i) { pluck(N(19 + x), 0.09, i * 0.045); }); },
      rampEnter: function () { noise(0.5, 1200, 0.08, "bandpass", 1, 0, 6000); },
      saucer: function () { tone(N(-5), 0.9, "sine", 0.2); pluck(N(7), 0.12, 0.1); },
      eject: function () { noise(0.25, 1500, 0.15, "bandpass", 0.7, 0, 6000); },
      mover: function () { tone(300, 0.15, "triangle", 0.15, 120); tone(90, 0.12, "sine", 0.2); },
      multiball: function () { [0, 3, 7, 12, 15, 19, 24, 19, 15, 12].forEach(function (x, i) { pluck(N(12 + x), 0.12, i * 0.08); }); },
      jackpot: function () { for (var i = 0; i < 8; i++) pluck(N(24 + [0, 4, 7, 12][i % 4]), 0.12, i * 0.06); },
      drain: function () { [12, 10, 8, 7].forEach(function (x, i) { pluck(N(x), 0.13, i * 0.22); }); }
    }
  };
  // Für alle Tische gleich
  var COMMON = {
    mover: function () { tone(220, 0.12, "square", 0.1, 660); tone(440, 0.2, "triangle", 0.1, 0, 0.08); },
    kickback: function () { tone(70, 0.3, "sine", 0.5, 35); noise(0.2, 600, 0.3); tone(300, 0.4, "sawtooth", 0.08, 1500, 0.15); },
    mystery: function () { for (var i = 0; i < 12; i++) tone(N(24 + (i * 5) % 12), 0.05, "square", 0.05, 0, i * 0.05); tone(N(36), 0.4, "triangle", 0.12, 0, 0.62); },
    hurryStart: function () { [0, 0, 7, 7].forEach(function (x, i) { tone(N(24 + x), 0.1, "square", 0.08, 0, i * 0.12); }); },
    hurryCollect: function () { for (var i = 0; i < 14; i++) tone(N(24 + i), 0.06, "square", 0.06, 0, i * 0.035); tone(55, 0.4, "sine", 0.4, 30, 0.5); },
    hurryTick: function () { tone(1800, 0.02, "square", 0.03); },
    frenzy: function () { for (var i = 0; i < 6; i++) tone(N(30 + i * 2), 0.08, "sawtooth", 0.06, 0, i * 0.05); },
    addaball: function () { tone(N(19), 0.12, "square", 0.08); tone(N(26), 0.12, "square", 0.08, 0, 0.1); tone(N(31), 0.25, "square", 0.08, 0, 0.2); },
    flip: function () { noise(0.03, 700, 0.4, "lowpass"); tone(120, 0.08, "sine", 0.7, 45); noise(0.012, 3200, 0.2, "bandpass", 2); }, flipDown: function () { noise(0.02, 2200, 0.14, "bandpass", 2); tone(200, 0.04, "sine", 0.15, 120); },
    pull: function () { for (var i = 0; i < 6; i++) noise(0.012, 2500, 0.1, "bandpass", 4, i * 0.1); },
    launch: function (e) { noise(0.15, 1100, 0.4, "lowpass"); tone(150, 0.12, "sine", 0.55, 50); tone(420, 0.35, "triangle", 0.1 + e.power * 0.1, 140); noise(0.02, 3500, 0.25, "highpass"); },
    wall: function (e) { noise(0.03, 2200, Math.min(0.25, e.v / 4000), "bandpass", 2.5); tone(1400, 0.04, "sine", Math.min(0.08, e.v / 9000), 900); },
    clack: function () { noise(0.025, 3500, 0.12, "bandpass", 3); },
    nudge: function () { noise(0.12, 120, 0.4, "lowpass"); },
    tiltWarn: function () { tone(110, 0.4, "sawtooth", 0.1); tone(116, 0.4, "sawtooth", 0.1); },
    tilt: function () { for (var i = 0; i < 3; i++) { tone(98, 0.3, "sawtooth", 0.14, 0, i * 0.4); tone(104, 0.3, "square", 0.08, 0, i * 0.4); } },
    knock: function () { tone(55, 0.25, "sine", 0.6, 30); noise(0.08, 400, 0.4); },
    mission: function () { [0, 4, 7, 12, 16].forEach(function (s, i) { tone(N(24 + s), 0.25, "triangle", 0.1, 0, i * 0.09); }); },
    skill: function () { [0, 7, 12, 19, 24].forEach(function (s, i) { tone(N(24 + s), 0.15, "square", 0.06, 0, i * 0.05); }); },
    lockLit: function () { tone(N(31), 0.12, "triangle", 0.08); tone(N(36), 0.2, "triangle", 0.08, 0, 0.1); },
    lock: function () { tone(N(12), 0.2, "square", 0.08); tone(N(19), 0.3, "square", 0.08, 0, 0.15); },
    save: function () { tone(N(24), 0.12, "triangle", 0.1); tone(N(31), 0.2, "triangle", 0.1, 0, 0.1); },
    bonus: function () { for (var i = 0; i < 6; i++) tone(N(24 + i), 0.06, "square", 0.04, 0, i * 0.12); },
    gameover: function () { [7, 4, 0, -5].forEach(function (s, i) { tone(N(12 + s), 0.5, "triangle", 0.12, 0, i * 0.3); }); }
  };
  var ALIAS = {superjackpot: "jackpot", wizard: "multiball", extraball: "knock", shootAgain: "knock", standups: "bank", orbit: "lane"};

  function play(e) {
    if (!on || !ctx) return;
    var t = e.type, v = V[style] || V.chime;
    var tm = now();
    if (last[t] && tm - last[t] < (t === "spin" ? 0.03 : 0.045)) return;
    last[t] = tm;
    try {
      if (v[t]) v[t](e); else if (COMMON[t]) COMMON[t](e);
      else if (ALIAS[t]) { var a = ALIAS[t]; if (v[a]) v[a](e); else if (COMMON[a]) COMMON[a](e); }
    } catch (err) {}
  }

  /* ---------- Musik: kleiner Sequenzer mit Vorausplanung ---------- */
  var SONGS = {
    baroque: {bpm: 96, steps: 16, play: function (s, t) {
      // Kleines Präludium in a-Moll, Achtel gebrochen wie bei Bach
      var ch = [[-3, 0, 4, 9], [-5, 2, 5, 9], [-8, -1, 4, 8], [-3, 0, 4, 9]][Math.floor(s / 4)];
      schedTone(N(ch[[0, 1, 2, 3][s % 4]] + 12), 0.25, "sawtooth", 0.09, t, 1800);
      if (s % 4 === 0) schedTone(N(ch[0] - 12), 0.8, "triangle", 0.3, t);
    }},
    swing: {bpm: 132, steps: 16, play: function (s, t) {
      var bass = [0, 4, 7, 9, 12, 9, 7, 4, 5, 9, 12, 14, 7, 11, 14, 11];
      if (s % 2 === 0) schedTone(N(-12 + bass[s]), 0.22, "triangle", 0.5, t);
      if (s % 4 === 2) [12, 16, 19].forEach(function (x) { schedTone(N(x + (s >= 8 ? 5 : 0)), 0.1, "square", 0.05, t); });
      if (s % 2 === 1) schedNoise(0.04, 7000, 0.12, t);
    }},
    funk: {bpm: 104, steps: 16, play: function (s, t) {
      var b = [0, -1, 0, 12, -1, 10, 0, -1, 7, -1, 0, 12, -1, 3, 5, 7];
      if (b[s] >= 0) schedTone(N(-12 + b[s]), 0.12, "sawtooth", 0.25, t, 600);
      if (s % 8 === 4) schedNoise(0.12, 2500, 0.35, t);
      if (s % 8 === 0) schedTone(60, 0.15, "sine", 0.7, t, 0, 40);
      schedNoise(0.02, 8000, 0.06, t);
    }},
    ambient: {bpm: 60, steps: 16, play: function (s, t) {
      var ch = [[0, 7, 11, 16], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 19]][Math.floor(s / 4)];
      if (s % 4 === 0) ch.forEach(function (x) { schedTone(N(x), 3.8, "sine", 0.07, t, 0, 0, 1.2); });
      if (s % 2 === 1 && Math.random() < 0.5) schedTone(N(24 + [0, 2, 4, 7, 9][Math.floor(Math.random() * 5)]), 1.2, "sine", 0.05, t);
    }},
    synthwave: {bpm: 112, steps: 16, play: function (s, t) {
      var root = [0, 0, -4, -2][Math.floor(s / 4)];
      schedTone(N(-12 + root), 0.1, "sawtooth", 0.3, t, 500);
      schedTone(N(12 + root + [0, 7, 12, 15][s % 4]), 0.1, "square", 0.08, t, 2200);
      if (s % 4 === 0) schedTone(55, 0.2, "sine", 0.8, t, 0, 30);
      if (s % 8 === 4) schedNoise(0.2, 1800, 0.3, t);
    }}
  };
  function schedTone(f, dur, type, vol, t, lp, f2, attack) {
    var o = ctx.createOscillator(), g = ctx.createGain(), dst = g;
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, attack || 0.01, vol, dur);
    if (lp) { var fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = lp; o.connect(fl); fl.connect(g); } else o.connect(g);
    dst.connect(musBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function schedNoise(dur, freq, vol, t) {
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = "highpass"; fl.frequency.value = freq; env(g, t, 0.002, vol, dur);
    s.connect(fl); fl.connect(g); g.connect(musBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function scheduler() {
    var song = SONGS[musicStyle]; if (!song || !ctx) return;
    var spb = 60 / song.bpm / 4;
    while (nextT < ctx.currentTime + 0.15) { try { song.play(step, nextT); } catch (e) {} step = (step + 1) % song.steps; nextT += spb; }
  }
  function startMusic() {
    stopMusic();
    if (!musicOn || !on || !ensure() || !musicStyle) return;
    step = 0; nextT = ctx.currentTime + 0.1; seqTimer = setInterval(scheduler, 40);
  }
  function stopMusic() { if (seqTimer) clearInterval(seqTimer); seqTimer = 0; }

  // Kugelrollen: Dauerrauschen, dessen Lautstärke und Höhe der Kugelgeschwindigkeit folgen
  var roll = null;
  function setRoll(v) {
    if (!on || !ctx) { if (roll) roll.g.gain.value = 0; return; }
    if (!roll) {
      var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true; fl.type = "bandpass"; fl.Q.value = 0.8; g.gain.value = 0;
      s.connect(fl); fl.connect(g); g.connect(sfxBus); s.start(); roll = {g: g, f: fl};
    }
    var k = Math.max(0, Math.min(1, (v - 150) / 1800)), t = now();
    roll.g.gain.setTargetAtTime(k * 0.07, t, 0.05); roll.f.frequency.setTargetAtTime(250 + k * 900, t, 0.05);
  }

  root.FlipperSound = {
    roll: setRoll,
    unlock: function () { if (on) ensure(); },
    setTable: function (theme) { style = theme.sound || "chime"; musicStyle = theme.music || null; if (seqTimer) startMusic(); },
    setOn: function (v) { on = v; if (!v) stopMusic(); else { ensure(); if (musicOn) startMusic(); } },
    setMusic: function (v) { musicOn = v; if (v) startMusic(); else stopMusic(); },
    pauseMusic: stopMusic, resumeMusic: function () { if (musicOn && on) startMusic(); },
    play: play
  };
})(this);
