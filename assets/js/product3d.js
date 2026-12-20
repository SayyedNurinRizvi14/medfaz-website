window.ProductDetail3D = function(section, canvas, cfg, onStage) {
  const kit = window.THREEKIT;
  if (!kit || !kit.GLTFLoader || !canvas || !cfg) return null;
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
  renderer.localClippingEnabled = true;
  const TOP = .96;
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP);
  const scene = new THREE.Scene;
  scene.fog = new THREE.Fog("#e6ebf6", 14, 40);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new kit.RoomEnvironment, .03).texture;
  scene.add(new THREE.HemisphereLight("#ffffff", "#cdd8ee", .7));
  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(4, 9, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#9fe9df", .8);
  rim.position.set(-5, 3, -4);
  scene.add(rim);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uP: {
        value: 0
      }
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }",
    fragmentShader: "uniform float uP; varying vec2 vUv; void main(){ vec2 p=vUv; vec3 a=vec3(.94,.96,.99), b=vec3(.84,.88,.97);" + "vec3 col=mix(b,a,smoothstep(.0,.8,p.y)); float g=1.-smoothstep(0.,.6,distance(p*vec2(1.6,1.),vec2(1.05,.6)));" + "col=mix(col,vec3(1.),g*.65); float t=1.-smoothstep(0.,.5,distance(p*vec2(1.6,1.),vec2(1.2-uP*.5,.2)));" + "col=mix(col,vec3(.8,.94,.93),t*.35); gl_FragColor=vec4(col,1.); }"
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshPhysicalMaterial({
    color: "#e9eef8",
    roughness: .32,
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
  const cyc = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 10, 72, 1, true, Math.PI * .6, Math.PI * .8), new THREE.MeshPhysicalMaterial({
    color: "#f7f9fd",
    roughness: .9,
    envMapIntensity: .5,
    side: THREE.BackSide
  }));
  cyc.position.set(0, 4.9, .4);
  scene.add(cyc);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, .8, 96), new THREE.MeshPhysicalMaterial({
    color: "#f2f5fb",
    roughness: .28,
    clearcoat: .7,
    clearcoatRoughness: .2,
    envMapIntensity: .9
  }));
  plinth.position.y = .4;
  scene.add(plinth);
  const glassTop = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .16, 96), new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: .04,
    transmission: low ? 0 : 1,
    transparent: low,
    opacity: low ? .5 : 1,
    thickness: .6,
    ior: 1.46,
    iridescence: .5,
    iridescenceThicknessRange: [ 200, 700 ],
    clearcoat: 1,
    envMapIntensity: 1.3
  }));
  glassTop.position.y = .88;
  scene.add(glassTop);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(.1, 1.15, 1.05)
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.51, .01, 8, 160), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = .8;
  scene.add(ring);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({
    map: radial("rgba(15,35,80,.42)", "rgba(15,35,80,0)"),
    transparent: true,
    depthWrite: false
  }));
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = .005;
  scene.add(sh);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({
    map: radial("rgba(255,255,255,.95)", "rgba(255,255,255,0)"),
    transparent: true,
    depthWrite: false,
    opacity: .8
  }));
  glow.position.set(0, 2.7, -2.8);
  scene.add(glow);
  const scanMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(.2, 1.3, 1.15),
    transparent: true,
    opacity: 0
  });
  const scan = new THREE.Mesh(new THREE.TorusGeometry(1.2, .012, 8, 180), scanMat);
  scan.rotation.x = Math.PI / 2;
  scene.add(scan);
  const scanHalo = new THREE.Mesh(new THREE.RingGeometry(.2, 1.2, 96), new THREE.MeshBasicMaterial({
    color: new THREE.Color(.1, .9, .8),
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  scanHalo.rotation.x = -Math.PI / 2;
  scene.add(scanHalo);
  const clock = new THREE.Clock;
  const holder = new THREE.Group;
  scene.add(holder);
  const turner = new THREE.Group;
  holder.add(turner);
  let model = null, parts = [], h = 1, loadedAt = 1e9;
  const loader = new kit.GLTFLoader, box = new THREE.Box3, v = new THREE.Vector3, c0 = new THREE.Vector3;
  const prep = gltf => {
    const m = gltf.scene;
    m.updateMatrixWorld(true);
    box.setFromObject(m);
    const size = box.getSize(new THREE.Vector3);
    const wrap = new THREE.Group;
    wrap.add(m);
    m.scale.multiplyScalar((cfg.size || 2.4) / Math.max(size.x, size.y, size.z));
    m.updateMatrixWorld(true);
    box.setFromObject(m);
    box.getCenter(c0);
    m.position.x -= c0.x;
    m.position.z -= c0.z;
    m.position.y -= box.min.y;
    if (cfg.rot) wrap.rotation.set(...cfg.rot);
    wrap.updateMatrixWorld(true);
    box.setFromObject(wrap);
    wrap.position.y -= box.min.y;
    wrap.updateMatrixWorld(true);
    box.setFromObject(wrap);
    h = box.max.y - box.min.y;
    const centre = box.getCenter(new THREE.Vector3);
    m.traverse(o => {
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [ o.material ]).forEach(mt => {
        mt.clippingPlanes = [ clip ];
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
        dir.x *= 1.3;
        dir.z *= 1.5;
        o.userData.home = o.position.clone();
        const inv = (new THREE.Matrix4).copy(o.parent.matrixWorld).invert();
        const a = (new THREE.Vector3).applyMatrix4(inv);
        o.userData.push = dir.multiplyScalar(cfg.explode).applyMatrix4(inv).sub(a);
        o.userData.spin = (Math.random() - .5) * 1.1;
        o.userData.rz = o.rotation.z;
        parts.push(o);
      }
    });
    if (parts.length < 2) parts = [];
    model = wrap;
    turner.add(wrap);
    loadedAt = clock.getElapsedTime();
    cur = -1;
    canvas.dispatchEvent(new Event("mfready"));
  };
  (async () => {
    const url = window.MF_RESOLVE ? await window.MF_RESOLVE(cfg.file) : cfg.file;
    loader.load(url, g => {
      try {
        prep(g);
      } catch (e) {
        console.warn(e);
      }
    }, undefined, () => {});
  })();
  const exploded = () => parts.length > 1;
  let W = 1, H = 1, mobile = false;
  const size = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = W < 900;
    renderer.setPixelRatio(low ? .6 : Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = mobile ? 44 : 30;
    if (mobile) camera.setViewOffset(W, H, 0, H * .2, W, H); else camera.setViewOffset(W, H, -W * .2, 0, W, H);
    camera.updateProjectionMatrix();
  };
  size();
  window.addEventListener("resize", size);
  let drag = 0, vel = 0, down = false, lastX = 0;
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", e => {
    down = true;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("grab");
  });
  canvas.addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    vel = dx * .01;
    drag += vel;
  });
  const up = () => {
    down = false;
    canvas.classList.remove("grab");
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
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
  const sm = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  let p = 0, cur = -1, visible = true;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
  }).observe(canvas);
  const look = new THREE.Vector3;
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      clock.getDelta();
      return;
    }
    const t = clock.getElapsedTime();
    const r = section.getBoundingClientRect();
    p += (cl(-r.top / Math.max(1, r.height - window.innerHeight)) - p) * .09;
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;
    if (!down) {
      vel *= .94;
      drag += vel;
    }
    const st = Math.min(3, Math.floor(p * 4 * .9999));
    if (st !== cur) {
      cur = st;
      onStage && onStage(st, model ? exploded() : null);
    }
    const rise = ease(cl((t - loadedAt - .2) / 1.6));
    const spin = ease(sm(.22, .5, p));
    const open = sm(.52, .66, p) * (1 - sm(.78, .9, p));
    const settle = sm(.8, 1, p);
    holder.position.y = TOP + .04 - (1 - rise) * (h + .15) + Math.sin(t * .9) * .035 * rise;
    turner.rotation.y = (cfg.turn || 0) + spin * Math.PI * 2 + drag + Math.sin(t * .3) * .15 + mouse.x * .3 + settle * .35;
    const e = ease(open);
    parts.forEach(m => {
      m.position.copy(m.userData.home).addScaledVector(m.userData.push, e);
      m.rotation.z = m.userData.rz + m.userData.spin * e;
    });
    if (!exploded() && model) {
      const sy = TOP + .05 + h * cl(open > 0 ? sm(.52, .76, p) : 0);
      scan.position.y = sy;
      scanHalo.position.y = sy;
      scanMat.opacity = open;
      scanHalo.material.opacity = open * .22;
      const rr = 1 + Math.sin(t * 6) * .02;
      scan.scale.set(rr, rr, rr);
    }
    const k1 = ease(sm(.15, .4, p)), k2 = ease(sm(.45, .62, p)), k3 = ease(sm(.78, .98, p));
    const base = mobile ? 9.8 : 7;
    const dist = lerp(lerp(lerp(base, base - 1.4, k1), base - .6 + (exploded() ? .8 : -1.2), k2), base + .4, k3);
    const camY = lerp(lerp(lerp(2.9, 2.2, k1), 3.2, k2), 2.7, k3);
    const lookY = TOP + .04 + h * lerp(lerp(lerp(.42, .5, k1), exploded() ? .75 : .6, k2), .45, k3);
    camera.position.set(mouse.x * .6, camY - mouse.y * .3, dist);
    look.set(0, lookY, 0);
    camera.lookAt(look);
    ringMat.color.setRGB(.1, 1 + open * .4, .95 + open * .35);
    sky.material.uniforms.uP.value = p;
    renderer.render(scene, camera);
  })();
  return {
    exploded: exploded
  };
};