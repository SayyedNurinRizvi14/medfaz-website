window.MedHero = {
  progress: 0,
  ready: false,
  slide: 0
};

(function() {
  const kit = window.THREEKIT;
  const canvas = document.getElementById("heroCanvas");
  if (!kit || !canvas || !kit.GLTFLoader) return;
  const THREE = kit.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    document.documentElement.classList.add("no-webgl");
    return;
  }
  const host = canvas.parentElement;
  const low = /[?&]q=low/.test(location.search);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene;
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new kit.RoomEnvironment;
  const soft = (w, h, x, y, z, c) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
      color: c,
      side: THREE.DoubleSide
    }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  soft(12, 1.5, 0, 9, 3, new THREE.Color(7, 7, 7.5));
  soft(1.5, 14, -9, 1, 3, new THREE.Color(3, 3.6, 6));
  soft(1.5, 14, 9, 1, -2, new THREE.Color(6, 3.2, 5));
  soft(10, 1, 0, -8, 4, new THREE.Color(2, 4, 4));
  const studioEnv = pmrem.fromScene(studio, .02).texture;
  scene.environment = studioEnv;
  const useHdr = d => {
    const tex = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type);
    tex.colorSpace = THREE.LinearSRGBColorSpace;
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.flipY = true;
    tex.needsUpdate = true;
    tex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
  };
  if (kit.RGBELoader) {
    const rl = new kit.RGBELoader;
    try {
      if (window.MED_HDR_B64) {
        const bin = atob(window.MED_HDR_B64), buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        useHdr(rl.parse(buf.buffer));
      } else {
        fetch(canvas.dataset.env || "assets/images/studio.hdr").then(r => r.arrayBuffer()).then(b => useHdr(rl.parse(b))).catch(() => {});
      }
    } catch (e) {}
  }
  const looks = [ {
    a: "#f1edff",
    b: "#b3a2ff",
    c: "#9fc6ff"
  }, {
    a: "#ece8ff",
    b: "#8d79ff",
    c: "#ffb6dc"
  }, {
    a: "#fbeef6",
    b: "#ff9cc4",
    c: "#c9b6ff"
  }, {
    a: "#eef5ff",
    b: "#8fb5ff",
    c: "#8fe0d2"
  } ].map(l => ({
    a: new THREE.Color(l.a),
    b: new THREE.Color(l.b),
    c: new THREE.Color(l.c)
  }));
  const bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uA: {
        value: new THREE.Color
      },
      uB: {
        value: new THREE.Color
      },
      uC: {
        value: new THREE.Color
      },
      uX: {
        value: .68
      },
      uY: {
        value: .5
      },
      uT: {
        value: 0
      }
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.999,1.); }",
    fragmentShader: "uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uX; uniform float uY; uniform float uT; varying vec2 vUv;" + "void main(){ vec2 p=vUv; vec2 s=vec2(1.7,1.); vec2 c=vec2(uX+sin(uT*.15)*.015,uY);" + "float d=distance(p*s,c*s); vec3 col=mix(uB,uA,smoothstep(0.,.78,d));" + "float d2=distance(p*s,vec2(uX+.2+cos(uT*.12)*.03,uY+.36)*s); col=mix(uC,col,smoothstep(0.,.5,d2));" + "float d3=distance(p*s,vec2(uX-.16,uY-.4)*s); col=mix(mix(uC,uB,.5),col,smoothstep(0.,.42,d3));" + "col=mix(col,uA,smoothstep(.62,0.,p.x)*.72); col*=1.-smoothstep(.6,1.3,distance(p,vec2(.5)))*.16;" + "gl_FragColor=vec4(col,1.); }"
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bg.frustumCulled = false;
  bg.renderOrder = -1;
  scene.add(bg);
  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(3, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#b9a8ff", 2.5);
  rim.position.set(-5, 2, -4);
  scene.add(rim);
  const QRS = [ [ -.95, 0 ], [ -.8, .2 ], [ -.65, 0 ], [ -.28, 0 ], [ -.18, -.28 ], [ 0, 1.95 ], [ .15, -.72 ], [ .27, 0 ], [ .62, 0 ], [ .82, .38 ], [ 1.02, 0 ] ];
  const EW = 26, epts = [ new THREE.Vector3(-EW / 2, 0, 0) ];
  for (const c of [ -3.1, 0, 3.05 ]) QRS.forEach(([x, y]) => epts.push(new THREE.Vector3(c + x, y * (c === 0 ? 1 : .8), 0)));
  epts.push(new THREE.Vector3(EW / 2, 0, 0));
  const ecgCurve = new THREE.CurvePath;
  for (let i = 0; i < epts.length - 1; i++) ecgCurve.add(new THREE.LineCurve3(epts[i], epts[i + 1]));
  const ecgU = {
    uHead: {
      value: 0
    },
    uFade: {
      value: 0
    }
  };
  const ecgLine = new THREE.Mesh(new THREE.TubeGeometry(ecgCurve, 3e3, .026, 6, false), new THREE.ShaderMaterial({
    uniforms: ecgU,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform float uHead,uFade; varying vec2 vUv;" + "void main(){ float d=uHead-vUv.x; float trail=d>=0.?exp(-d*7.):0.; float head=exp(-abs(d)*160.);" + "vec3 col=vec3(1.)*(.32+trail*1.3+head*3.);" + "float edge=smoothstep(0.,.06,vUv.x)*smoothstep(1.,.94,vUv.x); gl_FragColor=vec4(col*edge*uFade,1.); }"
  }));
  const ecgSpark = new THREE.Sprite(new THREE.SpriteMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    map: (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d");
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(.25, "rgba(255,255,255,.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })()
  }));
  ecgSpark.scale.setScalar(.6);
  const ecgG = new THREE.Group;
  ecgG.add(ecgLine, ecgSpark);
  ecgG.position.set(0, .1, -.6);
  ecgG.rotation.y = -.18;
  const ECG_SPIKE = ecgCurve.getLengths(4e3).length ? (() => {
    const L = ecgCurve.getLength();
    let acc = 0;
    for (const c of ecgCurve.curves) {
      if (Math.abs(c.v1.x) < 1e-6 && c.v1.y > 1.5) return (acc + c.getLength()) / L;
      acc += c.getLength();
    }
    return .5;
  })() : .5;
  const stage = new THREE.Group;
  scene.add(stage);
  stage.add(ecgG);
  const pivot = new THREE.Group;
  stage.add(pivot);
  const beatG = new THREE.Group;
  pivot.add(beatG);
  const tex = (stops, size = 128) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  };
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 2), new THREE.MeshBasicMaterial({
    map: tex([ [ 0, "rgba(70,40,190,.42)" ], [ 1, "rgba(70,40,190,0)" ] ]),
    transparent: true,
    depthWrite: false
  }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -2.55;
  stage.add(pool);
  const DN = low ? 60 : 220;
  const dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) {
    const a = Math.random() * Math.PI * 2, r = 2.2 + Math.random() * 3.5;
    dp[i * 3] = Math.cos(a) * r;
    dp[i * 3 + 1] = (Math.random() - .5) * 6;
    dp[i * 3 + 2] = Math.sin(a) * r - 1;
  }
  const dg = new THREE.BufferGeometry;
  dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({
    size: .05,
    map: tex([ [ 0, "rgba(255,255,255,1)" ], [ 1, "rgba(255,255,255,0)" ] ], 64),
    color: "#ffffff",
    transparent: true,
    opacity: .85,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  stage.add(dust);
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#fff4fa",
    metalness: 0,
    roughness: .06,
    transmission: 1,
    thickness: 1.1,
    ior: 1.42,
    attenuationColor: new THREE.Color("#ff9cc8"),
    attenuationDistance: 5.5,
    iridescence: 1,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [ 180, 820 ],
    clearcoat: 1,
    clearcoatRoughness: .04,
    specularIntensity: 1,
    envMapIntensity: 1.5,
    side: THREE.FrontSide
  });
  glass.envMap = studioEnv;
  const coreU = {
    uT: {
      value: 0
    },
    uBeat: {
      value: 0
    }
  };
  const core = new THREE.ShaderMaterial({
    uniforms: coreU,
    vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-w.xyz); vP=position; gl_Position=projectionMatrix*w; }",
    fragmentShader: "uniform float uT; uniform float uBeat; varying vec3 vN; varying vec3 vV; varying vec3 vP;" + "void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);" + "float flow=.5+.5*sin(vP.y*5.-uT*1.6+vP.x*3.);" + "vec3 a=vec3(1.,.36,.62), b=vec3(.48,.36,1.), c=vec3(.25,.85,1.);" + "vec3 col=mix(a,b,flow); col=mix(col,c,f*.7);" + "col*= .42+f*1.2+uBeat*.8; gl_FragColor=vec4(col,1.); }"
  });
  const orbitEls = Array.from(document.querySelectorAll("#orbit .chip"));
  let heart = null;
  const onModel = gltf => {
    const root = gltf.scene;
    let src = null;
    root.traverse(o => {
      if (o.isMesh && !src) src = o;
    });
    if (!src) return;
    root.updateMatrixWorld(true);
    const geo = src.geometry.clone().applyMatrix4(src.matrixWorld);
    geo.computeBoundingBox();
    const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3), size = bb.getSize(new THREE.Vector3);
    geo.translate(-c.x, -c.y, -c.z);
    const sc = 3.7 / size.y;
    geo.scale(sc, sc, sc);
    const nm = src.material && src.material.normalMap;
    if (nm) {
      glass.normalMap = nm;
      glass.normalScale = new THREE.Vector2(.4, .4);
      glass.clearcoatNormalMap = nm;
      glass.clearcoatNormalScale = new THREE.Vector2(.2, .2);
    }
    const shell = new THREE.Mesh(geo, glass);
    const inner = new THREE.Mesh(geo, core);
    inner.scale.setScalar(.62);
    beatG.add(inner, shell);
    heart = shell;
    window.MedHero.ready = true;
  };
  const onFail = () => document.documentElement.classList.add("no-model");
  const loader = new kit.GLTFLoader;
  if (window.MED_GLB_B64) {
    const bin = atob(window.MED_GLB_B64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    loader.parse(buf.buffer, "", onModel, onFail);
  } else {
    loader.load(canvas.dataset.model || "assets/images/heart.glb", onModel, undefined, onFail);
  }
  scene.fog = new THREE.FogExp2("#f6eefa", 0);
  const journey = new THREE.Group;
  journey.visible = false;
  scene.add(journey);
  const vpts = [];
  for (let i = 0; i < 10; i++) vpts.push(new THREE.Vector3(Math.sin(i * .9) * 2.6, Math.cos(i * .7) * 1.8 - 1.8, -30 - i * 8));
  const vessel = new THREE.CatmullRomCurve3(vpts);
  const VR = 2.4;
  const tubeU = {
    uT: {
      value: 0
    },
    uBeat: {
      value: 0
    }
  };
  const tube = new THREE.Mesh(new THREE.TubeGeometry(vessel, 420, VR, 72, false), new THREE.ShaderMaterial({
    uniforms: tubeU,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 w=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-w.xyz); gl_Position=projectionMatrix*w; }",
    fragmentShader: "uniform float uT,uBeat; varying vec2 vUv; varying vec3 vN; varying vec3 vV;" + "void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV)));" + "float w=.5+.5*sin(vUv.y*12.566+vUv.x*40.+sin(vUv.x*90.)*.6);" + "vec3 col=mix(vec3(1.,.62,.78),vec3(.78,.68,1.),w);" + "float vein=pow(.5+.5*sin(vUv.x*260.+sin(vUv.y*31.4)*4.),14.);" + "float band=pow(.5+.5*sin(vUv.x*70.-uT*3.2),24.)*(.6+uBeat);" + "col=mix(col,vec3(.86,.28,.5),vein*.45); col+=vec3(1.)*band*.55;" + "float a=.18+f*.55+vein*.25+band*.3; gl_FragColor=vec4(col,clamp(a,0.,.92)); }"
  }));
  journey.add(tube);
  const prof = [];
  const cellR = r => Math.sqrt(Math.max(0, 1 - r * r)) * (.2 + 2 * r * r - 1.12 * r * r * r * r) * .5;
  for (let i = 0; i <= 16; i++) {
    const r = i / 16;
    prof.push(new THREE.Vector2(r, cellR(r)));
  }
  for (let i = 15; i >= 0; i--) {
    const r = i / 16;
    prof.push(new THREE.Vector2(r, -cellR(r)));
  }
  const cellGeo = new THREE.LatheGeometry(prof, 40);
  cellGeo.scale(.34, .34, .34);
  cellGeo.computeVertexNormals();
  const CN = low ? 120 : 280;
  const cells = new THREE.InstancedMesh(cellGeo, new THREE.MeshPhysicalMaterial({
    color: "#e2445f",
    roughness: .38,
    clearcoat: .6,
    clearcoatRoughness: .2,
    sheen: 1,
    sheenColor: new THREE.Color("#ff9fb4"),
    sheenRoughness: .45,
    envMapIntensity: 1.1
  }), CN);
  cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cells.frustumCulled = false;
  const cellD = [];
  for (let i = 0; i < CN; i++) cellD.push({
    u: Math.random(),
    r: .95 + Math.random() * 1.05,
    a: Math.random() * Math.PI * 2,
    sp: .006 + Math.random() * .01,
    rx: Math.random() * 6,
    ry: Math.random() * 6,
    rs: (Math.random() - .5) * 2
  });
  journey.add(cells);
  const cM = new THREE.Matrix4, cQ = new THREE.Quaternion, cE = new THREE.Euler, cP = new THREE.Vector3, cS = new THREE.Vector3(1, 1, 1);
  const cellHub = vessel.getPointAt(1).clone().add(new THREE.Vector3(0, 0, -13));
  const finale = new THREE.Group;
  finale.position.copy(cellHub);
  journey.add(finale);
  const heroCellMat = new THREE.MeshPhysicalMaterial({
    color: "#c81f43",
    roughness: .42,
    clearcoat: .55,
    clearcoatRoughness: .25,
    sheen: 1,
    sheenColor: new THREE.Color("#ff8fa6"),
    sheenRoughness: .4,
    envMapIntensity: 1.1
  });
  const bigCell = new THREE.Mesh(cellGeo, heroCellMat);
  bigCell.scale.setScalar(7.5);
  finale.add(bigCell);
  const flock = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(cellGeo, heroCellMat);
    const a = i / 14 * Math.PI * 2, rr = 4.2 + i % 4 * 1.4;
    m.userData = {
      p: new THREE.Vector3(Math.abs(Math.cos(a)) * rr * .9 - .5, Math.sin(a * 1.3) * 3.2, -2 - i % 5 * 2.2),
      s: 1.6 + i % 3 * .9,
      r: i * 1.7
    };
    m.position.copy(m.userData.p);
    m.scale.setScalar(m.userData.s);
    finale.add(m);
    flock.push(m);
  }
  const flash = document.getElementById("heroFlash");
  const film = document.getElementById("heroVideo");
  let filmReady = false;
  if (film) {
    const ok = () => {
      if (film.readyState >= 2 && film.duration) filmReady = true;
    };
    film.addEventListener("loadeddata", ok);
    film.addEventListener("canplay", ok);
    ok();
    film.load();
  }
  const scrim = document.getElementById("heroScrim");
  const camP = new THREE.Vector3, camT = new THREE.Vector3;
  let composer = null;
  if (!low && kit.EffectComposer) {
    composer = new kit.EffectComposer(renderer);
    composer.addPass(new kit.RenderPass(scene, camera));
    composer.addPass(new kit.UnrealBloomPass(new THREE.Vector2(512, 512), .35, .7, .86));
    composer.addPass(new kit.OutputPass);
  }
  let place = {
    ox: -.2,
    oy: 0,
    s: 1,
    mobile: false
  };
  let W = 1, H = 1;
  const layout = () => {
    W = host.clientWidth;
    H = host.clientHeight;
    const pr = low ? .5 : Math.min(window.devicePixelRatio, W < 700 ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    if (composer) {
      composer.setPixelRatio(pr);
      composer.setSize(W, H);
    }
    camera.aspect = W / H;
    if (W < 900) {
      place = {
        ox: 0,
        oy: -.22,
        s: Math.min(.8, .5 + W / 2400),
        mobile: true
      };
      bgMat.uniforms.uX.value = .5;
      bgMat.uniforms.uY.value = .32;
    } else {
      place = {
        ox: -.2,
        oy: .03,
        s: W / H < 1.5 ? .88 : 1,
        mobile: false
      };
      bgMat.uniforms.uX.value = .7;
      bgMat.uniforms.uY.value = .5;
    }
    camera.setViewOffset(W, H, place.ox * W, place.oy * H, W, H);
    camera.updateProjectionMatrix();
  };
  layout();
  window.addEventListener("resize", layout);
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
  }).observe(host);
  const keys = [ {
    rx: .05,
    ry: -.45,
    rz: .08,
    dist: 14,
    ty: 0
  }, {
    rx: .18,
    ry: .55,
    rz: -.05,
    dist: 15.5,
    ty: -.1
  }, {
    rx: -.05,
    ry: .55 + Math.PI * 1.15,
    rz: .1,
    dist: 13.2,
    ty: .05
  } ];
  const cl = t => Math.min(1, Math.max(0, t));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => {
    const q = cl((x - a) / (b - a));
    return q * q * (3 - 2 * q);
  };
  const gs = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
  const ca = new THREE.Color, cb = new THREE.Color, cc = new THREE.Color;
  const v = new THREE.Vector3;
  const clock = new THREE.Clock;
  let sm = 0, intro = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || window.__freeze) {
      clock.getDelta();
      return;
    }
    const dt = Math.min(.05, clock.getDelta());
    const t = clock.elapsedTime;
    if (heart) intro = Math.min(1, intro + dt * .4);
    sm += (window.MedHero.progress - sm) * .08;
    if (window.__snap) {
      sm = window.MedHero.progress;
      intro = heart ? 1 : 0;
    }
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;
    const f = sm * 3;
    const A = keys[0], B = keys[1];
    window.MedHero.slide = f < .5 ? 0 : f < 1.45 ? 1 : f < 2.55 ? 2 : 3;
    const kk = ease(cl(f));
    const li = Math.min(looks.length - 2, Math.floor(f));
    const ck = cl((f - li - .2) / .6);
    ca.copy(looks[li].a).lerp(looks[li + 1].a, ck);
    cb.copy(looks[li].b).lerp(looks[li + 1].b, ck);
    cc.copy(looks[li].c).lerp(looks[li + 1].c, ck);
    bgMat.uniforms.uA.value.copy(ca);
    bgMat.uniforms.uB.value.copy(cb);
    bgMat.uniforms.uC.value.copy(cc);
    bgMat.uniforms.uT.value = t;
    const ph = t % 1.15 / 1.15;
    const beat = gs(ph, .08, .035) + .6 * gs(ph, .26, .04);
    beatG.scale.setScalar(1 + beat * .035);
    coreU.uT.value = t;
    coreU.uBeat.value = beat;
    tubeU.uT.value = t;
    tubeU.uBeat.value = beat;
    const ie = 1 - Math.pow(1 - intro, 4);
    const dive = ease(cl((f - 1.05) / .5));
    const inside = f >= 1.55;
    const back = 0;
    const ecgHead = ((ph - .08 + (ECG_SPIKE + .06) / 1.12) % 1 + 1) % 1;
    ecgU.uHead.value = ecgHead * 1.12 - .06;
    ecgU.uFade.value = ie * (1 - dive) * (f >= 2.5 ? 0 : 1);
    const ecgHu = cl(ecgU.uHead.value);
    ecgCurve.getPointAt(ecgHu, ecgSpark.position);
    ecgSpark.material.opacity = ecgU.uFade.value * (ecgHu > .03 && ecgHu < .97 ? 1 : 0);
    ecgSpark.scale.setScalar(.5 + beat * .45);
    if (flash) flash.style.opacity = (ss(1.3, 1.55, f) * (1 - ss(1.56, 1.7, f))).toFixed(3);
    if (scrim) scrim.style.opacity = (ss(1.5, 1.7, f) * (filmReady ? 1 : 1 - ss(2.45, 2.75, f) * .5)).toFixed(3);
    const filmOn = filmReady && f >= 1.5;
    if (film) {
      film.style.opacity = filmReady ? ss(1.5, 1.6, f).toFixed(3) : 0;
      if (filmOn) {
        const target = cl((f - 1.55) / 1.28) * (film.duration - .06);
        if (!film.seeking && Math.abs(film.currentTime - target) > .03) film.currentTime = Math.max(0, target);
      }
    }
    stage.visible = !inside;
    journey.visible = (inside || f > 1.4) && !(filmReady && f > 1.62);
    renderer.toneMappingExposure = .5 + .5 * ie;
    if (!inside) {
      pivot.rotation.set(lerp(A.rx, B.rx, kk) + mouse.y * .2, lerp(A.ry, B.ry, kk) + mouse.x * .4 + Math.sin(t * .35) * .12 + (1 - ie) * -2.2 + dive * .6 * (1 - back) + back * (Math.PI * 2 - .2 + (1 - back) * -1.4), lerp(A.rz, B.rz, kk));
      pivot.position.y = lerp(A.ty, B.ty, kk) + Math.sin(t * .8) * .07 + (1 - ie) * -.8;
      stage.scale.setScalar(place.s * (.8 + .2 * ie));
      const dv = f >= 2.5 ? 0 : dive;
      pool.material.opacity = ie * (.85 + beat * .3) * (1 - dv);
      dust.rotation.y = t * .025;
      const dist = f >= 2.5 ? lerp(5, 14.5, back) : lerp(lerp(A.dist, B.dist, kk), 1.4, dv);
      camera.position.set(mouse.x * .6 * (1 - dv), (.5 - mouse.y * .4) * (1 - dv) + dv * .3, dist);
      camera.lookAt(0, dv * .3, 0);
      scene.fog.density = 0;
      bgMat.uniforms.uX.value = place.mobile ? .5 : .7;
    } else {
      const u = cl((f - 1.55) / .95) * .985;
      const out = ease(cl((f - 2.5) / .5));
      vessel.getPointAt(u, camP);
      vessel.getPointAt(Math.min(1, u + .03), camT);
      if (out > 0) {
        camP.lerp(vessel.getPointAt(1).clone().add(new THREE.Vector3(0, .4, -1)), out);
        camT.lerp(cellHub, Math.min(1, out * 1.5));
      }
      camP.x += mouse.x * .25;
      camP.y -= mouse.y * .2;
      camera.position.copy(camP);
      camera.lookAt(camT);
      camera.rotateZ(Math.sin(t * .3) * .04 + (1 - out) * u * .25);
      scene.fog.color.copy(ca);
      scene.fog.density = .05 * (1 - out) + .007 * out;
      bgMat.uniforms.uX.value = place.mobile ? .5 : .62;
    }
    if (journey.visible) {
      for (let i = 0; i < CN; i++) {
        const d = cellD[i];
        d.u = (d.u + d.sp * dt * .6) % 1;
        vessel.getPointAt(d.u, cP);
        const a = d.a + t * .15;
        cP.x += Math.cos(a) * d.r;
        cP.y += Math.sin(a) * d.r;
        cE.set(d.rx + t * d.rs, d.ry + t * d.rs * .7, 0);
        cQ.setFromEuler(cE);
        cS.setScalar(1 + beat * .05);
        cM.compose(cP, cQ, cS);
        cells.setMatrixAt(i, cM);
      }
      cells.instanceMatrix.needsUpdate = true;
      finale.visible = !filmReady;
      bigCell.rotation.set(.9 + Math.sin(t * .25) * .25, t * .15, .3);
      bigCell.scale.setScalar((place.mobile ? 4 : 5.4) * (1 + beat * .02));
      flock.forEach((m, i) => {
        m.rotation.set(m.userData.r + t * .2, m.userData.r * .5 + t * .12, 0);
        m.position.y = m.userData.p.y + Math.sin(t * .4 + i) * .35;
      });
    }
    if (filmReady && f > 1.62) {} else if (composer) composer.render(); else renderer.render(scene, camera);
    if (orbitEls.length) {
      const vis = heart ? cl(1 - Math.abs(f - 1) * 1.9 + .15) * (1 - cl((f - 1.05) / .3)) : 0;
      const n = orbitEls.length;
      orbitEls.forEach((el, i) => {
        if (vis <= .001) {
          el.style.opacity = 0;
          return;
        }
        const a = i / n * Math.PI * 2 + t * .22 + f * 1.2;
        const R = place.mobile ? 1.7 : 2.55;
        v.set(Math.cos(a) * R, Math.sin(a) * .55 + (i % 2 ? .5 : -.4), Math.sin(a) * R * .8);
        v.multiplyScalar(stage.scale.x);
        const depth = (Math.sin(a) + 1) / 2;
        v.project(camera);
        const x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H;
        const sc = .78 + depth * .3;
        el.style.opacity = (vis * (.35 + depth * .65)).toFixed(3);
        el.style.zIndex = depth > .5 ? 3 : 1;
        const cx = Math.min(W - el.offsetWidth - 10, Math.max(10, x - el.offsetWidth / 2));
        el.style.transform = `translate(${cx}px, ${y - el.offsetHeight / 2 + (1 - vis) * 20}px) scale(${sc.toFixed(3)})`;
        el.style.filter = depth < .35 ? `blur(${((.35 - depth) * 6).toFixed(1)}px)` : "none";
      });
    }
  }
  frame();
})();