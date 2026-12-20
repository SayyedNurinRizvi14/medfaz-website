window.ModelStage = function(wrap, file, opts) {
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
  const scene = new T.Scene, cam = new T.PerspectiveCamera(28, 1, .1, 100);
  const pm = new T.PMREMGenerator(R), room = new kit.RoomEnvironment;
  const soft = (w, h, x, y, z, c) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
      color: c,
      side: T.DoubleSide
    }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  soft(10, 1.4, 0, 9, 2, new T.Color(8, 8, 8.4));
  soft(1.4, 12, -9, 1, 3, new T.Color(5, 4.4, 7));
  soft(1.4, 12, 9, 1, -2, new T.Color(4, 5, 7));
  scene.environment = pm.fromScene(room, .02).texture;
  scene.environmentIntensity = 1;
  const key = new T.DirectionalLight("#fff6ee", 2.4);
  key.position.set(-3, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 12;
  key.shadow.bias = -4e-4;
  key.shadow.camera.left = key.shadow.camera.bottom = -4;
  key.shadow.camera.right = key.shadow.camera.top = 4;
  scene.add(key);
  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({
    opacity: .18
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const glowC = document.createElement("canvas");
  glowC.width = glowC.height = 256;
  {
    const x = glowC.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(141,121,255,.55)");
    g.addColorStop(.6, "rgba(159,198,255,.2)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  }
  const glow = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(glowC),
    transparent: true,
    depthWrite: false
  }));
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = .002;
  scene.add(glow);
  const ring = new T.Mesh(new T.TorusGeometry(1.75, .008, 8, 200), new T.MeshBasicMaterial({
    color: "#2f74e6",
    transparent: true,
    opacity: .5
  }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = .01;
  scene.add(ring);
  const ring2 = new T.Mesh(new T.TorusGeometry(2.05, .005, 8, 200), new T.MeshBasicMaterial({
    color: "#0fa596",
    transparent: true,
    opacity: .35
  }));
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = .01;
  scene.add(ring2);
  const spin = new T.Group;
  scene.add(spin);
  let loaded = 0, H0 = 1.4, R0 = 1.4;
  const load = (f, size) => {
    while (spin.children.length) spin.remove(spin.children[0]);
    loaded = 0;
    Promise.resolve(window.MF_RESOLVE ? window.MF_RESOLVE(f) : f).then(url => kit.GLTFLoader && (new kit.GLTFLoader).load(url, g => {
      const o = g.scene, sz = (new T.Box3).setFromObject(o).getSize(new T.Vector3), sc = (size || 2.6) / Math.max(sz.x, sz.y, sz.z);
      o.scale.multiplyScalar(sc);
      o.updateMatrixWorld(true);
      const b = (new T.Box3).setFromObject(o), c = b.getCenter(new T.Vector3);
      o.position.x -= c.x;
      o.position.z -= c.z;
      o.position.y -= b.min.y;
      H0 = b.max.y - b.min.y;
      R0 = b.getSize(new T.Vector3).length() / 2;
      o.traverse(m => {
        if (m.isMesh) {
          m.castShadow = true;
          m.receiveShadow = true;
          if (m.material) m.material.envMapIntensity = 1.2;
        }
      });
      spin.add(o);
      loaded = performance.now();
      opts.onLoad && opts.onLoad();
    }, undefined, () => {
      opts.onFail && opts.onFail();
    }));
  };
  load(file, opts.size);
  let W = 1, H = 1, wide = true, drag = false, lx = 0, vel = 0, yaw = 0, mx = 0, my = 0, cx = 0, cy = 0, vis = true, last = 0;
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
  const cv = R.domElement;
  cv.style.touchAction = "pan-y";
  cv.style.cursor = "grab";
  cv.addEventListener("pointerdown", e => {
    drag = true;
    lx = e.clientX;
    cv.style.cursor = "grabbing";
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", e => {
    if (!drag) return;
    const d = (e.clientX - lx) * .01;
    yaw += d;
    vel = d;
    lx = e.clientX;
  });
  const up = () => {
    drag = false;
    cv.style.cursor = "grab";
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth - .5;
    my = e.clientY / innerHeight - .5;
  });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
  }).observe(wrap);
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    const dt = Math.min(.1, (now - last) / 1e3 || .016), e = r => 1 - Math.exp(-dt * r);
    last = now;
    const t = now * .001;
    cx += (mx - cx) * e(3);
    cy += (my - cy) * e(3);
    if (!drag) {
      vel *= Math.exp(-dt * 3);
      yaw += vel + (reduce ? 0 : dt * .35);
    }
    const k = loaded ? 1 - Math.pow(1 - Math.min(1, (now - loaded) / 1600), 4) : 0, sc = Math.min(1, scrollY / innerHeight);
    spin.rotation.y = yaw + (1 - k) * -2;
    spin.position.y = (reduce ? 0 : Math.sin(t * 1.1) * .04) + (1 - k) * 1.2;
    spin.scale.setScalar(.6 + k * .4);
    ring.scale.setScalar(1 + Math.sin(t * 1.4) * .02);
    ring2.rotation.z = t * .2;
    const ox = wide ? opts.x == null ? 0 : opts.x : 0;
    scene.position.x = ox;
    const dist = Math.max(6.4, R0 * 3.3 + 1.5);
    cam.position.set(ox * .2 + cx * .8, H0 * .5 + .45 + R0 * .35 - cy * .6 + sc * .8, (wide ? dist : dist * 1.2) + sc * 1.5);
    cam.lookAt(ox * .6, H0 * .5 + (wide ? .25 : -.6), 0);
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {
    load: load
  };
};