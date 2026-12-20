window.DeptRing3D = function(section, canvas, cards, modelCfg, onFront) {
  const kit = window.THREEKIT;
  if (!kit || !canvas) return null;
  const THREE = kit.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return null;
  }
  const low = /[?&]q=low/.test(location.search);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;
  const TOP = .96, clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP);
  const scene = new THREE.Scene;
  scene.fog = new THREE.Fog("#e9eef8", 13, 30);
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new kit.RoomEnvironment, .03).texture;
  scene.add(new THREE.HemisphereLight("#ffffff", "#cdd8ee", .75));
  const key = new THREE.DirectionalLight("#ffffff", 1.3);
  key.position.set(4, 9, 7);
  scene.add(key);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshPhysicalMaterial({
    color: "#e9eef8",
    roughness: .3,
    clearcoat: .6,
    clearcoatRoughness: .35,
    envMapIntensity: .7
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.02;
  scene.add(floor);
  const radial = (inner, outer) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  };
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, .8, 96), new THREE.MeshPhysicalMaterial({
    color: "#f2f5fb",
    roughness: .28,
    clearcoat: .7,
    envMapIntensity: .9
  }));
  plinth.position.y = .4;
  scene.add(plinth);
  const glassTop = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, .16, 96), new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: .04,
    transmission: low ? 0 : 1,
    transparent: low,
    opacity: low ? .5 : 1,
    thickness: .6,
    ior: 1.46,
    iridescence: .5,
    clearcoat: 1,
    envMapIntensity: 1.3
  }));
  glassTop.position.y = .88;
  scene.add(glassTop);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(.1, 1.15, 1.05)
  });
  const tr = new THREE.Mesh(new THREE.TorusGeometry(1.46, .01, 8, 160), ringMat);
  tr.rotation.x = Math.PI / 2;
  tr.position.y = .8;
  scene.add(tr);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({
    map: radial("rgba(15,35,80,.4)", "rgba(15,35,80,0)"),
    transparent: true,
    depthWrite: false
  }));
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = .005;
  scene.add(sh);
  const orbit = new THREE.Mesh(new THREE.RingGeometry(3.88, 3.92, 200), new THREE.MeshBasicMaterial({
    color: new THREE.Color(.18, .55, .95),
    transparent: true,
    opacity: .35,
    side: THREE.DoubleSide
  }));
  orbit.rotation.x = -Math.PI / 2;
  orbit.position.y = .01;
  scene.add(orbit);
  const R = 3.9, CW = 1.45, CH = 1.92;
  const ring = new THREE.Group;
  ring.position.y = .25;
  scene.add(ring);
  const N = cards.length;
  const meshes = [];
  const roundRect = (x, l, t, w, h, r) => {
    x.beginPath();
    x.moveTo(l + r, t);
    x.arcTo(l + w, t, l + w, t + h, r);
    x.arcTo(l + w, t + h, l, t + h, r);
    x.arcTo(l, t + h, l, t, r);
    x.arcTo(l, t, l + w, t, r);
    x.closePath();
  };
  const drawCard = (c, img) => {
    const cv = document.createElement("canvas");
    cv.width = 608;
    cv.height = 800;
    const x = cv.getContext("2d");
    roundRect(x, 4, 4, 600, 792, 48);
    x.save();
    x.clip();
    const g = x.createLinearGradient(0, 0, 0, 800);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#eef3fb");
    x.fillStyle = g;
    x.fillRect(0, 0, 608, 800);
    if (img) {
      const s = Math.max(560 / img.width, 520 / img.height), w = img.width * s, h = img.height * s;
      x.save();
      roundRect(x, 24, 24, 560, 520, 32);
      x.clip();
      x.fillStyle = "#eef2f6";
      x.fillRect(24, 24, 560, 520);
      x.drawImage(img, 24 + (560 - w) / 2, 24 + (520 - h) / 2, w, h);
      x.restore();
    } else {
      const gg = x.createLinearGradient(24, 24, 584, 544);
      gg.addColorStop(0, "#0b4f9e");
      gg.addColorStop(.6, "#2f74e6");
      gg.addColorStop(1, "#0fa596");
      x.save();
      roundRect(x, 24, 24, 560, 520, 32);
      x.clip();
      x.fillStyle = gg;
      x.fillRect(24, 24, 560, 520);
      x.strokeStyle = "rgba(255,255,255,.75)";
      x.lineWidth = 7;
      x.lineJoin = "round";
      x.beginPath();
      x.moveTo(60, 300);
      x.lineTo(210, 300);
      x.lineTo(240, 250);
      x.lineTo(270, 300);
      x.lineTo(300, 300);
      x.lineTo(320, 340);
      x.lineTo(350, 150);
      x.lineTo(385, 400);
      x.lineTo(410, 290);
      x.lineTo(550, 290);
      x.stroke();
      x.restore();
    }
    x.fillStyle = "#8a93a1";
    x.font = '500 22px "IBM Plex Mono", monospace';
    x.fillText((c.kicker || "").toUpperCase(), 40, 600);
    x.fillStyle = "#0b1220";
    x.font = '600 40px "Hanken Grotesk", Arial, sans-serif';
    const words = c.title.split(" ");
    let line = "", y = 652;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (x.measureText(t).width > 520) {
        x.fillText(line, 40, y);
        y += 46;
        line = w;
      } else line = t;
    }
    x.fillText(line, 40, y);
    if (c.href) {
      x.fillStyle = "#0b4f9e";
      x.font = '600 24px "Hanken Grotesk", Arial, sans-serif';
      x.fillText("View product  ↗", 40, 768);
    }
    x.restore();
    x.strokeStyle = "rgba(11,18,32,.08)";
    x.lineWidth = 2;
    roundRect(x, 4, 4, 600, 792, 48);
    x.stroke();
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  cards.forEach((c, i) => {
    const geo = new THREE.PlaneGeometry(CW, CH, 24, 1);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k);
      const a = x / R;
      pos.setX(k, Math.sin(a) * R);
      pos.setZ(k, Math.cos(a) * R - R);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({
      map: drawCard(c, null),
      transparent: true,
      roughness: .25,
      clearcoat: 1,
      clearcoatRoughness: .1,
      envMapIntensity: .6,
      side: THREE.FrontSide
    });
    const m = new THREE.Mesh(geo, mat);
    const a = i / N * Math.PI * 2;
    const g = new THREE.Group;
    g.rotation.y = a;
    ring.add(g);
    m.position.set(0, CH / 2 + .15, R);
    g.add(m);
    m.userData = {
      card: c,
      i: i
    };
    meshes.push(m);
    if (c.img) {
      const im = new Image;
      im.onload = () => {
        mat.map.dispose();
        mat.map = drawCard(c, im);
        mat.needsUpdate = true;
      };
      im.src = c.img;
    }
  });
  const holder = new THREE.Group;
  scene.add(holder);
  let model = null, mh = 1, loadedAt = 1e9;
  const clock = new THREE.Clock;
  if (modelCfg && kit.GLTFLoader) (async () => {
    const url = window.MF_RESOLVE ? await window.MF_RESOLVE(modelCfg.file) : modelCfg.file;
    (new kit.GLTFLoader).load(url, gltf => {
      const m = gltf.scene, bb = (new THREE.Box3).setFromObject(m), s = bb.getSize(new THREE.Vector3);
      m.scale.multiplyScalar((modelCfg.size || 2) / Math.max(s.x, s.y, s.z));
      m.updateMatrixWorld(true);
      bb.setFromObject(m);
      const c = bb.getCenter(new THREE.Vector3);
      m.position.x -= c.x;
      m.position.z -= c.z;
      m.position.y -= bb.min.y;
      const w = new THREE.Group;
      w.add(m);
      if (modelCfg.rot) w.rotation.set(...modelCfg.rot);
      w.updateMatrixWorld(true);
      bb.setFromObject(w);
      w.position.y -= bb.min.y;
      mh = bb.max.y - bb.min.y;
      m.traverse(o => {
        if (o.isMesh) (Array.isArray(o.material) ? o.material : [ o.material ]).forEach(mt => {
          mt.clippingPlanes = [ clip ];
          if (modelCfg.tint && modelCfg.tint.test(mt.name || o.name)) {
            mt.color = new THREE.Color("#38cfc0");
            mt.map = null;
            mt.needsUpdate = true;
          }
          if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 1.2;
        });
      });
      model = w;
      holder.add(w);
      loadedAt = clock.getElapsedTime();
    }, undefined, () => {});
  })();
  let W = 1, H = 1, mobile = false;
  const size = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = W < 900;
    renderer.setPixelRatio(low ? .6 : Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = mobile ? 52 : 32;
    if (mobile) camera.setViewOffset(W, H, 0, H * .12, W, H); else camera.setViewOffset(W, H, -W * .21, 0, W, H);
    camera.updateProjectionMatrix();
  };
  size();
  window.addEventListener("resize", size);
  const ray = new THREE.Raycaster, ndc = new THREE.Vector2;
  let hover = null;
  const pick = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit ? hit.object : null;
  };
  canvas.addEventListener("pointermove", e => {
    const m = pick(e);
    hover = m && m.userData.card.href ? m : null;
    canvas.style.cursor = hover ? "pointer" : "";
  });
  canvas.addEventListener("click", e => {
    const m = pick(e);
    if (m && m.userData.card.href) {
      const l = document.createElement("a");
      l.href = m.userData.card.href;
      document.body.appendChild(l);
      l.click();
      l.remove();
    }
  });
  const mouse = {
    x: 0,
    y: 0,
    tx: 0,
    ty: 0
  };
  window.addEventListener("pointermove", e => {
    mouse.tx = e.clientX / window.innerWidth - .5;
    mouse.ty = e.clientY / window.innerHeight - .5;
  }, {
    passive: true
  });
  const cl = x => Math.min(1, Math.max(0, x));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let p = 0, visible = true, front = -1;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
  }).observe(canvas);
  const look = new THREE.Vector3, wp = new THREE.Vector3;
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const t = clock.getElapsedTime();
    const r = section.getBoundingClientRect();
    p += (cl(-r.top / Math.max(1, r.height - window.innerHeight)) - p) * .08;
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;
    const intro = ease(cl(t / 2.2));
    const turn = -p * Math.PI * 2 * (N - 1) / N - t * .025 + (1 - intro) * 1.2;
    ring.rotation.y = turn;
    let best = -1, bz = -1e9;
    meshes.forEach((m, i) => {
      m.getWorldPosition(wp);
      if (wp.z > bz) {
        bz = wp.z;
        best = i;
      }
      const target = (m === hover ? .25 : 0) + (i === front ? .1 : 0);
      m.position.y += (CH / 2 + .15 + target - m.position.y) * .12;
      m.material.opacity = .12 + .88 * cl((wp.z + R * .2) / (R * 1.1));
    });
    if (best !== front) {
      front = best;
      onFront && onFront(meshes[best].userData.card, best);
    }
    const rise = ease(cl((t - loadedAt - .2) / 1.6));
    holder.position.y = TOP + .04 - (1 - rise) * (mh + .15) + Math.sin(t * .9) * .03 * rise;
    holder.rotation.y = t * .25 + p * 3 + mouse.x * .4;
    const dist = mobile ? 12.5 : 11.2;
    camera.position.set(Math.sin(mouse.x * .3) * 1.2, (mobile ? 6.4 : 5.6) + (1 - intro) * 3 - mouse.y * .4 - p * .8, dist + (1 - intro) * 4);
    look.set(0, 1.25 + p * .2, 0);
    camera.lookAt(look);
    renderer.render(scene, camera);
  })();
  return {};
};