window.ProductRooms = function(section, canvas, rooms, onRoom) {
  const kit = window.THREEKIT;
  if (!kit || !kit.GLTFLoader || !canvas) return null;
  const THREE = kit.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return null;
  }
  const low = /[?&]q=low/.test(location.search);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;
  renderer.localClippingEnabled = true;
  const TOP = .96;
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP);
  const scene = new THREE.Scene;
  scene.fog = new THREE.Fog("#e6ebf6", 16, 46);
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new kit.RoomEnvironment;
  scene.environment = pmrem.fromScene(room, .03).texture;
  if (kit.RGBELoader) {
    const use = d => {
      const t = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type);
      t.colorSpace = THREE.LinearSRGBColorSpace;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
      t.flipY = true;
      t.needsUpdate = true;
      t.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = pmrem.fromEquirectangular(t).texture;
      t.dispose();
    };
    const rl = new kit.RGBELoader;
    try {
      if (window.MED_HDR_B64) {
        const b = atob(window.MED_HDR_B64), u = new Uint8Array(b.length);
        for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
        use(rl.parse(u.buffer));
      } else fetch("assets/images/studio.hdr").then(r => r.arrayBuffer()).then(b => use(rl.parse(b))).catch(() => {});
    } catch (e) {}
  }
  scene.add(new THREE.HemisphereLight("#ffffff", "#cdd8ee", .7));
  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(4, 9, 6);
  scene.add(key);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uT: {
        value: 0
      },
      uP: {
        value: 0
      }
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }",
    fragmentShader: "uniform float uT,uP; varying vec2 vUv; void main(){ vec2 p=vUv; vec3 a=vec3(.93,.95,.99), b=vec3(.84,.88,.97);" + "vec3 col=mix(b,a,smoothstep(.0,.8,p.y)); float g=1.-smoothstep(0.,.6,distance(p*vec2(1.6,1.),vec2(.8+sin(uP*6.28)*.25,.62)));" + "col=mix(col,vec3(1.),g*.6); float t=1.-smoothstep(0.,.55,distance(p*vec2(1.6,1.),vec2(1.35-uP*.6,.2)));" + "col=mix(col,vec3(.8,.94,.93),t*.35); gl_FragColor=vec4(col,1.); }"
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 200), new THREE.MeshPhysicalMaterial({
    color: "#e9eef8",
    roughness: .32,
    metalness: 0,
    clearcoat: .6,
    clearcoatRoughness: .35,
    envMapIntensity: .7
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -.02, -60);
  scene.add(floor);
  const radial = (inner, outer, size = 128) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  };
  const shadowTex = radial("rgba(15,35,80,.42)", "rgba(15,35,80,0)");
  const glowTex = radial("rgba(255,255,255,.95)", "rgba(255,255,255,0)");
  const glassTop = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: .04,
    transmission: 1,
    thickness: .6,
    ior: 1.46,
    iridescence: .5,
    iridescenceThicknessRange: [ 200, 700 ],
    clearcoat: 1,
    envMapIntensity: 1.3
  });
  const plinthMat = new THREE.MeshPhysicalMaterial({
    color: "#f2f5fb",
    roughness: .28,
    clearcoat: .7,
    clearcoatRoughness: .2,
    envMapIntensity: .9
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(.1, 1.15, 1.05)
  });
  const cycMat = new THREE.MeshPhysicalMaterial({
    color: "#f7f9fd",
    roughness: .9,
    envMapIntensity: .5,
    side: THREE.BackSide
  });
  const SPACING = 15;
  const built = rooms.map((r, i) => {
    const g = new THREE.Group;
    const side = i % 2 ? 1 : -1;
    g.position.set(side * 1.1, 0, -i * SPACING);
    const cyc = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 9, 72, 1, true, Math.PI * .62, Math.PI * .76), cycMat);
    cyc.position.set(0, 4.4, .4);
    g.add(cyc);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, .8, 96), plinthMat);
    plinth.position.y = .4;
    g.add(plinth);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .16, 96), glassTop);
    top.position.y = .88;
    g.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.41, .01, 8, 160), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = .8;
    g.add(ring);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = .005;
    g.add(sh);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      opacity: .75
    }));
    glow.position.set(0, 2.6, -2.6);
    g.add(glow);
    const holder = new THREE.Group;
    g.add(holder);
    scene.add(g);
    return {
      g: g,
      holder: holder,
      model: null,
      parts: [],
      h: 1,
      side: side
    };
  });
  const loader = new kit.GLTFLoader;
  const box = new THREE.Box3, v = new THREE.Vector3, c0 = new THREE.Vector3;
  const prep = (b, gltf, cfg) => {
    const m = gltf.scene;
    m.updateMatrixWorld(true);
    box.setFromObject(m);
    const size = box.getSize(new THREE.Vector3);
    const sc = (cfg.size || 2.4) / Math.max(size.x, size.y, size.z);
    const wrap = new THREE.Group;
    wrap.add(m);
    m.scale.multiplyScalar(sc);
    m.updateMatrixWorld(true);
    box.setFromObject(m);
    box.getCenter(c0);
    m.position.x -= c0.x;
    m.position.z -= c0.z;
    m.position.y -= box.min.y;
    if (cfg.rot) wrap.rotation.set(...cfg.rot);
    wrap.updateMatrixWorld(true);
    box.setFromObject(wrap);
    b.h = box.max.y - box.min.y;
    const centre = box.getCenter(new THREE.Vector3);
    m.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [ o.material ];
      mats.forEach(mt => {
        mt.clippingPlanes = [ clip ];
        mt.clipShadows = true;
        if (cfg.tint && cfg.tint.test(mt.name || o.name)) {
          mt.color = new THREE.Color("#38cfc0");
          if (mt.map) mt.map = null;
          mt.needsUpdate = true;
        }
        if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 1.2;
      });
      if (cfg.explode) {
        const bb = (new THREE.Box3).setFromObject(o);
        bb.getCenter(v);
        const dir = v.sub(centre);
        dir.y = Math.abs(dir.y) * .6 + cfg.explode * .55;
        dir.x *= 1.15;
        dir.z *= 1.5;
        o.userData.home = o.position.clone();
        const inv = (new THREE.Matrix4).copy(o.parent.matrixWorld).invert();
        const a = new THREE.Vector3(0, 0, 0).applyMatrix4(inv), d2 = dir.clone().multiplyScalar(cfg.explode).applyMatrix4(inv).sub(a);
        o.userData.push = d2;
        o.userData.spin = (Math.random() - .5) * 1.2;
        o.userData.rz = o.rotation.z;
        b.parts.push(o);
      }
    });
    b.model = wrap;
    b.holder.add(wrap);
  };
  const order = rooms.map((_, i) => i);
  (async () => {
    for (const i of order) {
      const cfg = rooms[i], b = built[i];
      const url = window.MF_RESOLVE ? await window.MF_RESOLVE(cfg.file) : cfg.file;
      await new Promise(res => loader.load(url, gltf => {
        try {
          prep(b, gltf, cfg);
        } catch (e) {
          console.warn(e);
        }
        res();
      }, undefined, () => res()));
    }
  })();
  let composer = null;
  if (!low && kit.EffectComposer) {
    composer = new kit.EffectComposer(renderer);
    composer.addPass(new kit.RenderPass(scene, camera));
    composer.addPass(new kit.UnrealBloomPass(new THREE.Vector2(256, 256), .22, .45, .96));
    composer.addPass(new kit.OutputPass);
  }
  let W = 1, H = 1, mobile = false;
  const size = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = W < 900;
    const pr = low ? .6 : Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    if (composer) {
      composer.setPixelRatio(pr);
      composer.setSize(W, H);
    }
    camera.aspect = W / H;
    camera.fov = mobile ? 50 : 32;
    if (mobile) camera.setViewOffset(W, H, 0, H * .25, W, H); else camera.setViewOffset(W, H, -W * .16, 0, W, H);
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
  const cl = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const smooth = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const N = rooms.length;
  const clock = new THREE.Clock;
  let sm = 0, cur = -1, visible = true;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
  }).observe(canvas);
  const tmp = new THREE.Vector3;
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const t = clock.getElapsedTime();
    const r = section.getBoundingClientRect();
    const p = cl(-r.top / Math.max(1, r.height - window.innerHeight));
    sm += (p - sm) * .09;
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;
    const f = sm * N - 1e-6;
    const i = Math.max(0, Math.min(N - 1, Math.floor(f)));
    const local = f - i;
    if (i !== cur) {
      cur = i;
      onRoom && onRoom(i);
    }
    const travel = i < N - 1 ? ease(smooth(.78, 1, local)) : 0;
    const A = built[i].g.position, B = built[Math.min(N - 1, i + 1)].g.position;
    const dist = 8.2;
    const cx = A.x + (B.x - A.x) * travel, cz = A.z + (B.z - A.z) * travel;
    const arrive = i === 0 ? ease(smooth(0, .18, local)) : 1;
    camera.position.set(cx * .92 + mouse.x * .6, 2.55 + (1 - arrive) * 3.2 - mouse.y * .3 + Math.sin(travel * Math.PI) * .5, cz + dist + (1 - arrive) * 6);
    tmp.set(cx, 2.15 - (1 - arrive) * .6, cz);
    camera.lookAt(tmp);
    sky.material.uniforms.uT.value = t;
    sky.material.uniforms.uP.value = sm;
    built.forEach((b, j) => {
      const near = Math.abs(j - f) < 1.6;
      b.g.visible = near;
      if (!near) return;
      if (!b.model) return;
      const lj = j === i ? local : j < i ? 1 : 0;
      const lr = j === i ? local : j === i + 1 ? local - 1 : j < i ? 2 : -1;
      const rise = j === 0 ? ease(smooth(.05, .32, lr)) : ease(smooth(-.14, .12, lr));
      const open = j === i ? smooth(.32, .5, lj) * (1 - smooth(.62, .8, lj)) : 0;
      const e = ease(open);
      b.parts.forEach(m => {
        m.position.copy(m.userData.home).addScaledVector(m.userData.push, e);
        m.rotation.z = m.userData.rz + m.userData.spin * e;
      });
      b.holder.position.y = TOP + .04 - (1 - rise) * (b.h + .15) + Math.sin(t * .9 + j) * .04 * rise;
      b.holder.rotation.y = (rooms[j].turn || 0) + Math.sin(t * .3 + j) * .2 + (j === i ? lj * 1.1 : 0) + mouse.x * .35;
    });
    if (composer) composer.render(); else renderer.render(scene, camera);
  })();
  return {
    get index() {
      return cur;
    }
  };
};