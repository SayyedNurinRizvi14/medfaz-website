window.GlassHero = function(canvas, shape) {
  const kit = window.THREEKIT;
  if (!kit || !canvas) return null;
  const THREE = kit.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true
    });
  } catch (e) {
    return null;
  }
  const low = /[?&]q=low/.test(location.search);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene;
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
  camera.position.set(0, .2, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new kit.RoomEnvironment, .03).texture;
  scene.add(new THREE.HemisphereLight("#ffffff", "#c9d6f0", .7));
  const key = new THREE.DirectionalLight("#ffffff", 1.5);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#7fe3d6", 1.2);
  rim.position.set(4, -2, -3);
  scene.add(rim);
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#eaf3ff",
    roughness: .06,
    metalness: 0,
    transmission: low ? 0 : 1,
    thickness: 1.2,
    ior: 1.45,
    transparent: low,
    opacity: low ? .75 : 1,
    iridescence: .6,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [ 180, 620 ],
    clearcoat: 1,
    clearcoatRoughness: .05,
    envMapIntensity: 1.6,
    attenuationColor: new THREE.Color("#8fd8ff"),
    attenuationDistance: 2.2
  });
  const solid = new THREE.MeshPhysicalMaterial({
    color: "#f4f7fc",
    roughness: .22,
    clearcoat: 1,
    envMapIntensity: 1.1
  });
  const teal = new THREE.MeshPhysicalMaterial({
    color: "#0fa596",
    roughness: .25,
    metalness: .3,
    clearcoat: 1,
    emissive: new THREE.Color("#0fa596"),
    emissiveIntensity: .25
  });
  const blue = new THREE.MeshPhysicalMaterial({
    color: "#2f74e6",
    roughness: .25,
    metalness: .2,
    clearcoat: 1
  });
  const glow = new THREE.MeshBasicMaterial({
    color: new THREE.Color(.2, 1.25, 1.15)
  });
  const ext = (pts, depth, bevel = .12) => {
    const s = new THREE.Shape;
    pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 6,
      curveSegments: 24
    });
    g.center();
    return g;
  };
  const rbox = (w, h, d, r = .12) => {
    const g = new THREE.BoxGeometry(w - r * 2, h - r * 2, d - r * 2);
    const s = new THREE.Shape;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const e = new THREE.ExtrudeGeometry(s, {
      depth: d - r * 2,
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r * .6,
      bevelSegments: 5,
      curveSegments: 12
    });
    e.center();
    g.dispose();
    return e;
  };
  const ecg = (w, y, z) => {
    const pts = [ [ -1, 0 ], [ -.42, 0 ], [ -.34, .12 ], [ -.26, 0 ], [ -.16, 0 ], [ -.1, -.16 ], [ 0, .62 ], [ .1, -.34 ], [ .18, 0 ], [ .32, 0 ], [ .42, .14 ], [ .52, 0 ], [ 1, 0 ] ];
    const path = new THREE.CurvePath;
    for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(pts[i - 1][0] * w, pts[i - 1][1] * w * .6 + y, z), new THREE.Vector3(pts[i][0] * w, pts[i][1] * w * .6 + y, z)));
    return new THREE.Mesh(new THREE.TubeGeometry(path, 240, .035, 10, false), glow);
  };
  const obj = new THREE.Group;
  scene.add(obj);
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    obj.add(m);
    return m;
  };
  const S = {
    cross: () => {
      add(rbox(.95, 2.9, .8, .2), glass);
      add(rbox(2.9, .95, .8, .2), glass);
      add(new THREE.SphereGeometry(.22, 32, 16), teal, 0, 0, .42);
    },
    shield: () => {
      add(ext([ [ 0, 1.6 ], [ 1.25, 1.15 ], [ 1.15, -.2 ], [ 0, -1.6 ], [ -1.15, -.2 ], [ -1.25, 1.15 ] ], .5, .18), glass);
      obj.add(ecg(.85, .05, .5));
    },
    capsule: () => {
      add(new THREE.CapsuleGeometry(.62, 1.5, 12, 40), glass, -.4, .1, 0, 0, 0, .75);
      add(new THREE.CapsuleGeometry(.46, 1, 12, 40), solid, 1.05, -.6, -.9, .3, 0, -.5);
      for (let i = 0; i < 18; i++) {
        const k = i / 18 * 2 - 1;
        add(new THREE.SphereGeometry(.075, 12, 8), i % 3 ? teal : blue, -.4 - k * .55 * Math.sin(.75) + Math.sin(i * 2.3) * .18, .1 + k * .55 * Math.cos(.75) + Math.cos(i * 1.7) * .12, Math.sin(i) * .22);
      }
    },
    box: () => {
      add(rbox(2.2, 1.5, 1.6, .08), glass);
      add(new THREE.BoxGeometry(.36, 1.56, 1.66), blue, 0, 0, 0);
      add(new THREE.BoxGeometry(2.26, .3, 1.66), teal, 0, .35, 0);
    },
    truck: () => {
      add(rbox(2.4, 1.3, 1.2, .12), glass, -.4, .2, 0);
      add(rbox(1, 1, 1.15, .14), solid, 1.35, .05, 0);
      [ -1.2, 0, 1.4 ].forEach(x => add(new THREE.TorusGeometry(.26, .11, 16, 40), blue, x, -.62, .6));
      obj.add(ecg(.7, .2, .62));
    },
    doc: () => {
      [ .3, .15, 0 ].forEach((z, i) => add(rbox(2, 2.6, .08, .04), i === 2 ? glass : solid, i * .12, -i * .1, -z));
      for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(i === 0 ? 1 : 1.4, .08, .04), i === 0 ? teal : blue, .24 - (i === 0 ? .2 : 0), .85 - i * .36, .1);
    },
    pulse: () => {
      add(new THREE.TorusGeometry(1.45, .32, 32, 120), glass);
      obj.add(ecg(1, 0, 0));
    },
    tag: () => {
      const w = 1.55, h = 2.25, r = .26, cut = .68;
      const sh = new THREE.Shape;
      sh.moveTo(-w / 2 + r, -h / 2);
      sh.lineTo(w / 2 - r, -h / 2);
      sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      sh.lineTo(w / 2, h / 2 - cut);
      sh.lineTo(.12, h / 2 - .02);
      sh.quadraticCurveTo(0, h / 2 + .06, -.12, h / 2 - .02);
      sh.lineTo(-w / 2, h / 2 - cut);
      sh.lineTo(-w / 2, -h / 2 + r);
      sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      const hole = new THREE.Path;
      hole.absarc(0, h / 2 - .42, .16, 0, Math.PI * 2, true);
      sh.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(sh, {
        depth: .28,
        bevelEnabled: true,
        bevelThickness: .1,
        bevelSize: .08,
        bevelSegments: 8,
        curveSegments: 40
      });
      g.center();
      const tg = add(g, glass, 0, -.2, 0, 0, 0, -.18);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 16, 48), teal);
      ring.position.set(0, h / 2 - .42, 0);
      tg.add(ring);
      const cord = new THREE.CatmullRomCurve3([ new THREE.Vector3(-.05, h / 2 - .3, 0), new THREE.Vector3(-.3, h / 2 + .35, .1), new THREE.Vector3(-.1, h / 2 + .8, -.05), new THREE.Vector3(.25, h / 2 + 1.1, 0) ]);
      tg.add(new THREE.Mesh(new THREE.TubeGeometry(cord, 80, .025, 10, false), teal));
      [ [ -.45, .25, .9 ], [ -.45, -.05, .6 ], [ -.45, -.35, .75 ] ].forEach(([x, y, L]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(L, .09, .04), blue);
        b.position.set(x + L / 2, y - .2, .24);
        tg.add(b);
      });
      const pct = new THREE.Mesh(new THREE.TorusGeometry(.12, .035, 12, 40), teal);
      pct.position.set(.35, -.85, .25);
      tg.add(pct);
    },
    star: () => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? .7 : 1.6, a = i / 10 * Math.PI * 2 + Math.PI / 2;
        pts.push([ Math.cos(a) * r, Math.sin(a) * r ]);
      }
      add(ext(pts, .45, .14), glass);
      add(new THREE.TorusGeometry(1.95, .02, 8, 160), glow);
    },
    search: () => {
      add(new THREE.TorusGeometry(1, .24, 32, 100), glass, -.3, .3, 0);
      add(new THREE.CircleGeometry(.98, 64), new THREE.MeshPhysicalMaterial({
        color: "#dff6ff",
        transmission: low ? 0 : 1,
        roughness: 0,
        thickness: .2,
        transparent: true,
        opacity: .6
      }), -.3, .3, 0);
      add(new THREE.CapsuleGeometry(.2, 1.1, 8, 24), blue, .75, -.75, 0, 0, 0, Math.PI / 4);
    },
    heart: () => {
      const s = new THREE.Shape;
      s.moveTo(0, -1.4);
      s.bezierCurveTo(-.6, -.9, -1.6, -.3, -1.6, .45);
      s.bezierCurveTo(-1.6, 1.2, -.9, 1.55, -.45, 1.5);
      s.bezierCurveTo(-.15, 1.45, 0, 1.25, 0, 1.05);
      s.bezierCurveTo(0, 1.25, .15, 1.45, .45, 1.5);
      s.bezierCurveTo(.9, 1.55, 1.6, 1.2, 1.6, .45);
      s.bezierCurveTo(1.6, -.3, .6, -.9, 0, -1.4);
      const g = new THREE.ExtrudeGeometry(s, {
        depth: .5,
        bevelEnabled: true,
        bevelThickness: .3,
        bevelSize: .25,
        bevelSegments: 10,
        curveSegments: 48
      });
      g.center();
      add(g, glass);
      obj.add(ecg(.8, 0, .62));
    },
    clock: () => {
      add(new THREE.TorusGeometry(1.5, .22, 32, 120), glass);
      add(new THREE.CylinderGeometry(1.3, 1.3, .1, 64), solid, 0, 0, -.1, Math.PI / 2);
      add(new THREE.BoxGeometry(.12, .9, .06), blue, 0, .4, .05);
      add(new THREE.BoxGeometry(.7, .1, .06), blue, .32, 0, .08);
      add(new THREE.SphereGeometry(.12, 24, 12), teal, 0, 0, .1);
    },
    people: () => {
      [ [ -1.1, -.1, .8 ], [ 0, .2, 1 ], [ 1.1, -.1, .8 ] ].forEach(([x, y, s], i) => {
        add(new THREE.SphereGeometry(.42 * s, 40, 20), i === 1 ? glass : solid, x, y + .8 * s, 0);
        add(new THREE.CapsuleGeometry(.55 * s, .6 * s, 10, 30), i === 1 ? glass : solid, x, y - .35 * s, 0);
      });
      add(new THREE.TorusGeometry(1.9, .02, 8, 160), glow, 0, -.9, 0, Math.PI / 2.3);
    }
  };
  (S[shape] || S.cross)();
  const tex = (inner, outer) => {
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
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({
    map: tex("rgba(47,116,230,.32)", "rgba(47,116,230,0)"),
    transparent: true,
    depthWrite: false
  }));
  halo.position.z = -2.5;
  scene.add(halo);
  const halo2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({
    map: tex("rgba(25,201,181,.35)", "rgba(25,201,181,0)"),
    transparent: true,
    depthWrite: false
  }));
  halo2.position.set(1.2, -1, -2);
  scene.add(halo2);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.2), new THREE.MeshBasicMaterial({
    map: tex("rgba(15,35,80,.28)", "rgba(15,35,80,0)"),
    transparent: true,
    depthWrite: false
  }));
  shadow.position.set(0, -2.3, -.5);
  scene.add(shadow);
  const size = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    renderer.setPixelRatio(low ? .7 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = W / H < .9 ? 11 : 9;
    camera.updateProjectionMatrix();
  };
  size();
  window.addEventListener("resize", size);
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
  let visible = true;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
  }).observe(canvas);
  const clock = new THREE.Clock;
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;
    const sc = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const intro = 1 - Math.pow(1 - Math.min(1, t / 1.8), 3);
    obj.rotation.y = -.5 + t * .22 + mouse.x * .8 + sc * 1.2 + (1 - intro) * 1.4;
    obj.rotation.x = .12 + mouse.y * .4 - sc * .3;
    obj.position.y = Math.sin(t * .9) * .12 + sc * .8 - (1 - intro) * 1.5;
    obj.scale.setScalar(.6 + intro * .4);
    shadow.scale.x = 1 - Math.sin(t * .9) * .06;
    renderer.render(scene, camera);
  })();
  return obj;
};