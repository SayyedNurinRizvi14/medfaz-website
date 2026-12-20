(function() {
  const hero = document.getElementById("hero");
  const cats = hero && hero.nextElementSibling;
  const mapped = document.getElementById("mapped");
  if (!hero || !cats) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const FILM = {
    w: 1280,
    h: 720,
    x0: 649,
    y0: 65,
    x1: 1045,
    y1: 645
  };
  const ht = document.createElement("div");
  ht.className = "ht";
  ht.setAttribute("aria-hidden", "true");
  ht.innerHTML = '<div class="ht-beat"><img src="assets/images/heart-final.webp" alt="" draggable="false"></div>';
  document.body.appendChild(ht);
  const mh = mapped && mapped.querySelector(".map-heart");
  if (mh) mh.querySelectorAll(".map-pt, .map-callout").forEach(el => ht.appendChild(el));
  const pin = hero.querySelector(".hero-pin");
  const film = document.getElementById("heroVideo");
  const plate = document.getElementById("heroPlate");
  let swapped = null;
  const swap = on => {
    if (swapped === on) return;
    swapped = on;
    if (plate) plate.style.opacity = on ? 1 : 0;
    if (film) film.style.visibility = on ? "hidden" : "";
  };
  const eyebrow = cats.querySelector(".eyebrow");
  const stage = mapped && mapped.querySelector(".map-stage");
  const cl = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (A, B, k) => ({
    x: lerp(A.x, B.x, k),
    y: lerp(A.y, B.y, k),
    h: lerp(A.h, B.h, k),
    o: lerp(A.o, B.o, k)
  });
  const filmRect = (W, H, mobile) => {
    const s0 = Math.max(W / FILM.w, H / FILM.h);
    const posX = mobile ? .76 : .5, sc = mobile ? 1.04 : 1.07, ty = mobile ? .08 * H : 0;
    const px = (W - FILM.w * s0) * posX, py = (H - FILM.h * s0) * .5;
    const map = (fx, fy) => ({
      x: W / 2 + sc * (px + fx * s0 - W / 2),
      y: H / 2 + sc * (py + fy * s0 + ty - H / 2)
    });
    const a = map(FILM.x0, FILM.y0), b = map(FILM.x1, FILM.y1);
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      h: b.y - a.y,
      o: 1
    };
  };
  let lastKey = "";
  function frame() {
    requestAnimationFrame(frame);
    const W = window.innerWidth, H = window.innerHeight, mobile = W < 900;
    const cr = cats.getBoundingClientRect();
    const mr = mapped ? mapped.getBoundingClientRect() : {
      top: 1e6,
      bottom: 1e6,
      height: 0
    };
    const k = cl(1 - cr.top / H);
    const HOLD = mobile ? .1 : .26;
    swap(k > 5e-4);
    if (pin) pin.style.opacity = (1 - ease(cl(k / HOLD))).toFixed(3);
    if (cr.top >= H + 10 || mr.bottom < -20) {
      if (lastKey !== "off") {
        ht.style.opacity = 0;
        ht.classList.remove("mapping");
        lastKey = "off";
      }
      return;
    }
    const F = filmRect(W, H, mobile);
    const er = eyebrow.getBoundingClientRect();
    const restH = mobile ? Math.min(118, H * .15) : Math.min(330, H * .38);
    const eyeTop = er.top - cr.top;
    const R = mobile ? {
      x: W - 24 - restH * .34,
      y: eyeTop - restH * .5,
      h: restH,
      o: 1
    } : {
      x: er.left + Math.min(190, W * .12),
      y: eyeTop + er.height + 30 + restH * .5,
      h: restH,
      o: 1
    };
    let S = {
      x: W * .5,
      y: H * .5,
      h: H * .6,
      o: 1
    };
    if (stage) {
      const sr = stage.getBoundingClientRect();
      S = mobile ? {
        x: W * .5,
        y: H * .25,
        h: H * .27,
        o: 1
      } : {
        x: sr.left + sr.width * .52,
        y: H * .52,
        h: Math.min(H * .66, sr.width * .95),
        o: 1
      };
    }
    let P, mapping = false, tilt = 0;
    if (k < 1) {
      const kA = ease(cl((k - HOLD) / .34)), kB = ease(cl((k - HOLD - .4) / (.6 - HOLD)));
      const ride = cr.top - restH * .62;
      const Ry = R.y + cr.top;
      P = {
        x: lerp(F.x, R.x, kA),
        h: lerp(F.h, R.h, ease(cl((k - HOLD) / .3))),
        y: lerp(lerp(F.y, Math.min(F.y, ride), ease(cl((k - HOLD) / .2))), Ry, kB),
        o: 1
      };
      P.y = lerp(Math.max(P.y, P.h * .5 + (mobile ? 64 : 84)), P.y, kB);
      tilt = Math.sin(kA * Math.PI) * -9;
    } else if (mapped && mr.top > 0) {
      const Ry = R.y + cr.top;
      const total = Math.max(1, mr.top - cr.top);
      const g = cl(-cr.top / total);
      const R2 = {
        x: R.x,
        y: Math.max(Ry, R.h * .5 + (mobile ? 70 : 90)),
        h: R.h,
        o: 1
      };
      const e = ease(g);
      P = mix(R2, S, e);
      P.y -= Math.sin(e * Math.PI) * H * .1;
      P.h *= 1 + Math.sin(e * Math.PI) * .06;
      P.o = 1;
      tilt = Math.sin(e * Math.PI) * 8;
      mapping = g > .92;
    } else {
      const away = Math.min(0, mr.bottom - H);
      P = {
        x: S.x,
        y: S.y + away,
        h: S.h,
        o: 1
      };
      mapping = true;
    }
    ht.style.height = P.h.toFixed(1) + "px";
    ht.style.transform = `translate(${P.x.toFixed(1)}px, ${P.y.toFixed(1)}px) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg)`;
    ht.style.opacity = (k > 5e-4 ? P.o : 0).toFixed(3);
    ht.classList.toggle("mapping", mapping);
    lastKey = "on";
  }
  frame();
})();