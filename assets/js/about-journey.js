window.AboutJourney = function(section, canvas, onStep) {
  const kit = window.THREEKIT;
  if (!kit || !kit.GLTFLoader || !canvas) {
    onStep && onStep(0, 0);
    return null;
  }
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
  const scene = new THREE.Scene;
  scene.fog = new THREE.Fog("#e8edf7", 14, 40);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new kit.RoomEnvironment, .03).texture;
  scene.add(new THREE.HemisphereLight("#ffffff", "#cdd8ee", .75));
  const key = new THREE.DirectionalLight("#ffffff", 1.3);
  key.position.set(4, 9, 6);
  scene.add(key);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uP: {
        value: 0
      }
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }",
    fragmentShader: "uniform float uP; varying vec2 vUv; void main(){ vec2 p=vUv; vec3 a=vec3(.94,.96,.99), b=vec3(.85,.89,.97);" + "vec3 col=mix(b,a,smoothstep(.0,.8,p.y)); float g=1.-smoothstep(0.,.6,distance(p*vec2(1.6,1.),vec2(1.0+sin(uP*3.14)*.2,.6)));" + "col=mix(col,vec3(1.),g*.6); float t=1.-smoothstep(0.,.5,distance(p*vec2(1.6,1.),vec2(.3+uP*.9,.18)));" + "col=mix(col,vec3(.8,.94,.93),t*.3); gl_FragColor=vec4(col,1.); }"
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshPhysicalMaterial({
    color: "#e9eef8",
    roughness: .34,
    clearcoat: .6,
    clearcoatRoughness: .35,
    envMapIntensity: .7
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.01;
  scene.add(floor);
  const canvasTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const radial = (inner, outer) => canvasTex(128, 128, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });
  const shadowTex = radial("rgba(15,35,80,.4)", "rgba(15,35,80,0)");
  const shadowAt = s => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = .004;
    return m;
  };
  const DIST = 16;
  const routeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uT: {
        value: 0
      },
      uA: {
        value: 0
      },
      uP: {
        value: 0
      }
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform float uT,uA,uP; varying vec2 vUv; void main(){ float d=step(.5,fract(vUv.x*60.-uT*2.)); float edge=1.-abs(vUv.y-.5)*2.;" + "float lit=smoothstep(uP+.02,uP-.02,1.-vUv.x); vec3 c=mix(vec3(.18,.45,.9),vec3(.06,.75,.68),vUv.x); float a=(.25+.75*d*lit)*smoothstep(0.,.6,edge)*uA; gl_FragColor=vec4(c*1.15,a); }"
  });
  const route = new THREE.Mesh(new THREE.PlaneGeometry(DIST, .22), routeMat);
  route.rotation.x = -Math.PI / 2;
  route.position.set(-DIST / 2, .006, .9);
  scene.add(route);
  const plinthMat = new THREE.MeshPhysicalMaterial({
    color: "#f3f6fb",
    roughness: .3,
    clearcoat: .7,
    clearcoatRoughness: .2,
    envMapIntensity: .9
  });
  const tealMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(.1, 1.1, 1)
  });
  const bench = new THREE.Group;
  scene.add(bench);
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, .32, 1.9), plinthMat);
  bTop.position.y = .16;
  bench.add(bTop);
  const bEdge = new THREE.Mesh(new THREE.BoxGeometry(2.82, .012, 1.92), tealMat);
  bEdge.position.y = .3;
  bench.add(bEdge);
  bench.add(shadowAt(5.2));
  const hosp = new THREE.Group;
  hosp.position.x = -DIST;
  scene.add(hosp);
  const hTop = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, .32, 96), plinthMat);
  hTop.position.y = .16;
  hosp.add(hTop);
  const hRing = new THREE.Mesh(new THREE.TorusGeometry(1.51, .012, 8, 160), tealMat);
  hRing.rotation.x = Math.PI / 2;
  hRing.position.y = .3;
  hosp.add(hRing);
  hosp.add(shadowAt(5.4));
  const crossMat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: .2,
    clearcoat: 1,
    emissive: new THREE.Color("#0fa596"),
    emissiveIntensity: 0
  });
  const cross = new THREE.Group;
  cross.position.set(0, 1.95, -2.6);
  hosp.add(cross);
  cross.add(new THREE.Mesh(new THREE.BoxGeometry(.5, 1.7, .3), crossMat));
  cross.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, .5, .3), crossMat));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({
    map: radial("rgba(25,201,181,.55)", "rgba(25,201,181,0)"),
    transparent: true,
    depthWrite: false,
    opacity: 0
  }));
  glow.position.set(0, 1.95, -2.8);
  hosp.add(glow);
  const BW = 1.5, BH = .72, BD = 1.08, T = .035;
  const card = new THREE.MeshStandardMaterial({
    color: "#f6f3ec",
    roughness: .85,
    envMapIntensity: .8
  });
  const cardIn = new THREE.MeshStandardMaterial({
    color: "#e9e3d6",
    roughness: .9,
    envMapIntensity: .6
  });
  const labelTex = canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = "#f6f3ec";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#0b4f9e";
    x.font = '700 92px "Hanken Grotesk", Arial, sans-serif';
    x.textBaseline = "middle";
    x.fillText("MedFaz", 40, 108);
    x.fillStyle = "#0fa596";
    x.fillRect(40, 168, 120, 8);
    x.fillStyle = "#4c5768";
    x.font = '500 28px "IBM Plex Mono", monospace';
    x.fillText("CHECKED · SEALED", 186, 174);
  });
  const boxG = new THREE.Group;
  scene.add(boxG);
  const wall = (w, h, d, x, y, z, front) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), front ? [ card, card, card, card, new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: .85
    }), cardIn ] : [ card, card, card, card, card, cardIn ]);
    m.position.set(x, y, z);
    boxG.add(m);
    return m;
  };
  wall(BW, T, BD, 0, T / 2, 0);
  wall(BW, BH, T, 0, BH / 2, BD / 2 - T / 2, true);
  wall(BW, BH, T, 0, BH / 2, -BD / 2 + T / 2);
  wall(T, BH, BD, BW / 2 - T / 2, BH / 2, 0);
  wall(T, BH, BD, -BW / 2 + T / 2, BH / 2, 0);
  const flap = (w, d, px, pz, axis, sign) => {
    const pivot = new THREE.Group;
    pivot.position.set(px, BH + (axis === "x" ? T * .9 : 0), pz);
    boxG.add(pivot);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, T * .8, d), [ card, card, card, cardIn, card, card ]);
    if (axis === "x") m.position.z = sign * d / 2; else m.position.x = sign * w / 2;
    pivot.add(m);
    pivot.userData = {
      axis: axis,
      sign: sign
    };
    return pivot;
  };
  const flaps = [ flap(BW, BD / 2, 0, BD / 2, "x", -1), flap(BW, BD / 2, 0, -BD / 2, "x", 1), flap(BW / 2, BD, BW / 2, 0, "z", -1), flap(BW / 2, BD, -BW / 2, 0, "z", 1) ];
  const tapeMat = new THREE.MeshStandardMaterial({
    color: "#0b4f9e",
    roughness: .4,
    metalness: .1,
    transparent: true,
    opacity: 0
  });
  const tape = new THREE.Mesh(new THREE.BoxGeometry(.26, .01, BD + .04), tapeMat);
  tape.position.y = BH + .03;
  boxG.add(tape);
  const boxShadow = shadowAt(3.6);
  boxG.add(boxShadow);
  const setFlaps = closed => {
    flaps.forEach((f, k) => {
      const delay = k < 2 ? .45 : 0;
      const c = Math.min(1, Math.max(0, (closed - delay) / .55));
      const ang = (1 - c) * 2.1;
      if (f.userData.axis === "x") f.rotation.x = -f.userData.sign * ang; else f.rotation.z = f.userData.sign * ang;
    });
  };
  const scanMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uA: {
        value: 0
      }
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform float uA; varying vec2 vUv; void main(){ float e=1.-smoothstep(.0,.5,abs(vUv.y-.5)); float s=1.-smoothstep(.35,.5,abs(vUv.x-.5)); vec3 c=vec3(.15,.95,.85); gl_FragColor=vec4(c*e*e*s*uA*1.4, e*s*uA); }"
  });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .5), scanMat);
  scan.rotation.x = -Math.PI / 2;
  scene.add(scan);
  const scanLine = new THREE.Mesh(new THREE.BoxGeometry(3.2, .006, .006), new THREE.MeshBasicMaterial({
    color: new THREE.Color(.3, 1.4, 1.25),
    transparent: true,
    opacity: 0
  }));
  scene.add(scanLine);
  const prod = new THREE.Group;
  scene.add(prod);
  let prodH = .4, loaded = false;
  const loader = new kit.GLTFLoader;
  (async () => {
    const file = "assets/models/stethoscope.glb";
    const url = window.MF_RESOLVE ? await window.MF_RESOLVE(file) : file;
    loader.load(url, gltf => {
      const m = gltf.scene, bb = (new THREE.Box3).setFromObject(m), s = bb.getSize(new THREE.Vector3);
      m.scale.multiplyScalar(1.55 / Math.max(s.x, s.y, s.z));
      m.updateMatrixWorld(true);
      bb.setFromObject(m);
      const c = bb.getCenter(new THREE.Vector3);
      m.position.sub(c);
      m.position.y += (bb.max.y - bb.min.y) / 2;
      const w = new THREE.Group;
      w.add(m);
      prod.add(w);
      bb.setFromObject(w);
      prodH = bb.max.y - bb.min.y;
      loaded = true;
      m.traverse(o => {
        if (o.isMesh) {
          const ms = Array.isArray(o.material) ? o.material : [ o.material ];
          ms.forEach(mt => {
            if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 1.25;
          });
        }
      });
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
    camera.fov = mobile ? 46 : 30;
    if (mobile) camera.setViewOffset(W, H, 0, H * .16, W, H); else camera.setViewOffset(W, H, -W * .15, 0, W, H);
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
  const sm = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  let visible = true, p = 0, cur = -1;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
  }).observe(canvas);
  const clock = new THREE.Clock, look = new THREE.Vector3;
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
    const s = p * 5, i = Math.min(4, Math.floor(s * .9999)), l = s - i;
    if (onStep) onStep(p, i);
    cur = i;
    const drop = ease(sm(0, .55, s));
    const scanK = sm(1.05, 1.9, s);
    const boxUp = ease(sm(2, 2.4, s));
    const sink = ease(sm(2.25, 2.55, s));
    const shut = sm(2.5, 2.9, s);
    const go = ease(sm(3.05, 3.85, s));
    const open = sm(4.08, 4.4, s);
    const rise = ease(sm(4.3, 4.75, s));
    const bx = -DIST * go;
    const benchY = .32, hospY = .32;
    boxG.position.set(bx, lerp(benchY - BH - .05, benchY, boxUp) + Math.sin(go * Math.PI) * .35, 0);
    boxG.visible = boxUp > .001;
    boxG.rotation.y = Math.sin(go * Math.PI) * .25;
    boxShadow.visible = go > .02 && go < .98;
    boxShadow.position.y = -boxG.position.y + .006;
    setFlaps(open > 0 ? 1 - open : shut);
    tapeMat.opacity = sm(2.82, 2.95, s) * (1 - sm(4.05, 4.15, s));
    routeMat.uniforms.uA.value = sm(2.85, 3.1, s) * (1 - sm(4.6, 4.9, s) * .6);
    routeMat.uniforms.uP.value = go;
    routeMat.uniforms.uT.value = t;
    crossMat.emissiveIntensity = sm(3.6, 4.1, s) * (.35 + Math.sin(t * 2.4) * .08);
    glow.material.opacity = sm(3.6, 4.2, s) * .9;
    prod.visible = loaded;
    const baseY = benchY + .02;
    let py = lerp(baseY + 4.2, baseY, drop);
    if (s > 2.2 && s < 4.2) py = lerp(baseY, benchY + .06, sink);
    if (s >= 4.2) py = lerp(hospY + .06, hospY + .55, rise);
    const inside = s > 2.6 && s < 4.25;
    prod.visible = loaded && !inside;
    prod.position.set(s >= 4.2 ? -DIST : s > 2.2 ? bx : 0, py + Math.sin(t * 1.1) * .03 * (s < 1 || s > 4.6 ? 1 : 0), 0);
    prod.rotation.y = (1 - drop) * 2.4 + t * .12 * (s < 1.05 || s > 4.4 ? 1 : .2) + mouse.x * .3 + (s > 4.3 ? rise * 6.283 : 0);
    prod.scale.setScalar(s > 2.2 && s < 4.2 ? lerp(1, .46, sink) : s >= 4.2 ? lerp(.46, 1, rise) : 1);
    const sw = scanK < .5 ? scanK * 2 : 2 - scanK * 2;
    const scanOn = sm(1, 1.12, s) * (1 - sm(1.85, 1.98, s));
    scan.position.set(0, baseY + .02 + prodH * .5, lerp(1.1, -1.1, ease(sw)));
    scan.scale.set(1, 1, 1);
    scanMat.uniforms.uA.value = scanOn;
    scanLine.position.copy(scan.position);
    scanLine.material.opacity = scanOn;
    const cams = [ [ 0, 2.9, 9.2, 0, 1.45 ], [ .7, 4.4, 7.4, 0, 1.25 ], [ -.6, 3.2, 8.6, 0, 1.4 ], [ 2.6, 2.8, 10.2, 0, 1.4 ], [ .5, 3, 8.8, 0, 1.6 ] ];
    const a = cams[i], b = cams[Math.min(4, i + 1)], k = ease(sm(.72, 1, l));
    const fx = s >= 3 ? bx : 0;
    const cx = lerp(a[0], b[0], k), cy = lerp(a[1], b[1], k), cz = lerp(a[2], b[2], k), ly = lerp(a[4], b[4], k);
    const follow = s >= 4.2 ? -DIST : fx;
    camera.position.set(follow + cx + mouse.x * .5, cy - mouse.y * .25, cz);
    look.set(follow, ly, 0);
    camera.lookAt(look);
    sky.material.uniforms.uP.value = p;
    renderer.render(scene, camera);
  })();
  return {
    get step() {
      return cur;
    }
  };
};