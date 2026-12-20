window.QualityViewer = function(wrap, onPick) {
  const kit = window.THREEKIT, T = kit && kit.THREE;
  if (!T || !wrap) return null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({
    antialias: true,
    alpha: true
  });
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1;
  R.outputColorSpace = T.SRGBColorSpace;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  wrap.insertBefore(R.domElement, wrap.firstChild);
  const scene = new T.Scene;
  const pm = new T.PMREMGenerator(R);
  scene.environment = pm.fromScene(new kit.RoomEnvironment, .04).texture;
  scene.environmentIntensity = .6;
  const cam = new T.PerspectiveCamera(28, 1, .1, 100);
  cam.position.set(0, 1.45, 5.9);
  cam.lookAt(0, .5, 0);
  let seed = 3;
  const rnd = () => (seed = seed * 16807 % 2147483647, (seed - 1) / 2147483646);
  const tex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = "#f6f4fb";
    x.fillRect(0, 0, w, h);
    draw(x, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const front = tex(1024, 672, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#5b3fd6");
    g.addColorStop(1, "#8f5cf0");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h * .2);
    x.fillStyle = "#fff";
    x.font = "700 64px Helvetica, Arial";
    x.fillText("MedFaz", 50, h * .14);
    x.fillStyle = "#16142e";
    x.font = "700 62px Helvetica, Arial";
    x.fillText("Digital BP Monitor", 50, h * .35);
    x.font = "500 32px Helvetica, Arial";
    x.fillStyle = "#55526e";
    x.fillText("Upper arm · Automatic · 1 unit", 50, h * .44);
    x.fillStyle = "#16142e";
    x.font = "600 32px Helvetica, Arial";
    x.fillText("BATCH  MF-B2611", 50, h * .62);
    x.fillText("EXP    2028-10", 50, h * .7);
    x.fillText("MFG    2026-10", 50, h * .78);
    for (let i = 0; i < 52; i++) {
      x.fillStyle = "#111";
      x.fillRect(w * .58 + i * 7, h * .58, rnd() < .5 ? 3 : 5, h * .2);
    }
    x.strokeStyle = "#16142e";
    x.lineWidth = 3;
    x.strokeRect(w * .72, h * .4, 120, 76);
    x.font = "800 46px Helvetica, Arial";
    x.fillText("CE", w * .735, h * .49);
    x.fillStyle = "#1aa37a";
    x.beginPath();
    x.arc(w * .88, h * .3, 58, 0, 6.3);
    x.fill();
    x.fillStyle = "#fff";
    x.font = "800 22px Helvetica, Arial";
    x.fillText("QC", w * .862, h * .29);
    x.fillText("PASSED", w * .832, h * .335);
  });
  const side = tex(512, 448, (x, w, h) => {
    x.fillStyle = "#5b3fd6";
    x.fillRect(0, 0, w, 20);
    x.fillStyle = "#16142e";
    x.font = "700 30px Helvetica, Arial";
    x.fillText("Storage", 30, 80);
    x.font = "500 22px Helvetica, Arial";
    x.fillStyle = "#55526e";
    [ "Keep dry · 10–40 °C", "Do not drop", "Keep away from sunlight" ].forEach((l, i) => x.fillText(l, 30, 130 + i * 38));
    x.strokeStyle = "#16142e";
    x.lineWidth = 3;
    for (let i = 0; i < 3; i++) x.strokeRect(30 + i * 90, 280, 70, 70);
  });
  const back = tex(1024, 672, (x, w, h) => {
    x.fillStyle = "#16142e";
    x.font = "700 44px Helvetica, Arial";
    x.fillText("In the box", 50, 90);
    x.font = "500 30px Helvetica, Arial";
    x.fillStyle = "#55526e";
    [ "Monitor and cuff", "Instructions for use", "Warranty card", "Certificate of conformity" ].forEach((l, i) => x.fillText("·  " + l, 50, 160 + i * 52));
    x.fillStyle = "#5b3fd6";
    x.fillRect(50, h * .72, w - 100, 4);
    x.fillStyle = "#16142e";
    x.font = "600 26px Helvetica, Arial";
    x.fillText("Manufactured for MedFaz · Lot MF-B2611", 50, h * .82);
  });
  const top = tex(1024, 736, (x, w, h) => {
    x.fillStyle = "#5b3fd6";
    x.fillRect(w * .44, 0, w * .12, h);
    x.fillStyle = "#1aa37a";
    x.fillRect(w * .36, h * .38, w * .28, h * .24);
    x.fillStyle = "#fff";
    x.font = "800 44px Helvetica, Arial";
    x.fillText("SEALED", w * .4, h * .5);
    x.font = "600 26px Helvetica, Arial";
    x.fillText("Do not use if broken", w * .385, h * .57);
  });
  const pmat = t => new T.MeshPhysicalMaterial({
    map: t,
    color: "#ecebf2",
    roughness: .4,
    clearcoat: .4,
    clearcoatRoughness: .3
  });
  const BW = 1.6, BH = 1.05, BD = 1.15;
  const g = new T.Group;
  scene.add(g);
  const box = new T.Mesh(new T.BoxGeometry(BW, BH, BD), [ pmat(side), pmat(side), pmat(top), pmat(side), pmat(front), pmat(back) ]);
  box.position.y = BH / 2;
  box.castShadow = true;
  g.add(box);
  const sh = new T.Mesh(new T.PlaneGeometry(10, 10), new T.ShadowMaterial({
    opacity: .22
  }));
  sh.rotation.x = -Math.PI / 2;
  sh.receiveShadow = true;
  scene.add(sh);
  const ringM = new T.MeshBasicMaterial({
    color: "#4fd1a5",
    transparent: true,
    opacity: .6
  });
  const ring = new T.Mesh(new T.TorusGeometry(1.35, .012, 8, 140), ringM);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = .01;
  scene.add(ring);
  const key = new T.DirectionalLight("#fff4ea", 2.4);
  key.position.set(-3, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  scene.add(key);
  scene.add(new T.HemisphereLight("#d9d0ff", "#2a2350", .9));
  const rimL = new T.DirectionalLight("#9a7bff", 1.6);
  rimL.position.set(4, 3, -4);
  scene.add(rimL);
  const SPOTS = [ {
    k: "packaging",
    p: new T.Vector3(BW / 2, BH * .55, BD * .2),
    yaw: -.9,
    pitch: 0
  }, {
    k: "expiry",
    p: new T.Vector3(-BW * .28, BH * .32, BD / 2),
    yaw: .12,
    pitch: 0
  }, {
    k: "seal",
    p: new T.Vector3(0, BH, 0),
    yaw: .2,
    pitch: .55
  }, {
    k: "documents",
    p: new T.Vector3(BW * .1, BH * .55, -BD / 2),
    yaw: Math.PI - .2,
    pitch: 0
  } ];
  const dots = Array.from(wrap.querySelectorAll("[data-spot]"));
  let yaw = -.45, pitch = .12, tYaw = yaw, tPitch = pitch, drag = false, lx = 0, ly = 0, auto = true, vis = false;
  const pick = k => {
    const s = SPOTS.find(x => x.k === k);
    if (!s) return;
    auto = false;
    tYaw = s.yaw;
    tPitch = s.pitch;
    dots.forEach(d => d.classList.toggle("on", d.dataset.spot === k));
    onPick && onPick(k);
  };
  dots.forEach(d => d.addEventListener("click", e => {
    e.stopPropagation();
    pick(d.dataset.spot);
  }));
  const cv = R.domElement;
  cv.addEventListener("pointerdown", e => {
    drag = true;
    auto = false;
    lx = e.clientX;
    ly = e.clientY;
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", e => {
    if (!drag) return;
    tYaw += (e.clientX - lx) * .008;
    tPitch = Math.max(-.2, Math.min(.8, tPitch + (e.clientY - ly) * .004));
    lx = e.clientX;
    ly = e.clientY;
  });
  cv.addEventListener("pointerup", () => {
    drag = false;
  });
  const size = () => {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  size();
  window.addEventListener("resize", size);
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
  }).observe(wrap);
  const v = new T.Vector3;
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    if (auto && !reduce) tYaw += .003;
    yaw += (tYaw - yaw) * .08;
    pitch += (tPitch - pitch) * .08;
    g.rotation.y = -yaw;
    g.rotation.x = pitch * .5;
    g.position.y = Math.sin(now * .0012) * .03;
    ringM.opacity = .45 + Math.sin(now * .003) * .15;
    R.render(scene, cam);
    const w = wrap.clientWidth, h = wrap.clientHeight;
    SPOTS.forEach(s => {
      const d = dots.find(x => x.dataset.spot === s.k);
      if (!d) return;
      v.copy(s.p).add(new T.Vector3(0, -BH / 2, 0));
      box.localToWorld(v);
      v.project(cam);
      const n = s.p.clone().add(new T.Vector3(0, -BH / 2, 0)).normalize().applyQuaternion(g.quaternion);
      const facing = n.z > -.15 || s.k === "seal";
      d.style.transform = `translate(${(v.x * .5 + .5) * w}px, ${(-v.y * .5 + .5) * h}px)`;
      d.classList.toggle("hidden", !facing);
    });
  };
  requestAnimationFrame(loop);
  return {
    pick: pick
  };
};