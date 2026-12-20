window.GlassStage = function(wrap, opts) {
  const kit = window.THREEKIT, T = kit && kit.THREE;
  if (!T || !wrap) return null;
  opts = opts || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R;
  try {
    R = new T.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return null;
  }
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1;
  R.outputColorSpace = T.SRGBColorSpace;
  wrap.appendChild(R.domElement);
  const scene = new T.Scene, cam = new T.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, 0, 9);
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
  soft(12, 1.5, 0, 9, 3, new T.Color(7, 7, 7.5));
  soft(1.5, 14, -9, 1, 3, new T.Color(6, 3.5, 7));
  soft(1.5, 14, 9, 1, -2, new T.Color(2.5, 5, 7));
  scene.environment = pm.fromScene(room, .02).texture;
  const useHdr = tex => {
    tex.mapping = T.EquirectangularReflectionMapping;
    scene.environment = pm.fromEquirectangular(tex).texture;
    tex.dispose();
  };
  if (kit.RGBELoader) {
    const rl = new kit.RGBELoader;
    try {
      if (window.MED_HDR_B64) {
        const bin = atob(window.MED_HDR_B64), buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        useHdr(rl.parse(buf.buffer));
      } else fetch("assets/images/studio.hdr").then(r => r.arrayBuffer()).then(b => useHdr(rl.parse(b))).catch(() => {});
    } catch (e) {}
  }
  const LOOKS = [ [ "#f1edff", "#b3a2ff", "#9fc6ff" ], [ "#ece8ff", "#8d79ff", "#ffb6dc" ], [ "#fbeef6", "#ff9cc4", "#c9b6ff" ], [ "#eef5ff", "#8fb5ff", "#8fe0d2" ] ].map(l => l.map(c => new T.Color(c)));
  const BU = {
    uA: {
      value: LOOKS[0][0].clone()
    },
    uB: {
      value: LOOKS[0][1].clone()
    },
    uC: {
      value: LOOKS[0][2].clone()
    },
    uX: {
      value: opts.x == null ? .3 : opts.x
    },
    uY: {
      value: .5
    },
    uT: {
      value: 0
    },
    uFlip: {
      value: opts.flip ? 1 : 0
    }
  };
  const bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthWrite: false,
    uniforms: BU,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.999,1.); }",
    fragmentShader: "uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uX; uniform float uY; uniform float uT; uniform float uFlip; varying vec2 vUv;" + "void main(){ vec2 p=vUv; vec2 s=vec2(1.7,1.); vec2 c=vec2(uX+sin(uT*.15)*.015,uY);" + "float d=distance(p*s,c*s); vec3 col=mix(uB,uA,smoothstep(0.,.78,d));" + "float d2=distance(p*s,vec2(uX+.2+cos(uT*.12)*.03,uY+.36)*s); col=mix(uC,col,smoothstep(0.,.5,d2));" + "float d3=distance(p*s,vec2(uX-.16,uY-.4)*s); col=mix(mix(uC,uB,.5),col,smoothstep(0.,.42,d3));" + "float side=mix(smoothstep(.62,0.,p.x),smoothstep(.38,1.,p.x),uFlip); col=mix(col,uA,side*.72); col*=1.-smoothstep(.6,1.3,distance(p,vec2(.5)))*.16;" + "gl_FragColor=vec4(col,1.); }"
  }));
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg);
  const glass = new T.MeshPhysicalMaterial({
    color: "#fff4fa",
    metalness: 0,
    roughness: .06,
    transmission: 1,
    thickness: 2.2,
    ior: 1.45,
    attenuationColor: new T.Color("#ffc2e4"),
    attenuationDistance: 7,
    emissive: new T.Color("#7a5cff"),
    emissiveIntensity: .05,
    iridescence: 1,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [ 180, 820 ],
    clearcoat: 1,
    clearcoatRoughness: .04,
    specularIntensity: 1,
    envMapIntensity: 1.5
  });
  const pearl = new T.MeshPhysicalMaterial({
    color: "#efe9ff",
    metalness: .1,
    roughness: .16,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessRange: [ 200, 700 ],
    clearcoat: 1,
    clearcoatRoughness: .08,
    sheen: 1,
    sheenColor: new T.Color("#ffb6dc"),
    envMapIntensity: 1.5
  });
  scene.add(new T.HemisphereLight("#ffffff", "#c9b6ff", .7));
  const pk = new T.PointLight("#ff8fc6", 14, 14);
  pk.position.set(2.5, -1.5, 3);
  const bl = new T.PointLight("#6f9bff", 22, 14);
  bl.position.set(-3, 2, 3);
  scene.add(pk, bl);
  const key = new T.DirectionalLight("#ffffff", 1.6);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rig = new T.Group, spin = new T.Group;
  rig.add(spin);
  scene.add(rig);
  const orbs = [];
  const og = new T.SphereGeometry(1, 48, 32);
  for (let i = 0; i < (opts.orbs == null ? 7 : opts.orbs); i++) {
    const m = new T.Mesh(og, i % 3 ? glass : pearl), a = i * 2.4, r = 2.4 + i % 3 * .7;
    m.scale.setScalar(.09 + i * 37 % 10 * .022);
    m.userData = {
      a: a,
      r: r,
      y: i * 53 % 10 / 10 * 3.4 - 1.7,
      sp: .12 + i % 4 * .05
    };
    rig.add(m);
    orbs.push(m);
  }
  const dn = 160, dp = new Float32Array(dn * 3);
  for (let i = 0; i < dn; i++) {
    dp[i * 3] = (Math.random() - .5) * 12;
    dp[i * 3 + 1] = (Math.random() - .5) * 8;
    dp[i * 3 + 2] = (Math.random() - .5) * 6;
  }
  const dg = new T.BufferGeometry;
  dg.setAttribute("position", new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({
    color: "#ffffff",
    size: .035,
    transparent: true,
    opacity: .7,
    depthWrite: false
  }));
  scene.add(dust);
  let loaded = 0;
  const packs = {};
  let active = null, pose = null, ppx = null, ppy = 0, psc = 1;
  const load = (file, size, rot) => Promise.resolve(window.MF_RESOLVE ? window.MF_RESOLVE(file) : file).then(url => kit.GLTFLoader && (new kit.GLTFLoader).load(url, g => {
    const o = g.scene, sz = (new T.Box3).setFromObject(o).getSize(new T.Vector3), sc = (size || 3) / Math.max(sz.x, sz.y, sz.z);
    o.scale.multiplyScalar(sc);
    o.updateMatrixWorld(true);
    o.position.sub((new T.Box3).setFromObject(o).getCenter(new T.Vector3));
    let n = 0;
    o.traverse(m => {
      if (m.isMesh) {
        m.material = opts.mix && n++ % 2 ? pearl : glass;
      }
    });
    const h = new T.Group;
    h.add(o);
    if (rot) h.rotation.set(rot[0], rot[1], rot[2]);
    h.userData.k = 0;
    h.scale.setScalar(.001);
    spin.add(h);
    packs[file] = h;
    if (!active) active = file;
    if (!loaded) loaded = performance.now();
  }, undefined, () => {}));
  if (opts.model) load(opts.model, opts.size, opts.rot);
  let W = 1, H = 1, wide = true;
  const size = () => {
    W = wrap.clientWidth;
    H = wrap.clientHeight;
    wide = W / H > 1.1;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size);
  let mx = 0, my = 0, cx = 0, cy = 0, vis = true, look = 0, kick = 0, tilt = 0, tiltT = 0, lastT = 0;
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
    const t = now * .001, sc = Math.min(1.5, scrollY / innerHeight), dt = Math.min(.25, (now - lastT) / 1e3 || .016), e = r => 1 - Math.exp(-dt * r);
    lastT = now;
    cx += (mx - cx) * e(3);
    cy += (my - cy) * e(3);
    kick *= Math.exp(-dt * 3);
    tilt += (tiltT - tilt) * e(4);
    BU.uT.value = t;
    const L = LOOKS[look];
    BU.uA.value.lerp(L[0], e(2));
    BU.uB.value.lerp(L[1], e(2));
    BU.uC.value.lerp(L[2], e(2));
    let px = wide ? opts.px == null ? -2.1 : opts.px : 0, py = wide ? opts.wy || 0 : opts.py == null ? 2.1 : opts.py;
    let tsc = 1;
    if (pose) {
      px = wide ? pose.px : pose.mx || 0;
      py = wide ? pose.py || 0 : pose.my == null ? 2.1 : pose.my;
      tsc = pose.s || 1;
    }
    if (ppx === null) {
      ppx = px;
      ppy = py;
    }
    ppx += (px - ppx) * e(3.2);
    ppy += (py - ppy) * e(3.2);
    psc += (tsc - psc) * e(3.2);
    px = ppx;
    py = ppy;
    Object.keys(packs).forEach(f => {
      const h = packs[f];
      h.userData.k += ((f === active ? 1 : 0) - h.userData.k) * e(f === active ? 4 : 9);
      h.scale.setScalar(Math.max(.001, h.userData.k));
      h.visible = h.userData.k > .01;
    });
    const k = loaded ? 1 - Math.pow(1 - Math.min(1, (now - loaded) / 1800), 4) : 0;
    BU.uX.value += ((wide ? px / 7.4 + .5 : .5) - BU.uX.value) * e(5);
    BU.uY.value += ((wide ? .5 : .5 + py / 5.2) - BU.uY.value) * e(5);
    rig.position.set(px, py - (opts.fixed ? 0 : sc * 1.2) + (reduce ? 0 : Math.sin(t * .8) * .08), 0);
    rig.scale.setScalar((wide ? 1 : opts.ms || .5) * psc * (1 + kick * .08));
    spin.scale.setScalar(.4 + k * .6);
    spin.rotation.y = (reduce ? .5 : t * .28) + cx * 1.2 + kick * 5 + (1 - k) * -2.4;
    spin.rotation.x = cy * .5 + tilt * .35 + Math.sin(t * .5) * .06;
    spin.rotation.z = Math.sin(t * .37) * .05;
    orbs.forEach(m => {
      const u = m.userData, a = u.a + t * u.sp;
      m.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * .6 + u.a) * .25, Math.sin(a) * u.r * .8);
    });
    dust.rotation.y = t * .02;
    cam.position.x = cx * .5;
    cam.position.y = -cy * .35;
    cam.lookAt(0, 0, 0);
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {
    look: n => {
      look = n % LOOKS.length;
    },
    kick: () => {
      kick = 1;
    },
    tilt: v => {
      tiltT = v;
    },
    load: load,
    pose: c => {
      pose = c;
      if (c.look != null) look = c.look % LOOKS.length;
      if (c.model && c.model !== active) {
        active = c.model;
        kick = .6;
      }
    }
  };
};