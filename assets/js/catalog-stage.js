window.CatalogStage = function(wrap, section, cats, opts) {
  const kit = window.THREEKIT, T = kit && kit.THREE;
  if (!T || !wrap) return null;
  opts = opts || {};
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
  R.toneMappingExposure = 1.05;
  R.outputColorSpace = T.SRGBColorSpace;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  wrap.appendChild(R.domElement);
  const scene = new T.Scene, cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const pm = new T.PMREMGenerator(R), room = new kit.RoomEnvironment;
  scene.environment = pm.fromScene(room, .03).texture;
  scene.environmentIntensity = .7;
  const key = new T.DirectionalLight("#fff6ee", 2.2);
  key.position.set(-4, 7, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 10;
  key.shadow.camera.left = key.shadow.camera.bottom = -8;
  key.shadow.camera.right = key.shadow.camera.top = 8;
  scene.add(key);
  const rim = new T.DirectionalLight("#b3a2ff", 1.4);
  rim.position.set(5, 3, -5);
  scene.add(rim);
  scene.add(new T.HemisphereLight("#ffffff", "#c9b6ff", .5));
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({
    opacity: .16
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.72;
  floor.receiveShadow = true;
  scene.add(floor);
  const BW = 2, BH = 2.75, BD = .16;
  const canvasTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    draw(x, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const TINT = [ "#2f74e6", "#5b3fd6", "#0fa596", "#e0607a", "#3a6fd8", "#7a5cff" ];
  const pagesT = canvasTex(64, 512, (x, w, h) => {
    x.fillStyle = "#f6f3ec";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 3) {
      x.fillStyle = `rgba(120,110,90,${.05 + Math.random() * .08})`;
      x.fillRect(0, i, w, 1);
    }
  });
  const pagesM = new T.MeshStandardMaterial({
    map: pagesT,
    roughness: .9
  });
  const books = [], loader = new T.TextureLoader;
  const cover = (c, i, img) => canvasTex(1024, 1408, (x, w, h) => {
    x.fillStyle = "#f4f1fb";
    x.fillRect(0, 0, w, h);
    if (img) {
      const s = Math.max(w / img.width, h * .62 / img.height), iw = img.width * s, ih = img.height * s;
      x.drawImage(img, (w - iw) / 2, 0, iw, ih);
    }
    const g = x.createLinearGradient(0, h * .35, 0, h * .66);
    g.addColorStop(0, "rgba(244,241,251,0)");
    g.addColorStop(1, "rgba(244,241,251,1)");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#f4f1fb";
    x.fillRect(0, h * .66, w, h * .34);
    x.fillStyle = TINT[i % TINT.length];
    x.fillRect(0, 0, 18, h);
    x.fillStyle = "#ffffff";
    x.globalAlpha = .9;
    x.beginPath();
    x.roundRect(60, 56, 236, 64, 32);
    x.fill();
    x.globalAlpha = 1;
    x.fillStyle = "#0b1220";
    x.font = "700 30px Helvetica, Arial";
    x.fillText("MedFaz", 92, 98);
    x.fillStyle = TINT[i % TINT.length];
    x.font = "600 26px Helvetica, Arial";
    x.fillText("CATALOG 2026 · VOL " + (i + 1), 72, h * .7);
    x.fillStyle = "#0b1220";
    x.font = "700 92px Helvetica, Arial";
    const words = c.name.split(" ");
    let line = "", y = h * .78;
    words.forEach(wd => {
      const t = line ? line + " " + wd : wd;
      if (x.measureText(t).width > w - 140) {
        x.fillText(line, 70, y);
        line = wd;
        y += 98;
      } else line = t;
    });
    x.fillText(line, 70, y);
    x.fillStyle = "#55526e";
    x.font = "400 30px Helvetica, Arial";
    x.fillText(c.count + "+ products  ·  " + c.note, 72, h - 70);
  });
  const spine = (c, i) => canvasTex(64, 1408, (x, w, h) => {
    x.fillStyle = TINT[i % TINT.length];
    x.fillRect(0, 0, w, h);
    x.save();
    x.translate(w / 2 + 10, h - 60);
    x.rotate(-Math.PI / 2);
    x.fillStyle = "#fff";
    x.font = "700 30px Helvetica, Arial";
    x.fillText(c.name.toUpperCase(), 0, 0);
    x.restore();
  });
  const group = new T.Group;
  scene.add(group);
  cats.forEach((c, i) => {
    const mat = t => new T.MeshPhysicalMaterial({
      map: t,
      roughness: .32,
      clearcoat: .8,
      clearcoatRoughness: .18
    });
    const front = mat(cover(c, i, null)), back = new T.MeshPhysicalMaterial({
      color: TINT[i % TINT.length],
      roughness: .4,
      clearcoat: .6
    });
    const m = new T.Mesh(new T.BoxGeometry(BW, BH, BD), [ pagesM, mat(spine(c, i)), pagesM, pagesM, front, back ]);
    m.castShadow = true;
    m.receiveShadow = true;
    loader.load(IMG_PATH(c.img), tx => {
      front.map = cover(c, i, tx.image);
      front.needsUpdate = true;
    });
    const h = new T.Group;
    h.add(m);
    group.add(h);
    h.userData = {
      i: i,
      hover: 0
    };
    books.push(h);
  });
  function IMG_PATH(f) {
    return (opts.base || "assets/images/") + f;
  }
  let W = 1, H = 1, wide = true, mx = 0, my = 0, cx = 0, cy = 0, vis = true, p = 0, last = 0, hov = -1, t0 = performance.now();
  const ray = new T.Raycaster, ndc = new T.Vector2;
  const size = () => {
    W = wrap.clientWidth;
    H = wrap.clientHeight;
    wide = W / H > 1.05;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size);
  wrap.addEventListener("pointermove", e => {
    const r = wrap.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(books.map(b => b.children[0]));
    hov = hit.length ? books.findIndex(b => b.children[0] === hit[0].object) : -1;
    wrap.style.cursor = hov >= 0 && opts.onPick ? "pointer" : "";
  });
  wrap.addEventListener("pointerleave", () => {
    hov = -1;
  });
  wrap.addEventListener("click", () => {
    if (hov >= 0 && opts.onPick) opts.onPick(cats[hov], hov);
  });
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
    const dt = Math.min(.1, (now - last) / 1e3 || .016), e = r => 1 - Math.exp(-dt * r);
    last = now;
    const t = now * .001;
    const r = section.getBoundingClientRect(), tp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
    p += (tp - p) * e(5);
    cx += (mx - cx) * e(3);
    cy += (my - cy) * e(3);
    const intro = reduce ? 1 : ss(0, 1, (now - t0) / 1800), fan = ss(0, .55, p), n = books.length;
    books.forEach((h, i) => {
      const u = h.userData, k = i - (n - 1) / 2;
      u.hover += ((i === hov ? 1 : 0) - u.hover) * e(8);
      const stackX = 0, stackY = -1.72 + BD / 2 + i * BD * 1.02, fanX = k * (wide ? 2.35 : 1.25), fanZ = -Math.abs(k) * .55, fanR = -k * .14;
      const lx = stackX + (fanX - stackX) * fan, ly = stackY + (0 - stackY) * fan + u.hover * .35 + (reduce ? 0 : Math.sin(t * .8 + i) * .05 * fan);
      h.position.set(lx, ly + (1 - intro) * (3 + i * .6), fanZ * fan + u.hover * .6);
      h.rotation.set(-Math.PI / 2 * (1 - fan) + cy * .15 * fan - u.hover * .12, fanR * fan + cx * .4 * fan + (1 - fan) * (k * .06 + .25), (1 - fan) * (k * .03));
    });
    group.position.x = wide ? (opts.x == null ? 1.6 : opts.x) * (1 - fan * .7) : 0;
    group.position.y = (wide ? 0 : opts.my == null ? .9 : opts.my) + (1 - fan) * (wide ? 1.15 : .7);
    const s = (wide ? 1 : .6) * (1.55 - fan * .55);
    group.scale.setScalar(s);
    cam.position.set(cx * .8, 2.2 - fan * 1.6 - cy * .5, (wide ? 11 : 13.5) - fan * 1.2);
    cam.lookAt(group.position.x * .2, -.3 + fan * .4, 0);
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {};
};