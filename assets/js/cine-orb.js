window.CineOrb = function(wrap) {
  const kit = window.THREEKIT, T = kit && kit.THREE;
  if (!T || !wrap) return null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R;
  try {
    R = new T.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return null;
  }
  R.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  wrap.appendChild(R.domElement);
  const scene = new T.Scene, cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const LOOKS = [ [ "#f4f1ff", "#b9aaff", "#a9ccff" ], [ "#f1ecff", "#a493ff", "#ffc0e0" ], [ "#fdf0f7", "#ffabce", "#cfbfff" ], [ "#f0f6ff", "#9dbfff", "#9fe6d9" ] ].map(l => l.map(c => new T.Color(c)));
  const U = {
    uT: {
      value: 0
    },
    uAsp: {
      value: 1
    },
    uPos: {
      value: new T.Vector2(.7, .5)
    },
    uZoom: {
      value: 1
    },
    uFlow: {
      value: 0
    },
    uMouse: {
      value: new T.Vector2(.5, .5)
    },
    uA: {
      value: LOOKS[0][0].clone()
    },
    uB: {
      value: LOOKS[0][1].clone()
    },
    uC: {
      value: LOOKS[0][2].clone()
    }
  };
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: U,
    depthTest: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `precision highp float; uniform float uT, uAsp, uZoom, uFlow; uniform vec2 uPos, uMouse; uniform vec3 uA, uB, uC; varying vec2 vUv;\n      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }\n      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return v; }\n      void main(){ vec2 p = vUv; float t = uT * .045 + uFlow;\n        vec2 q = (p - uPos) * vec2(uAsp, 1.) * 1.25 / uZoom; vec2 m = (p - uMouse) * vec2(uAsp, 1.); q += m * exp(-dot(m, m) * 7.) * .22;\n        vec2 w = q + .55 * vec2(fbm(q + t), fbm(q + 5.2 - t)); w += .32 * vec2(fbm(w * 1.6 - t * 1.4 + 1.7), fbm(w * 1.6 + t + 9.2));\n        float f = fbm(w * 1.2), g = fbm(w * .8 + 3.1 + t * .6);\n        vec3 col = mix(uA, uB, smoothstep(.3, .78, f)); col = mix(col, uC, smoothstep(.42, .86, g) * .85);\n        float fold = sin(f * 15. + g * 5. + t * 2.); col = mix(col, vec3(1.), smoothstep(.55, 1., fold) * .24); col = mix(col, uB * .78, smoothstep(-.5, -1., fold) * .2);\n        float d = length((p - uPos) * vec2(uAsp, 1.)); col = mix(col, uA, smoothstep(.25, 1.15, d) * .55);\n        col += (hash(p * 900. + uT) - .5) * .022; gl_FragColor = vec4(col, 1.); }`
  })));
  let mx = .5, my = .5, vis = true, look = 0, last = 0, vel = 0, ly = scrollY, flow = 0;
  const tg = {
    x: .7,
    y: .5,
    z: 1
  }, cur = {
    x: .7,
    y: .5,
    z: 1
  };
  const size = () => {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    R.setSize(w, h, false);
    U.uAsp.value = w / h;
  };
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth;
    my = 1 - e.clientY / innerHeight;
  });
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
  }).observe(wrap);
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    const dt = Math.min(.25, (now - last) / 1e3 || .016), e = r => 1 - Math.exp(-dt * r);
    last = now;
    vel += (Math.abs(scrollY - ly) / Math.max(1, dt * 1e3) - vel) * e(6);
    ly = scrollY;
    flow += Math.min(.5, vel * .12) * dt;
    cur.x += (tg.x - cur.x) * e(2.2);
    cur.y += (tg.y - cur.y) * e(2.2);
    cur.z += (tg.z - cur.z) * e(2.2);
    U.uT.value = reduce ? 20 : now * .001;
    U.uFlow.value = flow;
    U.uPos.value.set(cur.x, cur.y);
    U.uZoom.value = cur.z;
    U.uMouse.value.x += (mx - U.uMouse.value.x) * e(3);
    U.uMouse.value.y += (my - U.uMouse.value.y) * e(3);
    const L = LOOKS[look];
    U.uA.value.lerp(L[0], e(2));
    U.uB.value.lerp(L[1], e(2));
    U.uC.value.lerp(L[2], e(2));
    R.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return {
    pose: c => {
      const wide = wrap.clientWidth / wrap.clientHeight > 1.05;
      tg.x = wide ? c.x : c.mx == null ? .5 : c.mx;
      tg.y = wide ? c.y == null ? .5 : c.y : c.my == null ? .74 : c.my;
      tg.z = Math.min(1.6, c.z || 1);
      if (c.look != null) look = c.look % 4;
    },
    look: n => {
      look = n % 4;
    }
  };
};