(function() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const kit = window.THREEKIT;
  if (kit && !reduce) {
    const THREE = kit.THREE;
    const canvas = document.createElement("canvas");
    canvas.className = "fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        premultipliedAlpha: false
      });
    } catch (e) {
      renderer = null;
    }
    if (renderer) {
      renderer.setClearColor(0, 0);
      const scene = new THREE.Scene;
      const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -1e3, 1e3);
      const geo = new THREE.PlaneGeometry(1, 1, 32, 32);
      const loader = new THREE.TextureLoader;
      const vert = "uniform float uVel; uniform float uHover; varying vec2 vUv; void main(){ vUv=uv; vec3 p=position;" + "p.y += sin(uv.x*3.14159)*uVel*0.11; p.x += sin(uv.y*3.14159)*uVel*0.02;" + "p.z += sin(uv.x*3.14159)*sin(uv.y*3.14159)*uHover*0.05;" + "gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }";
      const frag = "uniform sampler2D uTex; uniform vec2 uScale; uniform vec2 uOff; uniform float uVel,uHover,uT,uReveal,uRad,uCover; uniform vec2 uMouse; uniform vec2 uSize; varying vec2 vUv;" + "float rbox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }" + "void main(){ vec2 uv=vUv;" + "vec2 d=uv-uMouse; float dl=length(d*vec2(uSize.x/uSize.y,1.));" + "uv += normalize(d+1e-4)*sin(dl*28.-uT*5.)*.012*uHover*exp(-dl*3.5);" + "uv.y += sin(uv.x*12.+uT*2.)*.003*uHover;" + "vec2 tuv=(uv-.5)*uScale+.5+uOff;" + "float sh=uVel*.0035;" + "vec4 c=texture2D(uTex,tuv); float r=texture2D(uTex,tuv+vec2(0.,sh)).r; float b=texture2D(uTex,tuv-vec2(0.,sh)).b; c.r=r; c.b=b;" + "float inside=step(0.,tuv.x)*step(tuv.x,1.)*step(0.,tuv.y)*step(tuv.y,1.);" + "vec2 px=(vUv-.5)*uSize; float m=1.-smoothstep(-1.,1.,rbox(px,uSize*.5,uRad));" + "float edge=uReveal*1.25-(1.-vUv.y)-sin(vUv.x*9.+uT)*.04; float rv=smoothstep(0.,.18,edge);" + "c.rgb+=vec3(1.)*smoothstep(.18,0.,abs(edge-.09))*.35*(1.-uReveal);" + "gl_FragColor=vec4(c.rgb,c.a*inside*m*rv); }";
      const items = [];
      const add = img => {
        if (img.dataset.fx) return;
        img.dataset.fx = "1";
        const u = {
          uTex: {
            value: null
          },
          uScale: {
            value: new THREE.Vector2(1, 1)
          },
          uOff: {
            value: new THREE.Vector2
          },
          uVel: {
            value: 0
          },
          uHover: {
            value: 0
          },
          uT: {
            value: 0
          },
          uReveal: {
            value: 0
          },
          uRad: {
            value: 0
          },
          uMouse: {
            value: new THREE.Vector2(.5, .5)
          },
          uSize: {
            value: new THREE.Vector2(1, 1)
          },
          uCover: {
            value: 0
          }
        };
        const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
          uniforms: u,
          vertexShader: vert,
          fragmentShader: frag,
          transparent: true,
          depthTest: false,
          side: THREE.DoubleSide
        }));
        mesh.visible = false;
        scene.add(mesh);
        const it = {
          img: img,
          mesh: mesh,
          u: u,
          ready: false,
          revealed: false,
          hover: 0,
          fit: getComputedStyle(img).objectFit,
          box: img.closest(".pmedia, .smedia, .fxm")
        };
        const load = () => loader.load(img.currentSrc || img.src, tex => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          u.uTex.value = tex;
          it.ar = tex.image.width / tex.image.height;
          it.ready = true;
          img.classList.add("fx-hide");
        });
        if (img.complete && img.naturalWidth) load(); else img.addEventListener("load", load, {
          once: true
        });
        items.push(it);
      };
      const scan = () => $$(".pmedia img, .smedia img, .fxm img").forEach(add);
      scan();
      new MutationObserver(scan).observe(document.body, {
        childList: true,
        subtree: true
      });
      const mouse = {
        x: -1e4,
        y: -1e4
      };
      window.addEventListener("pointermove", e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }, {
        passive: true
      });
      let W = 0, H = 0;
      const size = () => {
        W = window.innerWidth;
        H = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(W, H);
        camera.left = 0;
        camera.right = W;
        camera.top = 0;
        camera.bottom = H;
        camera.updateProjectionMatrix();
      };
      size();
      window.addEventListener("resize", size);
      let lastY = window.scrollY, vel = 0;
      const clock = new THREE.Clock;
      const tick = () => {
        requestAnimationFrame(tick);
        const t = clock.getElapsedTime();
        const y = window.scrollY;
        vel += (Math.max(-40, Math.min(40, y - lastY)) - vel) * .12;
        lastY = y;
        let any = false;
        for (const it of items) {
          if (!it.ready || !it.img.isConnected) {
            it.mesh.visible = false;
            continue;
          }
          const r = it.img.getBoundingClientRect();
          const box = it.box ? it.box.getBoundingClientRect() : r;
          const vis = r.bottom > -50 && r.top < H + 50 && r.right > -50 && r.left < W + 50 && r.width > 2;
          it.mesh.visible = vis;
          if (!vis) continue;
          any = true;
          if (!it.revealed && r.top < H * .92) {
            it.revealed = true;
            window.gsap ? gsap.to(it.u.uReveal, {
              value: 1,
              duration: 1.6,
              ease: "expo.out",
              delay: Math.random() * .15
            }) : it.u.uReveal.value = 1;
          }
          const over = finePointer && mouse.x > box.left && mouse.x < box.right && mouse.y > box.top && mouse.y < box.bottom;
          it.hover += ((over ? 1 : 0) - it.hover) * .08;
          it.mesh.position.set(r.left + r.width / 2, r.top + r.height / 2, 0);
          it.mesh.scale.set(r.width, -r.height, 1);
          const u = it.u;
          u.uSize.value.set(r.width, r.height);
          const ra = r.width / r.height;
          if (it.fit === "cover") {
            if (it.ar > ra) u.uScale.value.set(ra / it.ar, 1); else u.uScale.value.set(1, it.ar / ra);
          } else {
            if (it.ar > ra) u.uScale.value.set(1, it.ar / ra); else u.uScale.value.set(ra / it.ar, 1);
          }
          u.uRad.value = it.fit === "cover" && it.box ? parseFloat(getComputedStyle(it.box).borderTopLeftRadius) || 0 : 0;
          u.uVel.value = vel / 40;
          u.uHover.value = it.hover;
          u.uT.value = t;
          u.uMouse.value.set((mouse.x - r.left) / r.width, (mouse.y - r.top) / r.height);
        }
        if (any || items.some(i => i.mesh.visible)) renderer.render(scene, camera); else renderer.clear();
      };
      tick();
      document.documentElement.classList.add("fx-on");
    }
  }
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.set(".pgrid", {
      perspective: 1400
    });
    ScrollTrigger.batch(".pcard", {
      start: "top 95%",
      once: true,
      onEnter: b => gsap.fromTo(b, {
        rotateX: -38,
        z: -260,
        y: 120,
        opacity: 0,
        transformOrigin: "50% 100%"
      }, {
        rotateX: 0,
        z: 0,
        y: 0,
        opacity: 1,
        duration: 1.5,
        stagger: .09,
        ease: "expo.out",
        clearProps: "transform"
      })
    });
    ScrollTrigger.batch(".ccard", {
      start: "top 92%",
      once: true,
      onEnter: b => gsap.fromTo(b, {
        y: 70,
        opacity: 0
      }, {
        y: 0,
        opacity: 1,
        duration: 1.2,
        stagger: .08,
        ease: "expo.out",
        clearProps: "transform"
      })
    });
    $$(".sec-title, .split").forEach(h => {
      gsap.fromTo(h, {
        letterSpacing: "0.04em"
      }, {
        letterSpacing: "-0.035em",
        ease: "none",
        scrollTrigger: {
          trigger: h,
          start: "top 95%",
          end: "top 45%",
          scrub: true
        }
      });
    });
    const cards = $$(".scard");
    if (cards.length) {
      cards.forEach(c => {
        c.style.transformStyle = "preserve-3d";
      });
      gsap.ticker.add(() => {
        const cx = window.innerWidth / 2;
        cards.forEach(c => {
          const r = c.getBoundingClientRect();
          if (r.right < -100 || r.left > window.innerWidth + 100) return;
          const o = (r.left + r.width / 2 - cx) / cx;
          c.style.transform = `perspective(1200px) rotateY(${(-o * 14).toFixed(2)}deg) translateZ(${(-Math.abs(o) * 60).toFixed(1)}px)`;
        });
      });
    }
  }
})();