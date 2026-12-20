(function() {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [ ...r.querySelectorAll(s) ];
  const cl = v => Math.min(1, Math.max(0, v));
  window.MedMap = {
    idx: 0,
    on: false
  };
  const map = $("#mapped");
  if (map && typeof categories !== "undefined") {
    const notes = {
      diagnostics: "Readings you can trust, from the OPD desk to a patient's bedside at home.",
      surgical: "Precision steel for the operation theatre, sterilised and ready to use.",
      care: "Everything a ward relies on to keep patients comfortable, monitored and safe.",
      protection: "Certified barrier wear that protects care teams and patients alike.",
      mobility: "Support that helps patients get back on their feet, in hospital and at home.",
      lab: "Instruments and consumables for accurate results in the sample room."
    };
    const seg = $("#mapSeg"), card = $("#mapCard"), nameEl = $("#mapName"), idxEl = $("#mapIdx"), num = $("#mapNum");
    const short = [ "Diagnostics", "Surgical", "Patient care", "Protection", "Mobility", "Laboratory" ];
    seg.innerHTML = categories.map((c, i) => `<button type="button" role="tab" data-i="${i}" aria-label="${c.name}"><span>${short[i] || c.name}</span><i></i></button>`).join("");
    const btns = $$("button", seg);
    const IMGP = typeof IMG !== "undefined" ? IMG : "assets/images/";
    const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    let cur = -1;
    const show = i => {
      if (i === cur) return;
      const dir = i > cur ? 1 : -1;
      cur = i;
      window.MedMap.idx = i;
      const c = categories[i];
      btns.forEach((b, j) => {
        b.classList.toggle("on", j === i);
        b.setAttribute("aria-selected", j === i);
      });
      idxEl.textContent = String(i + 1).padStart(2, "0");
      if (num) num.textContent = String(i + 1).padStart(2, "0");
      const cn = $("#mapCallName"), cc = $("#mapCallCount");
      if (cn) cn.textContent = c.name;
      if (cc) cc.textContent = `${c.count}+ products`;
      const pts = $$(".map-pt"), call = $("#mapCallout");
      pts.forEach((p, j) => p.classList.toggle("on", j === i));
      if (pts[i] && call) {
        const px = parseFloat(pts[i].style.getPropertyValue("--x")), py = parseFloat(pts[i].style.getPropertyValue("--y"));
        call.style.left = px + "%";
        call.style.top = py + "%";
        call.classList.toggle("flip", px > 55);
      }
      card.innerHTML = `<img src="${IMGP + c.img}" alt="${c.name}" loading="lazy"><div><p>${notes[c.id] || c.note}</p><p class="tags">${c.items.join(" · ")}</p><a href="#products">Explore ${c.count}+ products ${arrow}</a></div>`;
      if (window.gsap) {
        gsap.fromTo(nameEl, {
          yPercent: 105 * dir,
          opacity: 0
        }, {
          yPercent: 0,
          opacity: 1,
          duration: .9,
          ease: "expo.out",
          onStart: () => {
            nameEl.textContent = c.name;
          }
        });
        gsap.fromTo(card.children, {
          y: 16,
          opacity: 0
        }, {
          y: 0,
          opacity: 1,
          duration: .8,
          stagger: .06,
          ease: "expo.out"
        });
        if (num) gsap.fromTo(num, {
          yPercent: 40,
          opacity: 0
        }, {
          yPercent: 0,
          opacity: 1,
          duration: .8,
          ease: "expo.out"
        });
      } else nameEl.textContent = c.name;
    };
    show(0);
    const update = () => {
      const r = map.getBoundingClientRect();
      const p = cl(-r.top / Math.max(1, r.height - window.innerHeight));
      window.MedMap.on = r.top < window.innerHeight && r.bottom > 0;
      window.MedMap.p = p;
      show(Math.min(categories.length - 1, Math.floor(p * categories.length)));
      btns.forEach((b, j) => b.querySelector("i").style.setProperty("--fill", cl(p * categories.length - j).toFixed(3)));
    };
    window.addEventListener("scroll", update, {
      passive: true
    });
    update();
    btns.forEach((r, i) => r.addEventListener("click", () => {
      const top = map.getBoundingClientRect().top + window.scrollY;
      const y = top + (map.offsetHeight - window.innerHeight) * ((i + .5) / categories.length);
      if (window.lenis) window.lenis.scrollTo(y, {
        duration: 1.2
      }); else window.scrollTo({
        top: y,
        behavior: "smooth"
      });
    }));
    if (window.gsap && window.ScrollTrigger) {
      gsap.from(".map-copy > *", {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: .08,
        ease: "expo.out",
        scrollTrigger: {
          trigger: map,
          start: "top 60%"
        }
      });
    }
  }
  const pulse = $("#journey");
  if (pulse) {
    const live = $("#pulseLive"), dot = $("#pulseDot"), svg = $(".pulse-svg"), steps = $$("#pulseSteps li");
    const len = live.getTotalLength();
    live.style.strokeDasharray = len;
    const marks = [ .204, .454, .704, .92 ];
    const update = () => {
      const r = pulse.getBoundingClientRect();
      const p = cl(-r.top / Math.max(1, r.height - window.innerHeight) * 1.08);
      live.style.strokeDashoffset = len * (1 - p);
      const pt = live.getPointAtLength(len * p);
      const box = svg.getBoundingClientRect();
      dot.style.transform = `translate(${pt.x / 1600 * box.width}px, ${pt.y / 200 * box.height}px)`;
      dot.style.opacity = p > .002 && p < .998 ? 1 : 0;
      const x = pt.x / 1600;
      steps.forEach((li, i) => li.classList.toggle("on", x >= marks[i] - .01));
    };
    window.addEventListener("scroll", update, {
      passive: true
    });
    window.addEventListener("resize", update);
    update();
  }
})();