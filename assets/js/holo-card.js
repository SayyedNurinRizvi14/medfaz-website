window.HoloCard = function(wrap, opts) {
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
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  R.toneMapping = T.ACESFilmicToneMapping;
  R.outputColorSpace = T.SRGBColorSpace;
  wrap.appendChild(R.domElement);
  const scene = new T.Scene, cam = new T.PerspectiveCamera(28, 1, .1, 100);
  cam.position.set(0, 0, 9);
  scene.environment = new T.PMREMGenerator(R).fromScene(new kit.RoomEnvironment, .04).texture;
  const W = 3.4, H = W / 1.586;
  const face = document.createElement("canvas");
  face.width = 1024;
  face.height = Math.round(1024 / 1.586);
  const x = face.getContext("2d"), fw = face.width, fh = face.height;
  const g = x.createLinearGradient(0, 0, fw, fh);
  g.addColorStop(0, "#1b1640");
  g.addColorStop(.55, "#2a2160");
  g.addColorStop(1, "#14324f");
  x.fillStyle = g;
  x.fillRect(0, 0, fw, fh);
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = `rgba(160,140,255,${.05 + i % 5 * .012})`;
    x.lineWidth = 1.2;
    x.beginPath();
    for (let k = 0; k <= 60; k++) {
      const px = k / 60 * fw, py = fh * .62 + Math.sin(k * .18 + i * .35) * (18 + i * 2.2) - i * 6;
      k ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.stroke();
  }
  x.fillStyle = "#fff";
  x.font = "700 46px Helvetica, Arial";
  x.fillText("MedFaz", 64, 96);
  x.fillStyle = "#35d0b9";
  x.font = "700 22px Helvetica, Arial";
  x.fillText("PARTNER ACCOUNT", 64, 134);
  x.fillStyle = "rgba(255,255,255,.55)";
  x.font = "600 18px Helvetica, Arial";
  x.fillText("ACCOUNT ID", 64, 336);
  x.fillStyle = "rgba(255,255,255,.92)";
  x.font = "600 44px Helvetica, Arial";
  x.fillText(opts.id || "MF-2611", 64, 386);
  x.fillStyle = "rgba(255,255,255,.6)";
  x.font = "600 18px Helvetica, Arial";
  x.fillText("ACCOUNT", 64, 450);
  x.fillText("TIER", 520, 450);
  x.fillText("SINCE", 760, 450);
  x.fillStyle = "#fff";
  x.font = "600 30px Helvetica, Arial";
  x.fillText(opts.name || "City Care Clinic", 64, 492);
  x.fillText(opts.tier || "Gold", 520, 492);
  x.fillText(opts.since || "2024", 760, 492);
  x.strokeStyle = "rgba(255,255,255,.85)";
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(fw - 230, 120);
  for (let k = 0; k < 40; k++) {
    const px = fw - 230 + k * 4.2, py = 120 + (k === 14 ? -46 : k === 16 ? 40 : k === 18 ? -18 : 0);
    x.lineTo(px, py);
  }
  x.stroke();
  const tex = new T.CanvasTexture(face);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const shape = new T.Shape, r = .18;
  shape.moveTo(-W / 2 + r, -H / 2);
  shape.lineTo(W / 2 - r, -H / 2);
  shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
  shape.lineTo(W / 2, H / 2 - r);
  shape.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2);
  shape.lineTo(-W / 2 + r, H / 2);
  shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r);
  shape.lineTo(-W / 2, -H / 2 + r);
  shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: .05,
    bevelEnabled: true,
    bevelThickness: .02,
    bevelSize: .02,
    bevelSegments: 4,
    curveSegments: 18
  });
  geo.center();
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W + .5, pos.getY(i) / H + .5);
  const mat = new T.MeshPhysicalMaterial({
    map: tex,
    roughness: .28,
    metalness: .2,
    clearcoat: 1,
    clearcoatRoughness: .08,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessRange: [ 180, 620 ],
    sheen: .4,
    sheenColor: new T.Color("#b9a6ff")
  });
  const card = new T.Mesh(geo, mat);
  scene.add(card);
  const holo = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      t: {
        value: 0
      },
      m: {
        value: new T.Vector2
      }
    },
    vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 vU;uniform float t;uniform vec2 m;void main(){float b=vU.x*1.2+vU.y*.6+m.x*.5-m.y*.3;float s=smoothstep(.45,.5,fract(b*.9-t*.08))-smoothstep(.5,.62,fract(b*.9-t*.08));vec3 c=.5+.5*cos(6.2831*(b+vec3(0.,.33,.67)));gl_FragColor=vec4(c*s*.35,s*.35);}"
  });
  const hp = new T.Mesh(new T.PlaneGeometry(W * .99, H * .99), holo);
  hp.position.z = .052;
  card.add(hp);
  const N = 900, pg = new T.BufferGeometry, pp = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * 6.283, rr = 2.6 + Math.random() * 1.6;
    pp[i * 3] = Math.cos(a) * rr;
    pp[i * 3 + 1] = (Math.random() - .5) * 1.6;
    pp[i * 3 + 2] = Math.sin(a) * rr;
    seed[i] = Math.random();
  }
  pg.setAttribute("position", new T.BufferAttribute(pp, 3));
  const pts = new T.Points(pg, new T.PointsMaterial({
    color: "#a996ff",
    size: .028,
    transparent: true,
    opacity: .8,
    depthWrite: false,
    blending: T.AdditiveBlending
  }));
  pts.rotation.x = .25;
  scene.add(pts);
  scene.add(new T.HemisphereLight("#ffffff", "#5a3cd6", 1.2));
  const key = new T.DirectionalLight("#ffffff", 2.4);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new T.PointLight("#ff7fbd", 22, 12);
  rim.position.set(-3, -2, 2);
  scene.add(rim);
  let w = 1, h = 1, mx = 0, my = 0, cx = 0, cy = 0, vis = true, last = 0, flip = 0, tf = 0;
  const size = () => {
    w = wrap.clientWidth;
    h = wrap.clientHeight;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.z = w / h < 1 ? 9.5 : 7;
    cam.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth - .5;
    my = e.clientY / innerHeight - .5;
  });
  wrap.addEventListener("click", () => {
    tf = tf ? 0 : Math.PI;
  });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
  }).observe(wrap);
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    const dt = Math.min(.1, (now - last) / 1e3 || .016), e = k => 1 - Math.exp(-dt * k);
    last = now;
    const t = now * .001;
    cx += (mx - cx) * e(4);
    cy += (my - cy) * e(4);
    flip += (tf - flip) * e(5);
    const sp = Math.max(0, Math.min(1, -wrap.getBoundingClientRect().top / innerHeight));
    card.rotation.set(-cy * .5 + (reduce ? 0 : Math.sin(t * .7) * .05) + sp * .4, cx * .8 + flip + (reduce ? 0 : Math.sin(t * .5) * .12), -.06 + cx * .1);
    card.position.y = reduce ? 0 : Math.sin(t * .9) * .08;
    holo.uniforms.t.value = t;
    holo.uniforms.m.value.set(cx, cy);
    pts.rotation.y = t * .06;
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {
    flip: () => {
      tf = tf ? 0 : Math.PI;
    }
  };
};