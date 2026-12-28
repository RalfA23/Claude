// 3D-Ansicht des Flippertischs (three.js). Die Physik bleibt 2D in engine.js, hier wird nur gezeichnet:
// Spielfeld als gemaltes Bild, Wände, Bumper, Flipper, Rampen und Kugel als echte Körper mit Licht und Spiegelung.
// Wird mit three.js zu src/r3d.bundle.js gebündelt (npm run bundle) und als window.Flipper3D eingebettet.
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

var W = 600, H = 1100, R = 11, TAU = Math.PI * 2;
function X(x) { return x - 300; }
function Z(y) { return y - 550; }

function envTexture() {
  var c = document.createElement("canvas"); c.width = 512; c.height = 256; var g = c.getContext("2d");
  var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#9fb6ff"); gr.addColorStop(0.45, "#3a2a6a"); gr.addColorStop(0.5, "#120a2a"); gr.addColorStop(1, "#05030f");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  // Leuchtstreifen wie Deckenlampen
  g.fillStyle = "rgba(255,255,255,.95)"; g.fillRect(60, 40, 120, 10); g.fillRect(300, 30, 160, 8);
  g.fillStyle = "rgba(255,120,240,.8)"; g.fillRect(200, 70, 80, 6);
  g.fillStyle = "rgba(60,220,255,.8)"; g.fillRect(400, 80, 70, 6);
  var t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

function fieldShape() {
  // Umriss wie fieldPath(): links hoch bis y=280, Halbkreis (Mittelpunkt 300/280, r 280), rechts hinunter
  var s = new THREE.Shape(), i, a;
  s.moveTo(X(20), -Z(H)); s.lineTo(X(20), -Z(280));
  for (i = 0; i <= 40; i++) { a = Math.PI + Math.PI * i / 40; s.lineTo(X(300 + 280 * Math.cos(a)), -Z(280 + 280 * Math.sin(a))); }
  s.lineTo(X(580), -Z(H)); s.closePath();
  return s;
}

export function create(canvas, game, theme, opts) {
  opts = opts || {};
  var renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance"});
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(opts.lowPower ? 1 : dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  var scene = new THREE.Scene();
  var env = envTexture(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(env).texture; env.dispose(); pm.dispose();
  var camera = new THREE.PerspectiveCamera(40, 1, 10, 4000);

  var w = game.w, def = game.def;
  var T = {renderer: renderer, scene: scene, camera: camera, dyn: {}, w: w};

  /* ----- Licht ----- */
  scene.add(new THREE.HemisphereLight(0x8fa0ff, 0x1a0a2e, 0.7));
  var sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-300, 700, 400); scene.add(sun);
  var rim = new THREE.DirectionalLight(0xff5fe0, 0.9); rim.position.set(400, 300, -500); scene.add(rim);
  var ballLight = new THREE.PointLight(0x6fe9ff, 0, 260, 1.6); ballLight.position.set(0, 60, 0); scene.add(ballLight);

  /* ----- Material ----- */
  var chrome = new THREE.MeshStandardMaterial({color: 0xdfe6f3, metalness: 1, roughness: 0.18});
  var rail = new THREE.MeshStandardMaterial({color: 0x9d86ff, metalness: 0.9, roughness: 0.22});
  var dark = new THREE.MeshStandardMaterial({color: 0x0a0618, metalness: 0.6, roughness: 0.5});
  var glow = function (c, i) { return new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: i == null ? 1.4 : i, roughness: 0.4}); };

  /* ----- Spielfeld mit Bild ----- */
  var fg = new THREE.ShapeGeometry(fieldShape(), 24); fg.rotateX(-Math.PI / 2);
  var pos = fg.attributes.position, uv = fg.attributes.uv;
  for (var i = 0; i < pos.count; i++) { // UV: Bild deckend, Hochformat
    var px = pos.getX(i) + 300, pz = pos.getZ(i) + 550;
    uv.setXY(i, 0.5 + ((px - 20) / 560 - 0.5) * 0.969, 1 - pz / H);
  }
  var fieldMat = new THREE.MeshStandardMaterial({color: 0x0a0818, roughness: 0.22, metalness: 0.15, envMapIntensity: 0.55});
  var field = new THREE.Mesh(fg, fieldMat); scene.add(field);
  var img = new Image();
  img.onload = function () {
    var tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true;
    fieldMat.map = tex; fieldMat.color.set(0xffffff); fieldMat.emissiveMap = tex; fieldMat.emissive.set(0x555555); fieldMat.needsUpdate = true;
  };
  img.src = "art/orbit9.jpg";

  /* ----- Gehäuse: Seitenwände und Rückwand ----- */
  var sidemetal = new THREE.MeshStandardMaterial({color: 0x1c1640, metalness: 0.8, roughness: 0.45});
  function box(w, h, d, mat, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); scene.add(m); return m; }
  box(20, 100, H + 60, dark, X(20) - 10, 30, 0); box(20, 100, H + 60, dark, X(580) + 10, 30, 0);
  box(22, 4, H + 60, sidemetal, X(20) - 10, 82, 0); box(22, 4, H + 60, sidemetal, X(580) + 10, 82, 0);
  // Boden unter dem Tisch als dunkle Fläche, damit nie der Hintergrund durchscheint
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(2400, 3000), new THREE.MeshBasicMaterial({color: 0x04030a})); floor.rotation.x = -Math.PI / 2; floor.position.y = -40; scene.add(floor);

  /* ----- Backglass mit Wächterfigur, Neonleisten, Leuchtsäulen ----- */
  var glassMat = new THREE.MeshBasicMaterial({color: 0x000000, toneMapped: false});
  var backglass = new THREE.Mesh(new THREE.PlaneGeometry(560, 420), glassMat); backglass.position.set(0, 215, Z(0) - 30); backglass.rotation.x = -0.08; scene.add(backglass);
  var gimg = new Image();
  gimg.onload = function () { var tx = new THREE.Texture(gimg); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.needsUpdate = true; glassMat.map = tx; glassMat.color.set(0xffffff); glassMat.needsUpdate = true; };
  gimg.src = "art/orbit9-wachter.jpg";
  var neonL = new THREE.MeshStandardMaterial({color: 0x21d4fd, emissive: 0x21d4fd, emissiveIntensity: 2, roughness: 0.3});
  var neonR = new THREE.MeshStandardMaterial({color: 0xff3df2, emissive: 0xff3df2, emissiveIntensity: 2, roughness: 0.3});
  box(3, 4, H + 40, neonL, X(20) - 1, 70, 0); box(3, 4, H + 40, neonR, X(580) + 1, 70, 0);
  box(3, 3, H + 40, neonL, X(20) - 1, 40, 0); box(3, 3, H + 40, neonR, X(580) + 1, 40, 0);
  var pylons = [];
  [-380, -120, 140, 400].forEach(function (zz, i) { [-1, 1].forEach(function (sd) {
    var m = new THREE.Mesh(new THREE.ConeGeometry(9, 46, 5), sd < 0 ? neonL : neonR); m.position.set(sd * 312, 110, zz); scene.add(m); pylons.push(m);
  }); });
  T.neon = [neonL, neonR];

  /* ----- Wächter-Figuren auf den Seitenwänden (Roboter mit Visier, schauen der Kugel nach) ----- */
  var guards = [];
  function guard(x, z, flip) {
    var g = new THREE.Group(), body = new THREE.MeshStandardMaterial({color: 0x7f8fb0, metalness: 0.9, roughness: 0.3}), visor = glow(flip ? 0xff3df2 : 0x21d4fd, 2.4);
    var legs = [-5, 5].map(function (dx) { var l = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4, 22, 10), body); l.position.set(dx, 11, 0); g.add(l); return l; });
    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(9, 14, 4, 12), body); torso.position.y = 34; g.add(torso);
    var core = new THREE.Mesh(new THREE.SphereGeometry(3.4, 10, 8), visor); core.position.set(0, 36, 8); g.add(core);
    var pack = new THREE.Mesh(new THREE.BoxGeometry(12, 18, 6), dark); pack.position.set(0, 36, -9); g.add(pack);
    var head = new THREE.Group(), hd = new THREE.Mesh(new THREE.SphereGeometry(7.5, 16, 12), body); head.add(hd);
    var vs = new THREE.Mesh(new THREE.SphereGeometry(5.4, 12, 8, -1.1, 2.2, 0.9, 1.1), visor); vs.position.set(0, 0.5, 3.4); head.add(vs);
    head.position.y = 54; g.add(head);
    var arms = [-1, 1].map(function (sd) { var a = new THREE.Mesh(new THREE.CapsuleGeometry(3, 16, 4, 8), body); a.position.set(sd * 13, 36, 0); a.rotation.z = sd * 0.35; g.add(a); return a; });
    var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 14, 6), chrome); ant.position.set(5, 66, 0); g.add(ant);
    var tip = new THREE.Mesh(new THREE.SphereGeometry(2, 8, 6), visor); tip.position.set(5, 74, 0); g.add(tip);
    g.position.set(x, 84, z); g.scale.setScalar(1.9); scene.add(g); guards.push({g: g, head: head, arms: arms, core: core, flip: flip, ph: Math.random() * 6});
  }
  [-300, 80].forEach(function (zz) { guard(-290, zz, false); guard(290, zz, true); });

  /* ----- Leuchtende Pfeile und Ringe in der Spielfeldmitte ----- */
  var chev = [];
  [[280, 660], [280, 700], [280, 740]].forEach(function (p, i) {
    var sh = new THREE.Shape(); sh.moveTo(-26, 0); sh.lineTo(0, 14); sh.lineTo(26, 0); sh.lineTo(26, -8); sh.lineTo(0, 6); sh.lineTo(-26, -8); sh.closePath();
    var gg = new THREE.ExtrudeGeometry(sh, {depth: 1.2, bevelEnabled: false}); gg.rotateX(-Math.PI / 2);
    var m = new THREE.Mesh(gg, glow(0xfff1a8, 1)); m.position.set(X(p[0]), 0.9, Z(p[1])); m.rotation.y = Math.PI; scene.add(m); chev.push(m);
  });
  var rings = [];
  [[140, 600, 0x21d4fd], [420, 600, 0xff3df2], [280, 560, 0x39ffb0]].forEach(function (p) {
    var rg = new THREE.Mesh(new THREE.TorusGeometry(22, 1.8, 8, 40), glow(p[2], 1.2)); rg.rotation.x = Math.PI / 2; rg.position.set(X(p[0]), 1.6, Z(p[1])); scene.add(rg); rings.push(rg);
    var dsk = new THREE.Mesh(new THREE.CircleGeometry(19, 28), new THREE.MeshBasicMaterial({color: p[2], transparent: true, opacity: 0.14})); dsk.rotation.x = -Math.PI / 2; dsk.position.set(X(p[0]), 1.2, Z(p[1])); scene.add(dsk);
  });

  /* ----- Feste Wände (zusammengefasst) ----- */
  var wallGeos = [], railGeos = [];
  function capsule(ax, ay, bx, by, r, h) {
    var len = Math.hypot(bx - ax, by - ay); if (len < 0.5) return null;
    var g = new THREE.CapsuleGeometry(r, len, 4, 10); g.rotateZ(Math.PI / 2); // entlang X
    var sc = new THREE.Matrix4().makeScale(1, h / (2 * r), 1);
    g.applyMatrix4(sc);
    var m = new THREE.Matrix4().makeRotationY(-Math.atan2(by - ay, bx - ax)); m.setPosition(X((ax + bx) / 2), h / 2, Z((ay + by) / 2));
    g.applyMatrix4(m); return g;
  }
  w.segs.forEach(function (s) {
    if (s.hidden || s.tag === "drop" || s.tag === "standup" || s.tag === "plunger") return;
    var g = capsule(s.ax, s.ay, s.bx, s.by, Math.max(2.2, s.r * 0.8), s.tag === "gate" ? 6 : 18); if (!g) return;
    (s.tag === "sling" ? railGeos : wallGeos).push(g);
  });
  if (wallGeos.length) scene.add(new THREE.Mesh(mergeGeometries(wallGeos), chrome));
  // Slingshot-Gummi
  var rubber = [[[96, 762], [96, 836], [148, 868]], [[464, 762], [464, 836], [412, 868]]];
  rubber.forEach(function (p) {
    var sh = new THREE.Shape(); sh.moveTo(X(p[0][0]), -Z(p[0][1])); sh.lineTo(X(p[1][0]), -Z(p[1][1])); sh.lineTo(X(p[2][0]), -Z(p[2][1])); sh.closePath();
    var gg = new THREE.ExtrudeGeometry(sh, {depth: 10, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2}); gg.rotateX(-Math.PI / 2);
    scene.add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({color: 0xb020d8, emissive: 0x6a0f8a, emissiveIntensity: 0.7, roughness: 0.35, metalness: 0.2})));
  });
  var slingMeshes = [];
  w.segs.forEach(function (s) { if (s.tag === "sling") { var g = capsule(s.ax, s.ay, s.bx, s.by, 4, 14); var m = new THREE.Mesh(g, glow(0xffd0ff, 0.2)); m.userData.seg = s; scene.add(m); slingMeshes.push(m); } });

  /* ----- Pfosten und Bumper ----- */
  var postGeo = new THREE.CylinderGeometry(1, 1, 1, 16), capGeo = new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2);
  var bumpers = [];
  w.circs.forEach(function (o) {
    if (o.tag === "post") {
      var p = new THREE.Mesh(postGeo, chrome); p.scale.set(o.r, 22, o.r); p.position.set(X(o.x), 11, Z(o.y)); scene.add(p);
      var c = new THREE.Mesh(capGeo, chrome); c.scale.set(o.r * 1.1, 6, o.r * 1.1); c.position.set(X(o.x), 22, Z(o.y)); scene.add(c);
    } else if (o.tag === "bumper") {
      var grp = new THREE.Group(); grp.position.set(X(o.x), 0, Z(o.y));
      var big = o.i === 0 && def.id === "weltraum";
      var base = new THREE.Mesh(postGeo, dark); base.scale.set(o.r + 5, 10, o.r + 5); base.position.y = 5; grp.add(base);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(o.r + 2, 3.4, 12, 40), chrome); ring.rotation.x = Math.PI / 2; ring.position.y = 20; grp.add(ring);
      var stem = new THREE.Mesh(postGeo, big ? glow(0x8a3dd1, 0.5) : chrome); stem.scale.set(o.r - 2, 20, o.r - 2); stem.position.y = 17; grp.add(stem);
      var capMat = big ? new THREE.MeshStandardMaterial({color: 0x9a4de8, emissive: 0x5a1fa0, emissiveIntensity: 0.8, metalness: 0.3, roughness: 0.15})
        : new THREE.MeshStandardMaterial({color: 0xcff6ff, emissive: 0x21d4fd, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.12});
      var cap = new THREE.Mesh(capGeo, capMat); cap.scale.set(o.r - 1, big ? 34 : 22, o.r - 1); cap.position.y = 27; grp.add(cap);
      if (big) { var pr = new THREE.Mesh(new THREE.TorusGeometry(o.r + 20, 2.2, 8, 60), glow(0x21d4fd, 1.2)); pr.rotation.set(Math.PI / 2 - 0.2, 0.1, -0.35); pr.position.y = 30; grp.add(pr); }
      scene.add(grp); bumpers.push({o: o, grp: grp, cap: cap, mat: capMat, scale: 1});
    }
  });
  T.bumpers = bumpers;

  /* ----- Flipper ----- */
  function flipperGeo(f) {
    var len = f.len, s, n = 14, i, a;
    s = new THREE.Shape();
    s.moveTo(0, -f.r0);
    s.lineTo(len, -f.r1);
    for (i = 0; i <= n; i++) { a = -Math.PI / 2 + Math.PI * i / n; s.lineTo(len + Math.cos(a) * f.r1, Math.sin(a) * f.r1); }
    s.lineTo(0, f.r0);
    for (i = 0; i <= n; i++) { a = Math.PI / 2 + Math.PI * i / n; s.lineTo(Math.cos(a) * f.r0, Math.sin(a) * f.r0); }
    var g = new THREE.ExtrudeGeometry(s, {depth: 12, bevelEnabled: true, bevelSize: 2.4, bevelThickness: 2.4, bevelSegments: 3, curveSegments: 10});
    g.rotateX(-Math.PI / 2); // Umriss-y wird zu z
    g.translate(0, 4, 0);
    return g;
  }
  var flipMat = new THREE.MeshStandardMaterial({color: 0xf2f8ff, metalness: 0.2, roughness: 0.16, emissive: 0x1a4a66, emissiveIntensity: 0.5});
  var flips = w.flippers.map(function (f) {
    var grp = new THREE.Group(), m = new THREE.Mesh(flipperGeo(f), flipMat); grp.add(m);
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 4, 16), glow(0x21d4fd, 1.4)); cap.position.set(0, 23, 0); grp.add(cap);
    grp.position.set(X(f.px), 0, Z(f.py)); scene.add(grp); return {f: f, grp: grp};
  });

  /* ----- Rampen: Glasrohr mit Leuchtschienen ----- */
  w.ramps.forEach(function (r) {
    var pts = r.path.map(function (p, i) { var k = Math.min(1, i / 3); return new THREE.Vector3(X(p[0]), 8 + 26 * Math.sin(k * Math.PI / 2), Z(p[1])); });
    var curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
    var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 17, 10, false), new THREE.MeshPhysicalMaterial({color: 0xff4fe0, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0, emissive: 0xff2fd0, emissiveIntensity: 0.25, side: THREE.DoubleSide, depthWrite: false}));
    scene.add(tube);
    [-1, 1].forEach(function (sd) {
      var lp = [], N = 160; for (var i = 0; i <= N; i++) { var t = i / N, p = curve.getPoint(t), tg = curve.getTangent(t); lp.push(new THREE.Vector3(p.x + (-tg.z) * 16 * sd, p.y - 8, p.z + tg.x * 16 * sd)); }
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lp), 160, 2.6, 6, false), glow(0xff5fe8, 1.3)));
    });
    // Einfahrt: Bogen
    var ar = new THREE.Mesh(new THREE.TorusGeometry(20, 3, 8, 24, Math.PI), glow(0xff5fe8, 1.6)); ar.position.set(X(r.entry.x), 6, Z(r.entry.y - 14)); ar.rotation.y = 0; scene.add(ar);
  });

  /* ----- Fallziele, Standziele ----- */
  var targets = [];
  w.segs.forEach(function (s) {
    if (s.tag !== "drop" && s.tag !== "standup") return;
    var len = Math.hypot(s.bx - s.ax, s.by - s.ay), ang = Math.atan2(s.by - s.ay, s.bx - s.ax);
    var mat = new THREE.MeshStandardMaterial({color: s.tag === "drop" ? 0x21d4fd : 0xff3df2, emissive: s.tag === "drop" ? 0x0a6a90 : 0x8a1080, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.3});
    var m = new THREE.Mesh(new THREE.BoxGeometry(len, 1, 9), mat); m.rotation.y = -ang; m.position.set(X((s.ax + s.bx) / 2), 0, Z((s.ay + s.by) / 2)); scene.add(m);
    targets.push({s: s, m: m, mat: mat, h: s.tag === "drop" ? 28 : 18});
  });
  T.targets = targets;

  /* ----- Spinner, Schwarzes Loch, UFO ----- */
  var spinner = null;
  if (w.spinner) {
    var sp = new THREE.Mesh(new THREE.BoxGeometry(w.spinner.w, 14, 2), new THREE.MeshStandardMaterial({color: 0xff3df2, emissive: 0xff3df2, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.3}));
    sp.position.set(X(w.spinner.x), 20, Z(w.spinner.y)); scene.add(sp);
    var axle = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, w.spinner.w + 8, 8), chrome); axle.rotation.z = Math.PI / 2; axle.position.copy(sp.position); scene.add(axle);
    spinner = sp;
  }
  var holeRings = [];
  if (w.saucer) {
    var sc = w.saucer, hg = new THREE.Group(); hg.position.set(X(sc.x), 1, Z(sc.y));
    var hole = new THREE.Mesh(new THREE.CircleGeometry(15, 32), new THREE.MeshBasicMaterial({color: 0x000000})); hole.rotation.x = -Math.PI / 2; hole.position.y = 1; hg.add(hole);
    for (var ri = 0; ri < 4; ri++) {
      var rg = new THREE.Mesh(new THREE.TorusGeometry(22 + ri * 8, 1.6, 8, 48), new THREE.MeshBasicMaterial({color: new THREE.Color().setHSL(0.85 - ri * 0.06, 1, 0.6 - ri * 0.08), transparent: true, opacity: 0.8 - ri * 0.15}));
      rg.rotation.x = Math.PI / 2; rg.position.y = 2 + ri; hg.add(rg); holeRings.push(rg);
    }
    scene.add(hg); T.hole = hg;
  }
  var ufo = null;
  if (w.mover) {
    ufo = new THREE.Group();
    var disc = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshStandardMaterial({color: 0xaec0d4, metalness: 0.95, roughness: 0.2})); disc.scale.set(24, 6, 24); disc.position.y = 14; ufo.add(disc);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 10, 0, TAU, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({color: 0x39ffb0, emissive: 0x13a070, emissiveIntensity: 0.8, transparent: true, opacity: 0.8, roughness: 0.05})); dome.position.y = 17; ufo.add(dome);
    var lights = []; for (i = 0; i < 6; i++) { var l = new THREE.Mesh(new THREE.SphereGeometry(1.8, 8, 6), glow(0xff3df2, 1.8)); l.position.set(Math.cos(i / 6 * TAU) * 20, 14, Math.sin(i / 6 * TAU) * 20); ufo.add(l); lights.push(l); }
    ufo.userData.lights = lights; scene.add(ufo);
  }

  /* ----- Einsätze (Lichter am Boden) ----- */
  var laneLights = [], L = def.lanes;
  L.xs.forEach(function (x, i) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 1.5, 24), glow(0x3a2e70, 0.2)); m.position.set(X(x), 1, Z(L.y1 + 24)); scene.add(m);
    var rm = new THREE.Mesh(new THREE.TorusGeometry(10, 1.4, 8, 24), chrome); rm.rotation.x = Math.PI / 2; rm.position.copy(m.position); scene.add(rm);
    laneLights.push(m);
  });
  var bonusLights = [];
  for (i = 2; i <= 6; i++) { var bl = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 1.5, 20), glow(0x3a2e70, 0.2)); bl.position.set(X(200 + (i - 2) * 40), 1, Z(800)); scene.add(bl); bonusLights.push(bl); }
  // Missionspfeil
  var arrow = new THREE.Mesh(new THREE.ConeGeometry(11, 26, 4), glow(0xff3df2, 1.8)); arrow.rotation.x = Math.PI; scene.add(arrow);

  /* ----- Kugeln ----- */
  var ballGeo = new THREE.SphereGeometry(R, 32, 20), ballMat = new THREE.MeshStandardMaterial({color: 0xffffff, metalness: 1, roughness: 0.04, envMapIntensity: 1.6});
  var shadowTex = (function () { var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 4, 32, 32, 30); gr.addColorStop(0, "rgba(0,0,0,.8)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  var shadowMat = new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false});
  var ballPool = [];
  function getBall(i) {
    if (!ballPool[i]) {
      var m = new THREE.Mesh(ballGeo, ballMat), sh = new THREE.Mesh(new THREE.PlaneGeometry(R * 4.4, R * 4.4), shadowMat); sh.rotation.x = -Math.PI / 2;
      scene.add(m); scene.add(sh); ballPool[i] = {m: m, sh: sh};
    }
    return ballPool[i];
  }
  // Schatten unter festen Teilen
  bumpers.forEach(function (b) { var s = new THREE.Mesh(new THREE.PlaneGeometry(b.o.r * 3.2, b.o.r * 3.2), shadowMat); s.rotation.x = -Math.PI / 2; s.position.set(X(b.o.x) + 6, 0.6, Z(b.o.y) + 9); scene.add(s); });

  /* ----- Kamera ----- */
  var camState = {tilt: 54, shake: 0};
  T.resize = function (cw, ch, topPx) {
    // Zeichenfläche unter dem Punktedisplay
    var vh = Math.max(50, ch - topPx);
    renderer.setSize(cw, ch, false);
    renderer.setScissorTest(true); renderer.setScissor(0, 0, cw * renderer.getPixelRatio(), vh * renderer.getPixelRatio()); renderer.setViewport(0, 0, cw, vh);
    camera.aspect = cw / vh; T.vh = vh; T.cw = cw; T.ch = ch; T.top = topPx; fitCamera();
  };
  function fitCamera() {
    // Kamera schräg über der Spielfeldmitte; Abstand so wählen, dass das ganze Feld sichtbar ist
    var tilt = camState.tilt * Math.PI / 180, target = new THREE.Vector3(0, 50, -40), d = 900, i;
    var corners = [[-285, 0, -300], [285, 0, -300], [-285, 0, 555], [285, 0, 555], [-280, 420, -580], [280, 420, -580], [-285, 40, 555], [285, 40, 555]].map(function (c) { return new THREE.Vector3(c[0], c[1], c[2]); });
    for (i = 0; i < 40; i++) {
      camera.position.set(0, target.y + Math.sin(tilt) * d, target.z + Math.cos(tilt) * d); camera.lookAt(target); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      var fit = true; corners.forEach(function (c) { var p = c.clone().project(camera); if (Math.abs(p.x) > 0.985 || p.y < -0.985 || p.y > 0.985) fit = false; });
      if (fit) break; d *= 1.04;
    }
    T.base = camera.position.clone(); T.target = target;
  }
  T.project = function (x, y, z) { // Welt (2D) → CSS-Pixel im Fenster
    var v = new THREE.Vector3(X(x), z || 0, Z(y)).project(camera);
    return {x: (v.x * 0.5 + 0.5) * T.cw, y: T.top + (1 - (v.y * 0.5 + 0.5)) * T.vh};
  };

  /* ----- Pro Bild ----- */
  var tmpv = new THREE.Vector3();
  T.render = function (dt, t, g, extra) {
    extra = extra || {};
    // Kamerawackeln bei Stößen
    var sh = extra.shake || 0;
    camera.position.set(T.base.x + (sh ? (Math.random() - 0.5) * sh * 0.8 : 0), T.base.y + (sh ? (Math.random() - 0.5) * sh * 0.8 : 0), T.base.z);
    camera.lookAt(T.target);
    var fl2 = extra.flash || 0; fieldMat.emissiveIntensity = 1 + fl2 * 1.5; T.neon[0].emissiveIntensity = T.neon[1].emissiveIntensity = 1.6 + fl2 * 4 + Math.sin(t * 4) * 0.4;
    pylons.forEach(function (p, i) { p.rotation.y = t * 0.8; p.scale.y = 1 + 0.12 * Math.sin(t * 3 + i); });
    var seq = Math.floor(t * 3) % 4;
    chev.forEach(function (m, i) { m.material.emissiveIntensity = (seq === 2 - i) ? 3 : 0.35; });
    rings.forEach(function (r, i) { r.material.emissiveIntensity = 1 + 0.8 * Math.sin(t * 3 + i * 2) + fl2 * 3; });
    var bx = 0, bz = 0; if (g.balls.length) { bx = X(g.balls[0].x); bz = Z(g.balls[0].y); }
    guards.forEach(function (o) {
      var dx = bx - o.g.position.x, dz = bz - o.g.position.z; o.head.rotation.y = Math.atan2(dx, dz) * (o.flip ? 1 : 1) * 0.6; o.g.position.y = 84 + Math.sin(t * 2 + o.ph) * 1.2;
      o.arms[0].rotation.z = -0.35 - 0.25 * Math.max(0, Math.sin(t * 2.4 + o.ph)) - fl2; o.arms[1].rotation.z = 0.35 + 0.25 * Math.max(0, Math.sin(t * 2.4 + o.ph + 1.5)) + fl2;
      o.core.material.emissiveIntensity = 1.6 + fl2 * 4 + Math.sin(t * 5 + o.ph);
    });
    // Flipper
    flips.forEach(function (o) { o.grp.rotation.y = -o.f.ang; });
    // Bumper federn und leuchten
    bumpers.forEach(function (b) {
      var fl = b.o.flash > 0 ? b.o.flash / 0.25 : 0; b.mat.emissiveIntensity = 0.5 + fl * 3; var s = 1 + fl * 0.18; b.cap.scale.y = (b.o.i === 0 ? 34 : 22) * (1 - fl * 0.18); b.grp.scale.set(s, 1, s);
    });
    slingMeshes.forEach(function (m) { m.material.emissiveIntensity = 0.2 + (m.userData.seg.flash > 0 ? 3 : 0); });
    // Ziele
    targets.forEach(function (o) {
      var s = o.s, up = s.tag === "drop" ? s.on : true, lit = s.tag === "standup" ? g.standups[s.i] : s.on;
      var tgt = up ? o.h : 3; o.m.scale.y += (tgt - o.m.scale.y) * Math.min(1, dt * 18 + (dt ? 0 : 1)); o.m.position.y = o.m.scale.y / 2;
      o.mat.emissiveIntensity = s.flash > 0 ? 3.5 : lit ? 1.4 : 0.7;
    });
    if (spinner) { spinner.rotation.x = w.spinner.ang; }
    holeRings.forEach(function (r, i) { r.rotation.z = t * (1.4 - i * 0.25); r.scale.set(1, 1, 1 + 0.15 * Math.sin(t * 3 + i)); });
    if (ufo && w.mover) {
      ufo.position.set(X(w.mover.x), 0, Z(w.mover.y)); ufo.rotation.y = t * 1.5;
      ufo.userData.lights.forEach(function (l, i) { l.material.emissiveIntensity = (Math.floor(t * 8) + i) % 2 ? 2.4 : 0.4; });
      ufo.scale.setScalar(w.mover.flash > 0 ? 1.25 : 1);
    }
    // Lichter
    var blink = Math.floor(t * 5) % 2 === 0;
    laneLights.forEach(function (m, i) {
      var on = g.lanesLit[i] || (i === g.skillLane && g.waiting() && blink); m.material.emissive.set(on ? 0xfff1a8 : 0x3a2e70); m.material.color.set(on ? 0xfff1a8 : 0x3a2e70); m.material.emissiveIntensity = on ? 2.2 : 0.2;
    });
    bonusLights.forEach(function (m, i) { var on = g.bonusX >= i + 2; m.material.emissive.set(on ? 0x39ffb0 : 0x3a2e70); m.material.color.set(on ? 0x39ffb0 : 0x3a2e70); m.material.emissiveIntensity = on ? 2 : 0.2; });
    // Pfeil zur aktuellen Mission
    var mt = extra.missionTarget; arrow.visible = !!mt && blink; if (mt) arrow.position.set(X(mt.x), 40 + Math.sin(t * 6) * 4, Z(mt.y));
    // Kugeln
    var n = 0, lx = 0, lz = 0, any = false;
    g.balls.forEach(function (b) {
      var o = getBall(n++); o.m.visible = o.sh.visible = true;
      var y = b.ramp ? 34 : R + 1; o.m.position.set(X(b.x), y, Z(b.y)); o.m.rotation.x += (b.vy || 0) * dt / R; o.m.rotation.z -= (b.vx || 0) * dt / R;
      o.sh.position.set(X(b.x) + (b.ramp ? 10 : 4), 0.7, Z(b.y) + (b.ramp ? 14 : 6)); lx = X(b.x); lz = Z(b.y); any = true;
    });
    for (var k = n; k < ballPool.length; k++) { ballPool[k].m.visible = ballPool[k].sh.visible = false; }
    ballLight.intensity = any ? 3.5e3 : 0; ballLight.position.set(lx, 70, lz);
    renderer.render(scene, camera);
  };
  T.dispose = function () { renderer.dispose(); };
  return T;
}
