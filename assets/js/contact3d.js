(function() {
  const kit = window.THREEKIT;
  const THREE = kit && kit.THREE;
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
  const ist = () => new Date((new Date).toLocaleString("en-US", {
    timeZone: "Asia/Kolkata"
  }));
  const isOpen = d => {
    const m = d.getHours() * 60 + d.getMinutes();
    return d.getDay() !== 0 && m >= 570 && m < 1110;
  };
  window.MedSendFX = function(from, info, onDone) {
    if (!THREE || !window.gsap) {
      onDone && onDone();
      return;
    }
    const cv = document.createElement("canvas");
    cv.className = "send-fx";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: true,
        alpha: true
      });
    } catch (e) {
      cv.remove();
      onDone && onDone();
      return;
    }
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = Math.round(Math.min(window.innerHeight, window.screen && window.screen.height || 900, 1e3));
    const top0 = Math.round(window.scrollY + from.top + from.height / 2 - H / 2);
    cv.style.top = top0 + "px";
    cv.style.height = H + "px";
    cv.style.width = W + "px";
    from = {
      left: from.left,
      top: from.top + window.scrollY - top0,
      width: from.width,
      height: from.height
    };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene;
    const camera = new THREE.PerspectiveCamera(30, W / H, .1, 100);
    camera.position.z = 12;
    const unit = 2 * 12 * Math.tan(15 * Math.PI / 180) / H;
    const at = (x, y) => new THREE.Vector3((x - W / 2) * unit, (H / 2 - y) * unit, 0);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new kit.RoomEnvironment, .03).texture;
    scene.add(new THREE.HemisphereLight("#ffffff", "#cdd8ee", .9));
    const key = new THREE.DirectionalLight("#ffffff", 1.1);
    key.position.set(3, 5, 8);
    scene.add(key);
    const EW = Math.min(380, W * .7) * unit, EH = EW * .62;
    const paper = new THREE.MeshStandardMaterial({
      color: "#fbfaf6",
      roughness: .75,
      side: THREE.DoubleSide
    });
    const paperIn = new THREE.MeshStandardMaterial({
      color: "#e7ecf6",
      roughness: .8,
      side: THREE.DoubleSide
    });
    const linerTex = canvasTex(256, 256, (x, w) => {
      const g = x.createLinearGradient(0, 0, w, w);
      g.addColorStop(0, "#0b4f9e");
      g.addColorStop(.6, "#2f74e6");
      g.addColorStop(1, "#0fa596");
      x.fillStyle = g;
      x.fillRect(0, 0, w, w);
      x.strokeStyle = "rgba(255,255,255,.12)";
      x.lineWidth = 3;
      for (let i = -w; i < w * 2; i += 22) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + w, w);
        x.stroke();
      }
    });
    const env = new THREE.Group;
    scene.add(env);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(EW, EH), paperIn);
    env.add(back);
    const letterTex = canvasTex(512, 600, (x, w, h) => {
      x.fillStyle = "#ffffff";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#0b4f9e";
      x.font = '700 44px "Hanken Grotesk", Arial, sans-serif';
      x.fillText("MedFaz", 40, 80);
      x.fillStyle = "#0fa596";
      x.fillRect(40, 100, 70, 5);
      x.fillStyle = "#0b1220";
      x.font = '600 30px "Hanken Grotesk", Arial, sans-serif';
      x.fillText("Dear MedFaz team,".slice(0, 30), 40, 170);
      x.fillStyle = "#4c5768";
      x.font = '400 26px "Hanken Grotesk", Arial, sans-serif';
      const words = (info.message || "").replace(/\s+/g, " ").trim().split(" ");
      let line = "", y = 220;
      for (const wd of words) {
        const t = line ? line + " " + wd : wd;
        if (x.measureText(t).width > w - 80) {
          x.fillText(line, 40, y);
          y += 38;
          line = wd;
          if (y > h - 120) {
            line += "…";
            break;
          }
        } else line = t;
      }
      if (line && y <= h - 82) x.fillText(line, 40, y);
      x.fillStyle = "#0b1220";
      x.font = '500 26px "Hanken Grotesk", Arial, sans-serif';
      x.fillText((info.name || "").slice(0, 28), 40, h - 50);
    });
    const LW = EW * .86, LH = LW * 600 / 512;
    const letter = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshStandardMaterial({
      map: letterTex,
      roughness: .7,
      side: THREE.DoubleSide
    }));
    letter.position.z = .004;
    env.add(letter);
    const pk = new THREE.Shape;
    pk.moveTo(-EW / 2, -EH / 2);
    pk.lineTo(EW / 2, -EH / 2);
    pk.lineTo(EW / 2, EH / 2);
    pk.lineTo(0, -EH * .04);
    pk.lineTo(-EW / 2, EH / 2);
    pk.closePath();
    const pocket = new THREE.Mesh(new THREE.ShapeGeometry(pk), paper);
    pocket.position.z = .012;
    env.add(pocket);
    const fl = new THREE.Shape;
    fl.moveTo(-EW / 2, 0);
    fl.lineTo(EW / 2, 0);
    fl.lineTo(0, -EH * .6);
    fl.closePath();
    const hinge = new THREE.Group;
    hinge.position.set(0, EH / 2, .016);
    env.add(hinge);
    const flap = new THREE.Mesh(new THREE.ShapeGeometry(fl), new THREE.MeshStandardMaterial({
      color: "#fbfaf6",
      roughness: .75,
      side: THREE.FrontSide
    }));
    hinge.add(flap);
    const liner = new THREE.Mesh(new THREE.ShapeGeometry(fl), new THREE.MeshStandardMaterial({
      map: linerTex,
      roughness: .6,
      side: THREE.BackSide
    }));
    hinge.add(liner);
    back.material = new THREE.MeshStandardMaterial({
      map: linerTex,
      roughness: .6,
      side: THREE.DoubleSide
    });
    hinge.rotation.x = Math.PI;
    const sealTex = canvasTex(256, 256, (x, w) => {
      const g = x.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2);
      g.addColorStop(0, "#19c9b5");
      g.addColorStop(1, "#0b7f74");
      x.fillStyle = g;
      x.beginPath();
      x.arc(w / 2, w / 2, w / 2 - 4, 0, 6.283);
      x.fill();
      x.strokeStyle = "rgba(255,255,255,.85)";
      x.lineWidth = 9;
      x.lineCap = "round";
      x.lineJoin = "round";
      x.beginPath();
      x.moveTo(42, 134);
      x.lineTo(92, 134);
      x.lineTo(108, 92);
      x.lineTo(132, 178);
      x.lineTo(152, 118);
      x.lineTo(164, 134);
      x.lineTo(214, 134);
      x.stroke();
    });
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(EW * .11, EW * .11, EW * .025, 48), [ new THREE.MeshStandardMaterial({
      color: "#0b7f74",
      roughness: .35
    }), new THREE.MeshStandardMaterial({
      map: sealTex,
      roughness: .3,
      metalness: .1
    }), new THREE.MeshStandardMaterial({
      color: "#0b7f74"
    }) ]);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -EH * .04, .03);
    seal.scale.setScalar(.001);
    env.add(seal);
    const sealGlow = new THREE.Mesh(new THREE.PlaneGeometry(EW * .9, EW * .9), new THREE.MeshBasicMaterial({
      map: radial("rgba(25,201,181,.9)", "rgba(25,201,181,0)"),
      transparent: true,
      depthWrite: false,
      opacity: 0,
      blending: THREE.AdditiveBlending
    }));
    sealGlow.position.copy(seal.position);
    sealGlow.position.z = .02;
    env.add(sealGlow);
    const heartTex = (new THREE.TextureLoader).load("assets/images/heart-final.webp");
    heartTex.colorSpace = THREE.SRGBColorSpace;
    const HH = Math.min(150, H * .2) * unit;
    const heart = new THREE.Mesh(new THREE.PlaneGeometry(HH * 396 / 580, HH), new THREE.MeshBasicMaterial({
      map: heartTex,
      transparent: true,
      opacity: 0,
      depthWrite: false
    }));
    const target = at(W * (W < 900 ? .5 : .8), H * .2);
    heart.position.copy(target);
    scene.add(heart);
    const ring = new THREE.Mesh(new THREE.RingGeometry(HH * .48, HH * .52, 96), new THREE.MeshBasicMaterial({
      color: new THREE.Color(.2, 1.2, 1.1),
      transparent: true,
      opacity: 0,
      depthWrite: false
    }));
    ring.visible = false;
    ring.position.copy(target);
    scene.add(ring);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(HH * 2.4, HH * 2.4), new THREE.MeshBasicMaterial({
      map: radial("rgba(47,116,230,.45)", "rgba(47,116,230,0)"),
      transparent: true,
      opacity: 0,
      depthWrite: false
    }));
    halo.position.copy(target);
    halo.position.z = -.01;
    scene.add(halo);
    const start = at(from.left + from.width / 2, from.top + Math.min(from.height, H) * .45);
    env.position.copy(start);
    env.scale.setScalar(.001);
    letter.position.y = LH * .62;
    cv.style.opacity = 0;
    let alive = true;
    (function frame() {
      if (!alive) return;
      requestAnimationFrame(frame);
      renderer.render(scene, camera);
    })();
    const st = {
      k: 0
    };
    const mid = start.clone().lerp(target, .5);
    mid.x += (target.x > start.x ? -1 : 1) * 1.2;
    mid.y += 1.6;
    const curve = new THREE.QuadraticBezierCurve3(start.clone(), mid, target.clone());
    const tl = gsap.timeline({
      onComplete: () => {
        alive = false;
        renderer.dispose();
        cv.remove();
      }
    });
    tl.to(cv.style, {
      opacity: 1,
      duration: .35
    }, 0).to(env.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: .7,
      ease: "back.out(1.5)"
    }, 0).fromTo(env.rotation, {
      x: -.5,
      y: .4
    }, {
      x: -.12,
      y: 0,
      duration: .8,
      ease: "expo.out"
    }, 0).to(letter.position, {
      y: -EH * .04,
      duration: .75,
      ease: "power3.inOut"
    }, .45).to(letter.scale, {
      y: .62,
      duration: .75,
      ease: "power3.inOut"
    }, .45).to(hinge.rotation, {
      x: 0,
      duration: .55,
      ease: "power3.inOut"
    }, 1.1).to(seal.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: .45,
      ease: "back.out(3)"
    }, 1.6).to(sealGlow.material, {
      opacity: .55,
      duration: .2,
      yoyo: true,
      repeat: 1
    }, 1.65).to(heart.material, {
      opacity: 1,
      duration: .6
    }, 1.9).to(halo.material, {
      opacity: 1,
      duration: .6
    }, 1.9).to(st, {
      k: 1,
      duration: 1.15,
      ease: "power2.in",
      onUpdate: () => {
        curve.getPoint(st.k, env.position);
        env.position.z = Math.sin(st.k * Math.PI) * 1.2;
        env.scale.setScalar(1 - st.k * .86);
        env.rotation.z = Math.sin(st.k * Math.PI) * -.5;
        env.rotation.y = st.k * .6;
      }
    }, 2).to(env.scale, {
      x: .001,
      y: .001,
      z: .001,
      duration: .15
    }, 3.1).to(heart.scale, {
      x: 1.22,
      y: 1.22,
      duration: .14,
      ease: "power2.out",
      yoyo: true,
      repeat: 3
    }, 3.1).add(() => {
      ring.visible = true;
      ring.material.opacity = 1;
    }, 3.11).to(ring.scale, {
      x: 2.6,
      y: 2.6,
      duration: .9,
      ease: "expo.out"
    }, 3.12).to(ring.material, {
      opacity: 0,
      duration: .9,
      ease: "power2.out"
    }, 3.12).add(() => onDone && onDone(), 3.35).to(cv.style, {
      opacity: 0,
      duration: .6
    }, 3.7);
  };
  window.MedClock = function(canvas) {
    if (!THREE || !canvas) return null;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
      });
    } catch (e) {
      return null;
    }
    const low = /[?&]q=low/.test(location.search);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene;
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
    camera.position.set(0, 0, 9);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new kit.RoomEnvironment, .03).texture;
    scene.add(new THREE.HemisphereLight("#ffffff", "#1d4f9a", .6));
    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    key.position.set(-3, 4, 6);
    scene.add(key);
    const clock = new THREE.Group;
    scene.add(clock);
    const R = 1.9;
    const caseMat = new THREE.MeshPhysicalMaterial({
      color: "#eef3fb",
      roughness: .25,
      clearcoat: 1,
      clearcoatRoughness: .15,
      envMapIntensity: 1.1
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.08, R * 1.12, .36, 128), caseMat);
    body.rotation.x = Math.PI / 2;
    body.position.z = -.2;
    clock.add(body);
    const dialTex = canvasTex(1024, 1024, (x, w) => {
      const g = x.createRadialGradient(w / 2, w * .4, 40, w / 2, w / 2, w / 2);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#e3ebf8");
      x.fillStyle = g;
      x.fillRect(0, 0, w, w);
      x.translate(w / 2, w / 2);
      for (let i = 0; i < 60; i++) {
        const a = i / 60 * Math.PI * 2, big = i % 5 === 0;
        x.save();
        x.rotate(a);
        x.fillStyle = big ? i % 15 === 0 ? "#0fa596" : "#0b1220" : "rgba(11,18,32,.28)";
        x.fillRect(-(big ? 6 : 2), -w * .46, big ? 12 : 4, big ? 46 : 20);
        x.restore();
      }
      x.fillStyle = "#0b4f9e";
      x.font = '700 50px "Hanken Grotesk", Arial, sans-serif';
      x.textAlign = "center";
      x.fillText("MedFaz", 0, -170);
      x.fillStyle = "#8a93a1";
      x.font = '500 24px "IBM Plex Mono", monospace';
      x.fillText("INDIA  ·  IST", 0, 200);
    });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(R, 128), new THREE.MeshStandardMaterial({
      map: dialTex,
      roughness: .55
    }));
    dial.position.z = -.01;
    clock.add(dial);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(.15, 1.15, 1.05)
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.04, .035, 16, 200), ringMat);
    ring.position.z = .02;
    clock.add(ring);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 96, 48, 0, Math.PI * 2, 0, Math.PI * .16), low ? new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0,
      transparent: true,
      opacity: .12,
      clearcoat: 1,
      envMapIntensity: 1.6
    }) : new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: .02,
      transmission: 1,
      thickness: .3,
      ior: 1.5,
      clearcoat: 1,
      envMapIntensity: 1.6,
      transparent: true
    }));
    glass.rotation.x = Math.PI / 2;
    glass.position.z = -R * 1.02 * Math.cos(Math.PI * .16) + .02;
    clock.add(glass);
    const ink = new THREE.MeshPhysicalMaterial({
      color: "#0b1220",
      roughness: .3,
      metalness: .4,
      clearcoat: 1
    });
    const hand = (len, wid, z, mat) => {
      const g = new THREE.Group;
      const m = new THREE.Mesh(new THREE.BoxGeometry(wid, len, .03), mat);
      m.position.y = len / 2 - len * .12;
      g.add(m);
      g.position.z = z;
      clock.add(g);
      return g;
    };
    const hH = hand(R * .55, .11, .06, ink), mH = hand(R * .82, .07, .1, ink);
    const sH = hand(R * .9, .022, .14, new THREE.MeshBasicMaterial({
      color: new THREE.Color(.1, 1, .9)
    }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .08, 32), new THREE.MeshPhysicalMaterial({
      color: "#0fa596",
      metalness: .6,
      roughness: .25
    }));
    cap.rotation.x = Math.PI / 2;
    cap.position.z = .17;
    clock.add(cap);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(R * 4.4, R * 4.4), new THREE.MeshBasicMaterial({
      map: radial("rgba(25,201,181,.55)", "rgba(25,201,181,0)"),
      transparent: true,
      depthWrite: false
    }));
    glow.position.z = -.6;
    scene.add(glow);
    let W = 1, H = 1;
    const size = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      renderer.setPixelRatio(low ? .7 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.position.z = W / H < 1 ? 13 : 11;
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
    canvas.parentElement.addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width - .5;
      mouse.ty = (e.clientY - r.top) / r.height - .5;
    });
    canvas.parentElement.addEventListener("pointerleave", () => {
      mouse.tx = mouse.ty = 0;
    });
    let visible = false;
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
    }).observe(canvas);
    const t0 = performance.now();
    (function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      const t = (performance.now() - t0) / 1e3, d = ist();
      const sec = d.getSeconds() + (new Date).getMilliseconds() / 1e3, min = d.getMinutes() + sec / 60, hr = d.getHours() % 12 + min / 60;
      sH.rotation.z = -sec / 60 * Math.PI * 2;
      mH.rotation.z = -min / 60 * Math.PI * 2;
      hH.rotation.z = -hr / 12 * Math.PI * 2;
      const open = isOpen(d), beat = open ? .5 + .5 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.2)), 6) : .15;
      ringMat.color.setRGB(.15 * beat + .05, (open ? 1.15 : .55) * (.55 + beat * .45), (open ? 1.05 : .5) * (.55 + beat * .45));
      glow.material.opacity = open ? .55 + beat * .35 : .2;
      const r = canvas.getBoundingClientRect(), sc = Math.max(-1, Math.min(1, (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight));
      mouse.x += (mouse.tx - mouse.x) * .06;
      mouse.y += (mouse.ty - mouse.y) * .06;
      clock.rotation.y = -.32 + mouse.x * .5 + Math.sin(t * .4) * .04;
      clock.rotation.x = .1 + sc * .35 + mouse.y * .35;
      clock.position.y = Math.sin(t * .8) * .06;
      renderer.render(scene, camera);
    })();
    return clock;
  };
})();