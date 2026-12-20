(function() {
  const bar = document.createElement("div");
  bar.className = "sprog";
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = "<i></i>";
  document.body.appendChild(bar);
  const fill = bar.firstChild;
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
  };
  window.addEventListener("scroll", onScroll, {
    passive: true
  });
  onScroll();
  try {
    sessionStorage.removeItem("mf-pt");
  } catch (e) {}
})();

(function() {
  const page = document.body.dataset.page;
  if (!page) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, r = document) => [ ...r.querySelectorAll(s) ];
  const foot = document.querySelector(".foot"), keep = [ "about", "contact", "careers", "partner", "hospitals", "clinics", "pharmacies", "homecare", "quality", "bulk" ];
  if (foot && keep.includes(page)) {
    const C = [ [ "real-team", "Our specialists", "Every quotation checked by a person" ], [ "real-warehouse", "Warehouse", "Picked, sealed and labelled" ], [ "real-cleanroom", "Quality team", "Batches inspected on arrival" ], [ "real-bulk", "Dispatch", "Loaded together, on time" ], [ "real-consult", "Support", "Answers within one working day" ], [ "real-delivery", "Delivery", "Signed for at your door" ], [ "real-lab", "Lab partners", "Certified makers only" ], [ "real-reception", "Clinics we serve", "From front desk to ward" ] ];
    const tile = ([v, a, b]) => '<figure class="pm-tile"><video muted playsinline loop preload="none" poster="assets/images/' + v + '-poster.webp" data-src="assets/images/' + v + '.mp4"></video><figcaption><b>' + a + "</b><span>" + b + "</span></figcaption></figure>";
    const sec = document.createElement("section");
    sec.className = "pm-team";
    sec.setAttribute("data-tone", "light");
    sec.setAttribute("aria-label", "The MedFaz team");
    sec.innerHTML = '<div class="pm-team-head wrap"><p class="pm-eb mono"><i></i>Our team</p><h2 class="pm-ttl">Real people behind <em>every order.</em></h2></div>' + '<div class="pm-rows" aria-hidden="true"><div class="pm-row" data-dir="1">' + C.concat(C).map(tile).join("") + '</div><div class="pm-row" data-dir="-1">' + C.slice(4).concat(C.slice(0, 4), C.slice(4), C.slice(0, 4)).map(tile).join("") + "</div></div>" + '<div class="pm-cta wrap"><a href="' + (page === "contact" ? "quote.html" : "contact.html") + '">' + (page === "contact" ? "Request a quotation" : "Talk to our team") + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>';
    foot.parentNode.insertBefore(sec, foot);
    const rows = $$(".pm-row", sec), vids = $$("video", sec);
    let off = 0, vel = 0, lastY = scrollY, on = false;
    new IntersectionObserver(es => {
      on = es[0].isIntersecting;
      vids.forEach(v => {
        if (on) {
          if (!v.src) v.src = v.dataset.src;
          if (!reduce) v.play().catch(() => {});
        } else v.pause();
      });
    }, {
      rootMargin: "200px"
    }).observe(sec);
    const tick = () => {
      requestAnimationFrame(tick);
      const y = scrollY, d = y - lastY;
      lastY = y;
      vel += (d - vel) * .1;
      if (!on) return;
      off += reduce ? 0 : .35 + Math.abs(vel) * .25;
      rows.forEach(r => {
        const w = r.scrollWidth / 2, x = (off * +r.dataset.dir % w + w) % w;
        r.style.transform = "translate3d(" + -x + "px,0,0) skewX(" + Math.max(-3, Math.min(3, -vel * .12)) + "deg)";
      });
    };
    requestAnimationFrame(tick);
  }
  if (!reduce) {
    const hs = $$(".split");
    const hio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      hio.unobserve(e.target);
      setTimeout(() => {
        const w = $$(".sl > *", e.target);
        if (window.gsap && w.length) gsap.to(w, {
          yPercent: 0,
          y: 0,
          opacity: 1,
          duration: .5,
          overwrite: "auto"
        });
      }, 900);
    }), {
      threshold: .3
    });
    hs.forEach(h => hio.observe(h));
  }
})();

(function() {
  const m = document.querySelector("main");
  if (!m) return;
  const skip = document.createElement("a");
  skip.className = "pm-skip";
  skip.textContent = "Skip to content";
  if (!m.id) m.id = "main";
  skip.href = "#" + m.id;
  document.body.insertBefore(skip, document.body.firstChild);
})();

(function() {
  const btn = document.getElementById("searchOpen");
  if (!btn) return;
  addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      btn.click();
    }
  });
})();