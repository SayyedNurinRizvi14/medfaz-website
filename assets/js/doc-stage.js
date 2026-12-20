window.DocStage = function(wrap, section, onStep) {
  const kit = window.THREEKIT, T = kit && kit.THREE;
  if (!T || !wrap) return null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R;
  try {
    R = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return null;
  }
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.toneMapping = T.ACESFilmicToneMapping;
  R.outputColorSpace = T.SRGBColorSpace;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  wrap.appendChild(R.domElement);
  const scene = new T.Scene, cam = new T.PerspectiveCamera(30, 1, .1, 100);
  scene.environment = new T.PMREMGenerator(R).fromScene(new kit.RoomEnvironment, .03).texture;
  scene.environmentIntensity = .6;
  const key = new T.DirectionalLight("#fff7ef", 2.6);
  key.position.set(-3, 6, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 14;
  key.shadow.camera.left = key.shadow.camera.bottom = -5;
  key.shadow.camera.right = key.shadow.camera.top = 5;
  scene.add(key);
  scene.add(new T.HemisphereLight("#ffffff", "#c9b6ff", .6));
  const desk = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({
    opacity: .16
  }));
  desk.position.z = -.02;
  desk.receiveShadow = true;
  scene.add(desk);
  const W = 2.1, H = W * 1.414;
  const mkCanvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647, (seed - 1) / 2147483646);
  const page = (n, title, secs) => {
    const c = mkCanvas(1024, 1448), x = c.getContext("2d");
    x.fillStyle = "#fbfaf6";
    x.fillRect(0, 0, 1024, 1448);
    for (let i = 0; i < 3e3; i++) {
      x.fillStyle = `rgba(120,110,90,${rnd() * .03})`;
      x.fillRect(rnd() * 1024, rnd() * 1448, 2, 2);
    }
    x.fillStyle = "#0b1220";
    x.font = "700 34px Helvetica, Arial";
    x.fillText("MedFaz", 90, 120);
    x.fillStyle = "#2f74e6";
    x.fillRect(90, 140, 60, 4);
    x.fillStyle = "#8a87a3";
    x.font = "500 22px Helvetica, Arial";
    x.fillText("Terms of supply · Page " + n + " of 3", 600, 120);
    x.fillStyle = "#0b1220";
    x.font = "700 58px Helvetica, Arial";
    x.fillText(title, 90, 240);
    let y = 320;
    secs.forEach(([h, lines]) => {
      x.fillStyle = "#0b1220";
      x.font = "700 28px Helvetica, Arial";
      x.fillText(h, 90, y);
      y += 44;
      x.font = "400 22px Helvetica, Arial";
      x.fillStyle = "#55526e";
      for (let l = 0; l < lines; l++) {
        const w = 780 - (l === lines - 1 ? rnd() * 380 : rnd() * 50);
        for (let k = 0; k < w; k += 40 + rnd() * 50) {
          x.fillRect(90 + k, y - 14, Math.min(30 + rnd() * 40, w - k), 9);
        }
        y += 34;
      }
      y += 26;
    });
    return c;
  };
  const SIGN = [ [ 0, .55 ], [ .06, .3 ], [ .1, .7 ], [ .15, .35 ], [ .2, .62 ], [ .24, .4 ], [ .3, .5 ], [ .36, .3 ], [ .42, .66 ], [ .47, .42 ], [ .55, .5 ], [ .62, .36 ], [ .7, .56 ], [ .78, .44 ], [ .86, .5 ], [ 1, .46 ] ];
  const last = page(3, "Agreement", [ [ "9. Changes to these terms", 4 ], [ "10. Contact", 3 ] ]), lx = last.getContext("2d"), base = mkCanvas(1024, 1448);
  base.getContext("2d").drawImage(last, 0, 0);
  const bx = base.getContext("2d");
  bx.strokeStyle = "#c9c4d6";
  bx.lineWidth = 2;
  bx.beginPath();
  bx.moveTo(90, 1180);
  bx.lineTo(560, 1180);
  bx.stroke();
  bx.fillStyle = "#8a87a3";
  bx.font = "500 20px Helvetica, Arial";
  bx.fillText("Signature", 90, 1212);
  bx.fillText("Date: " + (new Date).toLocaleDateString("en-GB"), 620, 1212);
  const lastTex = new T.CanvasTexture(last);
  lastTex.colorSpace = T.SRGBColorSpace;
  lastTex.anisotropy = 8;
  let drawnSig = -1, drawnStamp = -1;
  const paint = (sig, stamp) => {
    if (Math.abs(sig - drawnSig) < .01 && Math.abs(stamp - drawnStamp) < .01) return;
    drawnSig = sig;
    drawnStamp = stamp;
    lx.drawImage(base, 0, 0);
    if (sig > 0) {
      lx.strokeStyle = "#1b2a8a";
      lx.lineWidth = 5;
      lx.lineCap = "round";
      lx.lineJoin = "round";
      lx.beginPath();
      const N = 120, upto = Math.floor(N * sig);
      for (let i = 0; i <= upto; i++) {
        const t = i / N, k = Math.min(SIGN.length - 2, Math.floor(t * (SIGN.length - 1))), f = t * (SIGN.length - 1) - k, a = SIGN[k], b = SIGN[k + 1], X = 110 + (a[0] + (b[0] - a[0]) * f) * 420, Y = 1080 + (a[1] + (b[1] - a[1]) * f) * 110 + Math.sin(t * 40) * 6;
        i ? lx.lineTo(X, Y) : lx.moveTo(X, Y);
      }
      lx.stroke();
    }
    if (stamp > 0) {
      lx.save();
      lx.translate(800, 1060);
      lx.rotate(-.18);
      const s = 1 + (1 - stamp) * .6;
      lx.scale(s, s);
      lx.globalAlpha = Math.min(1, stamp * 1.4) * .85;
      lx.strokeStyle = "#0fa596";
      lx.lineWidth = 8;
      lx.beginPath();
      lx.arc(0, 0, 110, 0, 6.283);
      lx.stroke();
      lx.lineWidth = 3;
      lx.beginPath();
      lx.arc(0, 0, 92, 0, 6.283);
      lx.stroke();
      lx.fillStyle = "#0fa596";
      lx.font = "800 46px Helvetica, Arial";
      lx.textAlign = "center";
      lx.fillText("AGREED", 0, 16);
      lx.font = "600 18px Helvetica, Arial";
      lx.fillText("MEDFAZ · 2026", 0, 52);
      lx.restore();
    }
    lastTex.needsUpdate = true;
  };
  paint(0, 0);
  const pages = [ page(1, "Terms of supply", [ [ "1. About these terms", 4 ], [ "2. Placing an order", 5 ], [ "3. Quotations and prices", 4 ] ]), page(2, "Delivery and returns", [ [ "4. Delivery", 5 ], [ "5. Checks on arrival", 3 ], [ "6. Returns", 4 ], [ "7. Product use", 3 ] ]) ].map(c => {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }).concat([ lastTex ]);
  const sheets = pages.map((tex, i) => {
    const g = new T.PlaneGeometry(W, H, 16, 16), pos = g.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const X = pos.getX(v), Y = pos.getY(v);
      pos.setZ(v, Math.sin((X / W + .5) * Math.PI) * .03 + (Y / H + .5) * .02 * (i - 1));
    }
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({
      map: tex,
      roughness: .85,
      side: T.DoubleSide
    }));
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  });
  let w = 1, h = 1, wide = true, mx = 0, my = 0, cx = 0, cy = 0, vis = true, p = 0, last2 = 0, step = -1;
  const size = () => {
    w = wrap.clientWidth;
    h = wrap.clientHeight;
    wide = w / h > .9;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth - .5;
    my = e.clientY / innerHeight - .5;
  });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
  }).observe(wrap);
  const ss = (a, b, x) => {
    const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    const dt = Math.min(.1, (now - last2) / 1e3 || .016), e = r => 1 - Math.exp(-dt * r);
    last2 = now;
    const t = now * .001;
    const r = section.getBoundingClientRect(), tp = reduce ? 1 : Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
    p += (tp - p) * e(5);
    cx += (mx - cx) * e(3);
    cy += (my - cy) * e(3);
    const fan = ss(0, .35, p), focus = ss(.35, .55, p), sig = ss(.45, .78, p), stamp = ss(.8, .92, p);
    paint(sig, stamp);
    sheets.forEach((m, i) => {
      const k = i - 1;
      m.position.set(k * 1.35 * fan * (1 - focus * .9) + (i === 2 ? 0 : k * focus * .6), -k * .12 * fan, i * .012 + (i === 2 ? focus * .4 : 0));
      m.rotation.set(0, 0, -k * .16 * fan * (1 - focus) + (i === 2 ? -.03 : k * .05) + (reduce ? 0 : Math.sin(t * .6 + i) * .006));
      m.scale.setScalar(i === 2 ? 1 + focus * .14 : 1 - focus * .05);
    });
    const st = p < .3 ? 0 : p < .78 ? 1 : 2;
    if (st !== step) {
      step = st;
      onStep && onStep(st);
    }
    const zoom = focus * .6 + sig * .3;
    cam.position.set(cx * .5 + (wide ? 0 : 0), -1.2 + zoom * -.4 - cy * .3, (wide ? 7.4 : 8.6) - zoom * .5);
    cam.lookAt(0, .1 - zoom * .25, 0);
    scene.rotation.set(-.32 + cy * .05, 0, wide ? -.08 + cx * .06 : 0);
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {};
};