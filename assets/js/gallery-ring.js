window.GalleryRing = function(wrap, section, items, onPick) {
  const kit = window.THREEKIT, T = kit && kit.THREE;
  if (!T || !wrap) return null;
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
  R.outputColorSpace = T.SRGBColorSpace;
  wrap.appendChild(R.domElement);
  const scene = new T.Scene, cam = new T.PerspectiveCamera(42, 1, .1, 100);
  const RAD = 10, H = 2.55, GAP = .3, ring = new T.Group;
  scene.add(ring);
  const loader = new T.TextureLoader, meshes = [], vids = [];
  const geo = new T.PlaneGeometry(1, 1, 32, 1);
  const mk = (tex, asp) => new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    uniforms: {
      uMap: {
        value: tex
      },
      uAsp: {
        value: asp
      },
      uImg: {
        value: 1
      },
      uBend: {
        value: 0
      },
      uHov: {
        value: 0
      },
      uIn: {
        value: 0
      }
    },
    vertexShader: `uniform float uBend, uHov; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.z += sin(uv.x * 3.14159) * uBend * .6; p.z += uHov * .25; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uAsp, uImg, uHov, uIn; varying vec2 vUv;\n      float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }\n      void main(){ vec2 uv = vUv; float s = uAsp / uImg; vec2 tc = uv; if (s > 1.) tc.y = (uv.y - .5) / s + .5; else tc.x = (uv.x - .5) * s + .5; tc = (tc - .5) / (1. + uHov * .06) + .5;\n        vec4 c = texture2D(uMap, tc); vec2 p = (uv - .5) * vec2(uAsp, 1.); float d = rbox(p, vec2(uAsp * .5, .5), .08); float a = smoothstep(.006, -.006, d);\n        c.rgb = mix(c.rgb, c.rgb * 1.08 + .03, uHov); c.rgb = mix(vec3(.95, .93, 1.), c.rgb, uIn); gl_FragColor = vec4(c.rgb, a * min(1., uIn * 1.6)); }`
  });
  const n = items.length, cols = Math.ceil(n / 2);
  let ang = 0;
  const widths = items.map(it => H * (it.w || 1.4));
  const total = widths.slice(0, cols).reduce((s, w) => s + w + GAP, 0), scale = Math.PI * 2 * RAD * .98 / total;
  items.forEach((it, i) => {
    const row = i < cols ? 0 : 1, ci = row ? i - cols : i;
    const off = widths.slice(row ? cols : 0, row ? cols + ci : ci).reduce((s, w) => s + w + GAP, 0) * scale + (row ? total * scale * .5 / cols : 0);
    const w = widths[i] * scale * .92, h = H * .92, a = off / RAD + w / 2 / RAD;
    const blank = new T.DataTexture(new Uint8Array([ 240, 236, 255, 255 ]), 1, 1);
    blank.needsUpdate = true;
    const mat = mk(blank, w / h), m = new T.Mesh(geo, mat);
    m.scale.set(w, h, 1);
    const y = row ? -h / 2 - GAP / 2 : h / 2 + GAP / 2;
    m.position.set(Math.sin(a) * RAD, y, -Math.cos(a) * RAD);
    m.lookAt(0, y, 0);
    m.userData = {
      i: i,
      a: a,
      t0: 0
    };
    ring.add(m);
    meshes.push(m);
    if (it.video) {
      const v = document.createElement("video");
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.crossOrigin = "anonymous";
      v.preload = "auto";
      v.src = it.video;
      const vt = new T.VideoTexture(v);
      vt.colorSpace = T.SRGBColorSpace;
      vids.push(v);
      loader.load(it.src, tx => {
        tx.colorSpace = T.SRGBColorSpace;
        if (!mat.uniforms.uMap.value.isVideoTexture) {
          mat.uniforms.uMap.value = tx;
          mat.uniforms.uImg.value = tx.image.width / tx.image.height;
        }
        m.userData.t0 = performance.now();
      });
      v.addEventListener("playing", () => {
        mat.uniforms.uMap.value = vt;
        mat.uniforms.uImg.value = v.videoWidth / v.videoHeight;
        m.userData.t0 = m.userData.t0 || performance.now();
      }, {
        once: true
      });
    } else loader.load(it.src, tx => {
      tx.colorSpace = T.SRGBColorSpace;
      tx.anisotropy = 8;
      mat.uniforms.uMap.value = tx;
      mat.uniforms.uImg.value = tx.image.width / tx.image.height;
      m.userData.t0 = performance.now();
    });
  });
  let W = 1, Hh = 1, mx = 0, my = 0, cx = 0, cy = 0, vis = true, p = 0, last = 0, vel = 0, prevA = 0, hov = -1, drag = false, dx = 0, lx = 0, extra = 0, moved = 0;
  const ray = new T.Raycaster, ndc = new T.Vector2;
  const size = () => {
    W = wrap.clientWidth;
    Hh = wrap.clientHeight;
    R.setSize(W, Hh, false);
    cam.aspect = W / Hh;
    cam.fov = W / Hh < 1 ? 62 : 42;
    cam.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size);
  const pickAt = e => {
    const r = wrap.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObjects(meshes);
    return h.length ? h[0].object.userData.i : -1;
  };
  wrap.addEventListener("pointermove", e => {
    if (drag) {
      const d = (e.clientX - lx) * .004;
      extra += d;
      moved += Math.abs(e.clientX - lx);
      lx = e.clientX;
    }
    hov = pickAt(e);
    wrap.style.cursor = drag ? "grabbing" : hov >= 0 ? "pointer" : "grab";
  });
  wrap.addEventListener("pointerdown", e => {
    drag = true;
    lx = e.clientX;
    moved = 0;
  });
  addEventListener("pointerup", e => {
    if (!drag) return;
    drag = false;
    if (moved < 6) {
      const i = pickAt(e);
      if (i >= 0 && onPick) onPick(i);
    }
  });
  wrap.addEventListener("pointerleave", () => {
    hov = -1;
  });
  addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth - .5;
    my = e.clientY / innerHeight - .5;
  });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
    vids.forEach(v => {
      if (vis && !reduce) v.play().catch(() => {}); else v.pause();
    });
  }).observe(wrap);
  [ "pointerdown", "scroll", "touchstart" ].forEach(ev => addEventListener(ev, () => vids.forEach(v => {
    if (vis && v.paused && !reduce) v.play().catch(() => {});
  }), {
    passive: true,
    once: true
  }));
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    const dt = Math.min(.1, (now - last) / 1e3 || .016), e = r => 1 - Math.exp(-dt * r);
    last = now;
    const t = now * .001;
    const r = section.getBoundingClientRect(), tp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - Hh)));
    p += (tp - p) * e(4);
    cx += (mx - cx) * e(3);
    cy += (my - cy) * e(3);
    const target = -p * Math.PI * 1.6 - extra + (reduce ? 0 : t * .02);
    ang += (target - ang) * e(5);
    vel += ((ang - prevA) / Math.max(dt, .001) - vel) * e(8);
    prevA = ang;
    ring.rotation.y = ang;
    const bend = Math.max(-1, Math.min(1, vel * .35));
    meshes.forEach(m => {
      const u = m.material.uniforms;
      u.uBend.value += (bend - u.uBend.value) * e(6);
      u.uHov.value += ((m.userData.i === hov ? 1 : 0) - u.uHov.value) * e(10);
      if (m.userData.t0) u.uIn.value = Math.min(1, (now - m.userData.t0) / 900);
    });
    cam.position.set(cx * .4, -cy * .3, 0);
    cam.rotation.set(-cy * .05, -cx * .08, 0);
    const k = Math.min(1, p * 3);
    scene.scale.setScalar(1);
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {};
};