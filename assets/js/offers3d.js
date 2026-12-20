(function() {
  const kit = window.THREEKIT, THREE = kit && kit.THREE;
  const cl = v => Math.min(1, Math.max(0, v));
  const sm = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const low = /[?&]q=low/.test(location.search);
  const prog = section => {
    const r = section.getBoundingClientRect();
    return cl(-r.top / Math.max(1, r.height - window.innerHeight));
  };
  const makeRenderer = (canvas, alpha) => {
    try {
      const r = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: alpha,
        powerPreference: "high-performance"
      });
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.outputColorSpace = THREE.SRGBColorSpace;
      return r;
    } catch (e) {
      return null;
    }
  };
  const watch = canvas => {
    const s = {
      on: true
    };
    new IntersectionObserver(es => {
      s.on = es[0].isIntersecting;
    }).observe(canvas);
    return s;
  };
  const canvasTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const radial = (a, b) => canvasTex(128, 128, (x, w) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });
  const studio = (renderer, scene) => {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new kit.RoomEnvironment, .03).texture;
    scene.add(new THREE.HemisphereLight("#ffffff", "#c9d6f0", .75));
    const k = new THREE.DirectionalLight("#ffffff", 1.4);
    k.position.set(-4, 8, 6);
    scene.add(k);
    const rim = new THREE.DirectionalLight("#8ee8dc", 1);
    rim.position.set(5, 2, -6);
    scene.add(rim);
  };
  const glassMat = () => new THREE.MeshPhysicalMaterial({
    color: "#eef6ff",
    roughness: .05,
    transmission: low ? 0 : 1,
    transparent: low,
    opacity: low ? .8 : 1,
    thickness: 1,
    ior: 1.45,
    iridescence: .5,
    iridescenceThicknessRange: [ 180, 600 ],
    clearcoat: 1,
    envMapIntensity: 1.5,
    attenuationColor: new THREE.Color("#9fdcff"),
    attenuationDistance: 2.4
  });
  const tagGeometry = (w, h) => {
    const r = .22, cut = h * .3, s = new THREE.Shape;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - cut);
    s.lineTo(.1, h / 2);
    s.lineTo(-.1, h / 2);
    s.lineTo(-w / 2, h / 2 - cut);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const hole = new THREE.Path;
    hole.absarc(0, h / 2 - .36, .13, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: .16,
      bevelEnabled: true,
      bevelThickness: .07,
      bevelSize: .06,
      bevelSegments: 6,
      curveSegments: 32
    });
    g.center();
    return g;
  };
  window.OffersParticles = function(section, canvas) {
    if (!THREE) return null;
    const renderer = makeRenderer(canvas, true);
    if (!renderer) return null;
    const scene = new THREE.Scene, camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.z = 14;
    const N = low ? 3500 : 9e3;
    const sample = (draw, w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const x = c.getContext("2d");
      x.fillStyle = "#000";
      draw(x, w, h);
      const d = x.getImageData(0, 0, w, h).data, pts = [];
      for (let y = 0; y < h; y += 2) for (let i = 0; i < w; i += 2) if (d[(y * w + i) * 4 + 3] > 128) pts.push([ i / w - .5, .5 - y / h ]);
      const out = new Float32Array(N * 3);
      for (let k = 0; k < N; k++) {
        const p = pts[Math.random() * pts.length | 0] || [ 0, 0 ];
        out[k * 3] = p[0];
        out[k * 3 + 1] = p[1] * h / w;
        out[k * 3 + 2] = (Math.random() - .5) * .04;
      }
      return out;
    };
    const A = sample((x, w, h) => {
      x.font = `800 ${h * .78}px "Hanken Grotesk", Arial, sans-serif`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("OFFERS", w / 2, h / 2 + h * .04);
    }, 1e3, 260);
    const B = sample((x, w, h) => {
      x.font = `700 ${h * .92}px "Hanken Grotesk", Arial, sans-serif`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("%", w / 2, h / 2 + h * .05);
    }, 1e3, 600);
    const C = new Float32Array(N * 3), R = new Float32Array(N);
    for (let k = 0; k < N; k++) {
      const a = Math.random() * Math.PI * 2, rr = .6 + Math.random() * 1.6;
      C[k * 3] = Math.cos(a) * rr;
      C[k * 3 + 1] = (Math.random() - .5) * 1.6;
      C[k * 3 + 2] = -Math.random() * 3 + .6;
      R[k] = Math.random();
    }
    const geo = new THREE.BufferGeometry;
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    geo.setAttribute("aA", new THREE.BufferAttribute(A, 3));
    geo.setAttribute("aB", new THREE.BufferAttribute(B, 3));
    geo.setAttribute("aC", new THREE.BufferAttribute(C, 3));
    geo.setAttribute("aR", new THREE.BufferAttribute(R, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uT: {
          value: 0
        },
        uM: {
          value: 0
        },
        uS: {
          value: 0
        },
        uScale: {
          value: 11
        },
        uMouse: {
          value: new THREE.Vector3(9, 9, 0)
        },
        uPx: {
          value: 1
        }
      },
      vertexShader: `attribute vec3 aA; attribute vec3 aB; attribute vec3 aC; attribute float aR; uniform float uT, uM, uS, uScale, uPx; uniform vec3 uMouse; varying float vR; varying float vA;\n        void main(){ float m = smoothstep(aR * .35, .65 + aR * .35, uM); float s = smoothstep(aR * .3, .7 + aR * .3, uS);\n          vec3 p = mix(aA, aB * .62, m) * uScale; vec3 sc = aC * uScale * 1.4; sc.z -= 6.; p = mix(p, sc, s);\n          p.x += sin(uT * .8 + aR * 40.) * .03 * uScale * (.2 + s); p.y += cos(uT * .7 + aR * 30.) * .03 * uScale * (.2 + s);\n          vec3 d = p - uMouse; float f = exp(-dot(d.xy, d.xy) * .9); p.xy += normalize(d.xy + .0001) * f * 1.1;\n          vR = aR; vA = 1. - s * .55; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = (2.2 + aR * 2.6) * uPx * (14. / -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vR; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float d = length(c); if (d > .5) discard; float a = smoothstep(.5, .0, d);\n          vec3 col = mix(vec3(.04,.31,.62), vec3(.18,.45,.9), smoothstep(.0,.5,vR)); col = mix(col, vec3(.06,.65,.59), smoothstep(.5,1.,vR)); gl_FragColor = vec4(col, a * vA); }`
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    let W0 = 1.6;
    const size = () => {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      const pr = low ? .7 : Math.min(devicePixelRatio, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      mat.uniforms.uPx.value = pr;
      W0 = W / H;
      mat.uniforms.uScale.value = W / H < .9 ? 6.4 : 13;
    };
    size();
    addEventListener("resize", size);
    let moved = false;
    const mouse = new THREE.Vector2(0, 0), ray = new THREE.Raycaster, plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3;
    addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      moved = true;
    }, {
      passive: true
    });
    const vis = watch(canvas), clock = new THREE.Clock;
    let p = 0;
    (function frame() {
      requestAnimationFrame(frame);
      if (!vis.on) return;
      const t = clock.getElapsedTime();
      p += (prog(section) - p) * .08;
      const intro = cl(t / 2.4);
      mat.uniforms.uT.value = t;
      mat.uniforms.uM.value = sm(.18, .55, p);
      mat.uniforms.uS.value = Math.max(1 - ease(intro), sm(.62, 1, p));
      if (moved) {
        ray.setFromCamera(mouse, camera);
        if (ray.ray.intersectPlane(plane, hit)) mat.uniforms.uMouse.value.lerp(hit, .15);
      }
      pts.rotation.y = Math.sin(t * .25) * .03 + mouse.x * .04;
      pts.rotation.x = -mouse.y * .03;
      pts.position.y = W0 < .9 ? 2.2 : 1.6;
      camera.position.z = 14 - sm(.6, 1, p) * 4;
      renderer.render(scene, camera);
    })();
    return {};
  };
  window.OfferSpotlight = function(section, canvas, items, onIndex) {
    if (!THREE || !kit.GLTFLoader) return null;
    const renderer = makeRenderer(canvas, false);
    if (!renderer) return null;
    renderer.localClippingEnabled = true;
    const scene = new THREE.Scene;
    scene.background = new THREE.Color("#e9eef7");
    scene.fog = new THREE.Fog("#e9eef7", 9, 30);
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 120);
    studio(renderer, scene);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 200), new THREE.MeshPhysicalMaterial({
      color: "#e7edf8",
      roughness: .25,
      clearcoat: .8,
      clearcoatRoughness: .3,
      envMapIntensity: .7
    }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -.01, -60);
    scene.add(floor);
    const laneMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uT: {
          value: 0
        }
      },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "uniform float uT; varying vec2 vUv; void main(){ float d = step(.55, fract(vUv.y * 40. + uT * .6)); float e = 1. - abs(vUv.x - .5) * 2.; gl_FragColor = vec4(vec3(.06,.65,.59), (.15 + .5 * d) * e * smoothstep(0., .1, vUv.y)); }"
    });
    [ -2.6, 2.6 ].forEach(x => {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(.05, 120), laneMat);
      l.rotation.x = -Math.PI / 2;
      l.position.set(x, .005, -55);
      scene.add(l);
    });
    const glass = glassMat(), ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(.12, 1.1, 1)
    });
    const shadowTex = radial("rgba(15,35,80,.38)", "rgba(15,35,80,0)"), glowTex = radial("rgba(255,255,255,.9)", "rgba(255,255,255,0)");
    const GAP = 12, built = [];
    const loader = new kit.GLTFLoader;
    items.forEach((it, i) => {
      const g = new THREE.Group;
      const side = i % 2 ? -1 : 1;
      g.position.set(side * 1.4, 0, -i * GAP);
      scene.add(g);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .14, 96), glass);
      disc.position.y = .9;
      g.add(disc);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.52, .012, 8, 160), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = .9;
      g.add(ring);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false
      }));
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = .006;
      g.add(sh);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        opacity: .8
      }));
      glow.position.set(0, 2.4, -2.5);
      g.add(glow);
      const tex = canvasTex(512, 720, (x, w, h) => {
        x.clearRect(0, 0, w, h);
        x.fillStyle = "#0b4f9e";
        x.textAlign = "center";
        let fs = 130;
        do {
          x.font = `700 ${fs}px "Hanken Grotesk", Arial, sans-serif`;
          fs -= 4;
        } while (x.measureText(it.tag).width > w * .8 && fs > 40);
        x.fillText(it.tag, w / 2, 400);
        x.fillStyle = "#0fa596";
        x.fillRect(w / 2 - 60, 450, 120, 10);
        x.fillStyle = "#4c5768";
        x.font = '500 40px "IBM Plex Mono", monospace';
        x.fillText("MEDFAZ OFFER", w / 2, 540);
      });
      const tg = new THREE.Group;
      tg.position.set(-side * 1.75, 2.5, -.4);
      tg.rotation.z = side * .12;
      g.add(tg);
      tg.visible = false;
      tg.add(new THREE.Mesh(tagGeometry(1.25, 1.8), glass));
      const label = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.55), new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false
      }));
      label.position.z = .17;
      tg.add(label);
      const eyelet = new THREE.Mesh(new THREE.TorusGeometry(.14, .03, 12, 40), ringMat);
      eyelet.position.set(0, .54, .05);
      tg.add(eyelet);
      const holder = new THREE.Group;
      g.add(holder);
      built.push({
        g: g,
        holder: holder,
        tg: tg,
        side: side,
        model: null,
        h: 1
      });
    });
    (async () => {
      for (let i = 0; i < items.length; i++) {
        const it = items[i], b = built[i];
        const url = window.MF_RESOLVE ? await window.MF_RESOLVE(it.file) : it.file;
        await new Promise(res => loader.load(url, gltf => {
          const m = gltf.scene, bb = (new THREE.Box3).setFromObject(m), s = bb.getSize(new THREE.Vector3);
          m.scale.multiplyScalar((it.size || 2) / Math.max(s.x, s.y, s.z));
          m.updateMatrixWorld(true);
          bb.setFromObject(m);
          const c = bb.getCenter(new THREE.Vector3);
          m.position.x -= c.x;
          m.position.z -= c.z;
          m.position.y -= bb.min.y;
          const w = new THREE.Group;
          w.add(m);
          if (it.rot) w.rotation.set(...it.rot);
          w.updateMatrixWorld(true);
          bb.setFromObject(w);
          w.position.y -= bb.min.y;
          b.h = bb.max.y - bb.min.y;
          m.traverse(o => {
            if (o.isMesh) (Array.isArray(o.material) ? o.material : [ o.material ]).forEach(mt => {
              if (it.tint && it.tint.test(mt.name || o.name)) {
                mt.color = new THREE.Color("#38cfc0");
                mt.map = null;
                mt.needsUpdate = true;
              }
              if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 1.2;
            });
          });
          b.model = w;
          b.holder.add(w);
          res();
        }, undefined, () => res()));
      }
    })();
    let W = 1, H = 1, mobile = false;
    const size = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      mobile = W < 900;
      renderer.setPixelRatio(low ? .6 : Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.fov = mobile ? 48 : 34;
      if (mobile) camera.setViewOffset(W, H, 0, H * .2, W, H); else camera.setViewOffset(W, H, -W * .18, 0, W, H);
      camera.updateProjectionMatrix();
    };
    size();
    addEventListener("resize", size);
    const mouse = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0
    };
    addEventListener("pointermove", e => {
      mouse.tx = e.clientX / innerWidth - .5;
      mouse.ty = e.clientY / innerHeight - .5;
    }, {
      passive: true
    });
    const vis = watch(canvas), clock = new THREE.Clock, look = new THREE.Vector3;
    let p = 0, cur = -1;
    (function frame() {
      requestAnimationFrame(frame);
      if (!vis.on) return;
      const t = clock.getElapsedTime();
      p += (prog(section) - p) * .08;
      mouse.x += (mouse.tx - mouse.x) * .05;
      mouse.y += (mouse.ty - mouse.y) * .05;
      const N = items.length, f = p * N - 1e-6, i = Math.max(0, Math.min(N - 1, Math.floor(f))), l = f - i;
      if (i !== cur) {
        cur = i;
        onIndex && onIndex(i);
      }
      const travel = i < N - 1 ? ease(sm(.72, 1, l)) : 0;
      const A = built[i].g.position, B = built[Math.min(N - 1, i + 1)].g.position;
      const cx = lerp(A.x, B.x, travel), cz = lerp(A.z, B.z, travel);
      camera.position.set(cx * .85 + mouse.x * .7, 2.6 + Math.sin(travel * Math.PI) * .6 - mouse.y * .3, cz + (mobile ? 9.5 : 8.2));
      look.set(cx, 1.7, cz);
      camera.lookAt(look);
      laneMat.uniforms.uT.value = t;
      built.forEach((b, j) => {
        const d = j - f;
        b.g.visible = Math.abs(d) < 2.2;
        const arrive = sm(-1.2, -.25, -Math.abs(d) + (d < 0 ? 0 : 0));
        b.holder.position.y = .97 + Math.sin(t * .9 + j) * .05;
        b.holder.rotation.y = .3 + Math.sin(t * .4 + j) * .32 + (j === i ? l * .6 : 0);
        b.holder.scale.setScalar(.85 + .15 * ease(cl(1 - Math.abs(d))));
        b.tg.rotation.y = Math.sin(t * .8 + j) * .35 + mouse.x * .4;
        b.tg.position.y = 2.5 + Math.sin(t * 1.1 + j) * .08;
        b.tg.scale.setScalar(.6 + .4 * ease(cl(1 - Math.abs(d) * 1.2)) + arrive * 0);
      });
      renderer.render(scene, camera);
    })();
    return {};
  };
  window.VolumeStack = function(section, canvas, onStep) {
    if (!THREE) return null;
    const renderer = makeRenderer(canvas, true);
    if (!renderer) return null;
    const scene = new THREE.Scene, camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    studio(renderer, scene);
    const label = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = "#f6f3ec";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#0b4f9e";
      x.font = '700 96px "Hanken Grotesk", Arial, sans-serif';
      x.textBaseline = "middle";
      x.fillText("MedFaz", 40, 110);
      x.fillStyle = "#0fa596";
      x.fillRect(40, 172, 140, 9);
    });
    const card = new THREE.MeshStandardMaterial({
      color: "#f4efe6",
      roughness: .8,
      envMapIntensity: .8
    }), front = new THREE.MeshStandardMaterial({
      map: label,
      roughness: .8
    });
    const tape = new THREE.MeshStandardMaterial({
      color: "#0b4f9e",
      roughness: .4
    });
    const BW = 1.2, BH = .8, BD = .9, boxGeo = new THREE.BoxGeometry(BW, BH, BD), tapeGeo = new THREE.BoxGeometry(.2, .01, BD + .01);
    const slots = [];
    for (let lv = 0; lv < 3; lv++) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) slots.push({
      x: (c - 1.5) * (BW + .06),
      y: BH / 2 + lv * (BH + .02),
      z: (r - 1) * (BD + .06),
      lv: lv,
      r: r,
      c: c
    });
    slots.sort((a, b) => a.lv - b.lv || Math.abs(a.r - 1) + Math.abs(a.c - 1.5) - (Math.abs(b.r - 1) + Math.abs(b.c - 1.5)));
    const boxes = slots.map((s, i) => {
      const g = new THREE.Group;
      const m = new THREE.Mesh(boxGeo, [ card, card, card, card, front, card ]);
      g.add(m);
      const tp = new THREE.Mesh(tapeGeo, tape);
      tp.position.y = BH / 2 + .006;
      g.add(tp);
      g.userData = {
        s: s,
        i: i,
        k: 0
      };
      g.visible = false;
      scene.add(g);
      return g;
    });
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(5.6, .16, 3.2), new THREE.MeshStandardMaterial({
      color: "#d9c7a6",
      roughness: .9
    }));
    pallet.position.y = -.08;
    scene.add(pallet);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), new THREE.MeshBasicMaterial({
      map: radial("rgba(15,35,80,.35)", "rgba(15,35,80,0)"),
      transparent: true,
      depthWrite: false
    }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = -.17;
    scene.add(sh);
    const STEPS = [ 1, 12, 36 ];
    let W = 1, H = 1, mobile = false;
    const size = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      mobile = W < 900;
      renderer.setPixelRatio(low ? .7 : Math.min(devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      if (mobile) camera.setViewOffset(W, H, 0, H * .18, W, H); else camera.setViewOffset(W, H, -W * .2, 0, W, H);
      camera.updateProjectionMatrix();
    };
    size();
    addEventListener("resize", size);
    const vis = watch(canvas), clock = new THREE.Clock;
    let p = 0, cur = -1;
    (function frame() {
      requestAnimationFrame(frame);
      if (!vis.on) return;
      const t = clock.getElapsedTime();
      p += (prog(section) - p) * .08;
      const st = p < .33 ? 0 : p < .66 ? 1 : 2;
      if (st !== cur) {
        cur = st;
        onStep && onStep(st);
      }
      const want = lerp(1, 36, ease(sm(.12, .92, p)));
      boxes.forEach((b, i) => {
        const target = i < Math.round(want) ? 1 : 0;
        b.userData.k += (target - b.userData.k) * .12;
        const k = b.userData.k, s = b.userData.s;
        b.visible = k > .01;
        b.position.set(s.x, s.y + (1 - ease(k)) * 3.5, s.z);
        b.rotation.y = (1 - k) * .8;
        b.scale.setScalar(.6 + .4 * k);
      });
      const zoom = lerp(0, 1, ease(sm(.1, .9, p)));
      camera.position.set(Math.sin(t * .2) * .6 + lerp(3.2, 7, zoom) * .5, lerp(2.4, 6.2, zoom), lerp(5.5, 11.5, zoom));
      camera.lookAt(0, lerp(.5, 1.1, zoom), 0);
      renderer.render(scene, camera);
    })();
    return {
      STEPS: STEPS
    };
  };
})();