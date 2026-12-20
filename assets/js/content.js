const ARTICLES = [ {
  slug: "stocking-a-clinic",
  tag: "Guides",
  mins: 6,
  img: "cat-diagnostics.jpg",
  title: "Stocking a new clinic: the first-month checklist",
  lede: "What a small clinic needs on day one, what can wait, and how to avoid paying for stock that expires on the shelf.",
  body: [ [ "Start with what you do every day", "List the procedures your clinic will actually run in its first month, then work backwards to the devices and consumables each one needs. A general practice needs reliable diagnostics first: a stethoscope, a BP monitor, thermometers and a pulse oximeter." ], [ "Order consumables in small, regular batches", "Gloves, masks, syringes and dressings are cheaper in bulk, but expiry dates matter. Order what you will use in four to six weeks and set a reorder point, so you are never out and never overstocked." ], [ "Keep sterile and general stock apart", "Sterile items should be stored away from general stock, off the floor and away from moisture. Label shelves by type so anyone on the team can restock quickly." ], [ "Ask for one quotation, not ten", "Send your full list to one supplier who can cover every category. You get one invoice, one delivery and one person to call." ] ]
}, {
  slug: "choosing-a-bp-monitor",
  tag: "Products",
  mins: 4,
  img: "p-bp-monitor.webp",
  title: "Choosing a BP monitor for your practice",
  lede: "Upper arm or wrist, cuff sizes, and the small details that decide whether readings can be trusted.",
  body: [ [ "Upper arm is the standard", "For clinical use, upper-arm monitors are generally preferred because they are less sensitive to arm position than wrist models." ], [ "Cuff size matters", "A cuff that is too small or too large gives misleading readings. Keep at least one larger cuff for patients who need it." ], [ "Think about who uses it", "In a busy clinic, a clear display and simple controls save time. For home care, choose a model the patient can use alone." ] ]
}, {
  slug: "gloves-and-masks",
  tag: "Protection",
  mins: 5,
  img: "cat-protection.jpg",
  title: "Gloves and masks: what to keep in stock",
  lede: "Nitrile, latex or vinyl; surgical masks or respirators. A plain-language guide to protective wear.",
  body: [ [ "Nitrile gloves suit most settings", "Nitrile gloves are latex-free, which avoids latex allergy problems for staff and patients, and they resist punctures well." ], [ "Know when a respirator is needed", "Surgical masks protect patients from the wearer. Respirators such as N95 filter what the wearer breathes in and need a good fit to work." ], [ "Keep sizes in balance", "Track which glove sizes run out first and order to match. Running out of one size is the most common protective-wear shortage." ] ]
}, {
  slug: "home-care-basics",
  tag: "Home care",
  mins: 4,
  img: "cat-mobility.jpg",
  title: "Caring at home: the basics families ask about",
  lede: "From a first aid kit to a wheelchair, what helps when someone is recovering at home.",
  body: [ [ "Start with a good first aid kit", "A well-stocked kit covers small cuts, burns and sprains, and tells you quickly what is running low." ], [ "Measure, then record", "A thermometer, a pulse oximeter and a BP monitor let families keep simple records to share with the doctor." ], [ "Make moving around safe", "A wheelchair or walker of the right size makes the home safer. Check door widths and remove loose rugs." ] ]
} ];

MedPage.init = function() {
  const page = document.body.dataset.page || "";
  const deptName = d => (DEPTS.find(x => x.id === d) || {}).name || "";
  const card = p => `\n    <article class="pd-card dp-card">\n      <a class="pd-card-img" href="product.html?id=${encodeURIComponent(p.id)}">${p.tag ? `<span class="ptag">${p.tag}</span>` : ""}<img src="${IMG + p.img}" alt="${p.name}" loading="lazy"></a>\n      <p class="mono">${deptName(p.dept)}</p><h3><a href="product.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3><p class="pd-card-line">${p.line || ""}</p>\n      <div class="dp-card-row"><a class="pd-card-go" href="product.html?id=${encodeURIComponent(p.id)}">View product <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>\n      <button type="button" class="dp-add" data-add="${p.id}" aria-label="Add ${p.name} to cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.6l2.3 10.4a1.6 1.6 0 001.6 1.3h8.4a1.6 1.6 0 001.6-1.2L21 8H6"/><circle cx="9.6" cy="19.6" r="1.4"/><circle cx="17" cy="19.6" r="1.4"/></svg></button></div>\n    </article>`;
  const addQ = id => {
    cart.set(id, (cart.get(id) || 0) + 1);
    saveCart();
    renderCart();
    say(`${(products.find(p => p.id === id) || {}).name} added to your quote.`);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (b) addQ(b.dataset.add);
  });
  $$("[data-open-cart]").forEach(b => b.addEventListener("click", () => $("#cartOpen").click()));
  const gh = $("#ghCanvas");
  if (gh && window.GlassHero) GlassHero(gh, gh.dataset.shape);
  if (hasGsap && !reduce) {
    gsap.from(".ch-text > *", {
      y: 50,
      opacity: 0,
      duration: 1.4,
      stagger: .08,
      ease: "expo.out",
      delay: .15
    });
    gsap.fromTo(".ch-art", {
      opacity: 0,
      scale: .9
    }, {
      opacity: 1,
      scale: 1,
      duration: 2,
      ease: "expo.out",
      delay: .2
    });
    if ($(".ch-big")) gsap.to(".ch-big", {
      xPercent: -14,
      ease: "none",
      scrollTrigger: {
        trigger: ".ch",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
    $$(".cs-cards, .cs-stats, .rail").forEach(g => gsap.from(g.children, {
      y: 70,
      opacity: 0,
      rotateX: 10,
      transformPerspective: 1200,
      duration: 1.3,
      stagger: .07,
      ease: "expo.out",
      scrollTrigger: {
        trigger: g,
        start: "top 86%"
      }
    }));
    $$(".cs-steps").forEach(s => {
      const line = $(".line", s);
      const vertical = window.matchMedia("(max-width: 899px)").matches;
      if (line) gsap.fromTo(line, vertical ? {
        height: 0
      } : {
        width: 0
      }, {
        ...vertical ? {
          height: "100%"
        } : {
          width: "100%"
        },
        ease: "none",
        scrollTrigger: {
          trigger: s,
          start: "top 75%",
          end: "bottom 55%",
          scrub: true
        }
      });
      gsap.from($$(".cs-step", s), {
        y: 40,
        opacity: 0,
        duration: 1.1,
        stagger: .12,
        ease: "expo.out",
        scrollTrigger: {
          trigger: s,
          start: "top 80%"
        }
      });
    });
    $$(".cs-list li, .ctable-wrap, .cform, .lg-body section, .acc-list .faq").forEach(el => gsap.from(el, {
      y: 30,
      opacity: 0,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: {
        trigger: el,
        start: "top 92%"
      }
    }));
    if ($(".cs-cta-card")) gsap.fromTo(".cs-cta-card", {
      clipPath: "inset(8% 6% 8% 6% round 60px)"
    }, {
      clipPath: "inset(0% 0% 0% 0% round 36px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".cs-cta",
        start: "top 95%",
        end: "top 35%",
        scrub: true
      }
    });
    $$(".cs-cta-card svg.ecg path").forEach(p => {
      const L = p.getTotalLength();
      gsap.fromTo(p, {
        strokeDasharray: L,
        strokeDashoffset: L
      }, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".cs-cta",
          start: "top 80%",
          end: "top 20%",
          scrub: true
        }
      });
    });
  }
  $$("[data-to]").forEach(el => {
    const to = parseFloat(el.dataset.to), suf = el.dataset.suf || "";
    if (!hasGsap || reduce) {
      el.textContent = to + suf;
      return;
    }
    const o = {
      v: 0
    };
    gsap.to(o, {
      v: to,
      duration: 2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%"
      },
      onUpdate: () => {
        el.textContent = Math.round(o.v) + suf;
      }
    });
  });
  $$("[data-rail]").forEach(r => {
    r.innerHTML = r.dataset.rail.split(",").map(id => products.find(p => p.id === id)).filter(Boolean).map(card).join("");
  });
  $$(".faq").forEach(d => {
    const s = $("summary", d), a = $(".faq-a", d);
    s.addEventListener("click", e => {
      e.preventDefault();
      const open = !d.open;
      $$(".faq").forEach(o => {
        if (o !== d && o.open) {
          o.open = false;
        }
      });
      if (open) {
        d.open = true;
        if (hasGsap) gsap.fromTo(a, {
          height: 0
        }, {
          height: "auto",
          duration: .6,
          ease: "expo.out"
        });
      } else d.open = false;
    });
  });
  const accSearch = $("#accSearch");
  if (accSearch) {
    const items = $$(".acc-list .faq"), none = $("#accNone");
    let topic = "all";
    const apply = () => {
      const q = accSearch.value.trim().toLowerCase();
      let n = 0;
      items.forEach(d => {
        const s = $("summary span", d);
        if (!s.dataset.t) s.dataset.t = s.textContent;
        const okT = topic === "all" || d.dataset.topic === topic, txt = d.textContent.toLowerCase(), okQ = !q || txt.includes(q);
        d.hidden = !(okT && okQ);
        if (!d.hidden) n++;
        s.innerHTML = q && okQ ? s.dataset.t.replace(new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>") : s.dataset.t;
      });
      none.hidden = n > 0;
    };
    accSearch.addEventListener("input", apply);
    $$(".acc-tabs button").forEach(b => b.addEventListener("click", () => {
      topic = b.dataset.topic;
      $$(".acc-tabs button").forEach(x => x.classList.toggle("on", x === b));
      apply();
    }));
  }
  const toc = $$(".lg-toc a");
  if (toc.length) {
    const secs = toc.map(a => $(a.getAttribute("href")));
    const spy = () => {
      let i = 0;
      secs.forEach((s, j) => {
        if (s && s.getBoundingClientRect().top < 160) i = j;
      });
      toc.forEach((a, j) => a.classList.toggle("on", j === i));
    };
    window.addEventListener("scroll", spy, {
      passive: true
    });
    spy();
  }
  $$("form[data-form]").forEach(form => {
    const rules = {
      tel: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")),
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
    };
    const check = el => {
      if (!el.required && !el.value) return true;
      const ok = el.value.trim().length > 1 && (!rules[el.type] || rules[el.type](el.value));
      const f = el.closest(".fld");
      if (f) f.classList.toggle("bad", !ok);
      return ok;
    };
    $$("select", form).forEach(el => el.addEventListener("change", () => el.closest(".fld").classList.add("has")));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const bad = $$("input, select, textarea", form).filter(el => el.required && !check(el));
      if (bad.length) {
        bad[0].focus();
        if (hasGsap) gsap.fromTo(form, {
          x: -10
        }, {
          x: 0,
          duration: .6,
          ease: "elastic.out(1, .3)"
        });
        return;
      }
      form.classList.add("sent");
      say(form.dataset.form);
      if (hasGsap && !reduce) gsap.from($(".done", form), {
        y: 20,
        opacity: 0,
        duration: .9,
        ease: "expo.out"
      });
    });
  });
  if (page === "offers") {
    const deals = products.filter(p => p.tag);
    $("#offerGrid").innerHTML = deals.map(card).join("");
    if (window.OffersParticles) OffersParticles($("#ofHero"), $("#ofParticles"));
    if (hasGsap && !reduce) {
      gsap.from(".of-title > span", {
        yPercent: 110,
        opacity: 0,
        duration: 1.6,
        stagger: .12,
        ease: "expo.out",
        delay: .4
      });
      gsap.from(".of-eye, .of-lede, .of-hero-ui .ch-ctas", {
        y: 30,
        opacity: 0,
        duration: 1.3,
        stagger: .1,
        ease: "expo.out",
        delay: .7
      });
      gsap.to(".of-hero-ui", {
        opacity: 0,
        y: -80,
        filter: "blur(10px)",
        ease: "none",
        scrollTrigger: {
          trigger: "#ofHero",
          start: "top top",
          end: () => "+=" + innerHeight * .9,
          scrub: true
        }
      });
    }
    const SPOT = [ {
      id: "bp",
      file: "assets/models/bp_monitor.glb",
      size: 2.1
    }, {
      id: "stethoscope",
      file: "assets/models/stethoscope.glb",
      size: 2
    }, {
      id: "pulse-oximeter",
      file: "assets/models/pulse_oximeter.glb",
      size: 1.7
    } ].map(x => Object.assign(x, {
      p: products.find(q => q.id === x.id)
    })).filter(x => x.p).map(x => Object.assign(x, {
      tag: x.p.tag
    }));
    $("#ofT").textContent = String(SPOT.length).padStart(2, "0");
    $("#ofRail").innerHTML = SPOT.map((x, i) => `<li><span class="mono">0${i + 1}</span><b>${x.p.name}</b></li>`).join("");
    let si = 0;
    const fill = i => {
      const x = SPOT[i].p;
      $("#ofDept").textContent = deptName(x.dept);
      $("#ofN").textContent = String(i + 1).padStart(2, "0");
      $("#ofTag").textContent = x.tag;
      $("#ofName").textContent = x.name;
      $("#ofLine").textContent = x.line || "";
      $("#ofDesc").textContent = x.desc || "";
      $("#ofView").href = "product.html?id=" + encodeURIComponent(x.id);
      $$("#ofRail li").forEach((li, j) => {
        li.classList.toggle("on", j === i);
        li.classList.toggle("done", j < i);
      });
    };
    fill(0);
    const onIndex = i => {
      if (i === si) return;
      const dir = i > si ? 1 : -1;
      si = i;
      const parts = $$("#ofCopy > *");
      if (!hasGsap || reduce) {
        fill(i);
        return;
      }
      gsap.timeline().to(parts, {
        y: -20 * dir,
        opacity: 0,
        filter: "blur(6px)",
        duration: .3,
        stagger: .03,
        ease: "power2.in"
      }).add(() => fill(i)).fromTo(parts, {
        y: 26 * dir,
        opacity: 0,
        filter: "blur(6px)"
      }, {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: .9,
        stagger: .06,
        ease: "expo.out"
      });
    };
    if (window.OfferSpotlight) OfferSpotlight($("#ofSpot"), $("#ofSpotCanvas"), SPOT, onIndex);
    $("#ofAdd").addEventListener("click", () => addQ(SPOT[si].id));
    const BUNDLES = [ {
      name: "Clinic starter",
      note: "The diagnostics every new practice needs on day one.",
      ids: [ "stethoscope", "bp", "thermo", "pulse-oximeter" ]
    }, {
      name: "Infection control",
      note: "Protective wear for wards, clinics and front desks.",
      ids: [ "n95", "masks", "nitrile-gloves" ]
    }, {
      name: "Ward restock",
      note: "Everyday consumables and a first aid kit for each ward.",
      ids: [ "syringe", "ward-care", "firstaid" ]
    } ];
    $("#ofBundles").innerHTML = BUNDLES.map((b, i) => {
      const ps = b.ids.map(id => products.find(p => p.id === id)).filter(Boolean);
      return `<article class="of-bundle"><span class="mono">0${i + 1} · ${ps.length} products</span><h3>${b.name}</h3><p>${b.note}</p>\n        <div class="of-stack">${ps.map((p, k) => `<img src="${IMG + p.img}" alt="${p.name}" style="--k:${k}" loading="lazy">`).join("")}</div>\n        <ul>${ps.map(p => `<li>${p.name}</li>`).join("")}</ul>\n        <button type="button" class="btn btn-ink" data-bundle="${b.ids.join(",")}">Add bundle to quote</button></article>`;
    }).join("");
    $("#ofBundles").addEventListener("click", e => {
      const b = e.target.closest("[data-bundle]");
      if (!b) return;
      b.dataset.bundle.split(",").forEach(id => {
        if (products.some(p => p.id === id)) cart.set(id, (cart.get(id) || 0) + 1);
      });
      saveCart();
      renderCart();
      say("Bundle added to your quote.");
      if (hasGsap) gsap.fromTo(b, {
        scale: .92
      }, {
        scale: 1,
        duration: .6,
        ease: "back.out(3)"
      });
    });
    if (hasGsap && !reduce) {
      gsap.from(".of-bundle", {
        y: 80,
        opacity: 0,
        rotateX: 14,
        transformPerspective: 1200,
        duration: 1.4,
        stagger: .1,
        ease: "expo.out",
        scrollTrigger: {
          trigger: "#ofBundles",
          start: "top 85%"
        }
      });
      $$(".of-bundle").forEach(card => {
        card.addEventListener("pointermove", e => {
          const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          card.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
          card.style.setProperty("--mx", (x + .5) * 100 + "%");
          card.style.setProperty("--my", (y + .5) * 100 + "%");
        });
        card.addEventListener("pointerleave", () => {
          card.style.transform = "";
        });
      });
    }
    const tiers = $$("#ofTiers li");
    const vs = $("#ofVol"), cap = $("#ofVcap"), vf = $(".of-vframe");
    if (vs) {
      let cur = -1;
      const up = () => {
        const r = vs.getBoundingClientRect(), p = Math.max(0, Math.min(.999, -r.top / Math.max(1, r.height - innerHeight))), st = Math.floor(p * 3);
        if (vf) vf.style.setProperty("--vp", p.toFixed(3));
        if (st !== cur) {
          cur = st;
          tiers.forEach((li, j) => li.classList.toggle("on", j === st));
          if (cap && tiers[st]) cap.textContent = tiers[st].querySelector("b").textContent;
        }
      };
      addEventListener("scroll", up, {
        passive: true
      });
      up();
    }
  }
  if (page === "bulk") {
    const chs = $$(".bk-ch"), dots = $$("#bkDots li"), NAMES = [ "MedFaz · Bulk supply", "Your list · 36 cartons", "Checked · Item by item", "Packed · By category", "Delivered · On schedule" ];
    let on = 0;
    const show = i => {
      if (i === on) return;
      const prev = chs[on], next = chs[i], dir = i > on ? 1 : -1;
      on = i;
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      $("#bkName").textContent = NAMES[i] || "";
      if (!hasGsap || reduce) {
        chs.forEach(c => c.classList.toggle("is-on", c === next));
        return;
      }
      gsap.killTweensOf([ prev, next, ...$$(".bk-l > span, .bk-lede, .bk-num, .ch-ctas, .eyebrow", prev), ...$$(".bk-l > span, .bk-lede, .bk-num, .ch-ctas, .eyebrow", next) ]);
      gsap.to($$(".bk-l > span", prev), {
        yPercent: -110 * dir,
        duration: .6,
        stagger: .05,
        ease: "power3.in"
      });
      gsap.to($$(".bk-lede, .bk-num, .ch-ctas, .eyebrow", prev), {
        opacity: 0,
        y: -20 * dir,
        duration: .4,
        ease: "power2.in",
        onComplete: () => prev.classList.remove("is-on")
      });
      next.classList.add("is-on");
      gsap.fromTo($$(".bk-l > span", next), {
        yPercent: 110 * dir
      }, {
        yPercent: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .3
      });
      gsap.fromTo($$(".bk-lede, .bk-num, .ch-ctas, .eyebrow", next), {
        opacity: 0,
        y: 24 * dir
      }, {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: .06,
        ease: "expo.out",
        delay: .45
      });
    };
    if (window.BulkFilm) BulkFilm($("#bkFilm"), $("#bkVideo"), show);
    if (hasGsap && !reduce) {
      gsap.from(".bk-ch.is-on .bk-l > span", {
        yPercent: 110,
        duration: 1.5,
        stagger: .1,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".bk-ch.is-on .eyebrow, .bk-ch.is-on .bk-lede, .bk-ch.is-on .ch-ctas, .bk-foot", {
        y: 30,
        opacity: 0,
        duration: 1.2,
        stagger: .08,
        ease: "expo.out",
        delay: .6
      });
      gsap.fromTo(".bk-word", {
        xPercent: 4
      }, {
        xPercent: -18,
        ease: "none",
        scrollTrigger: {
          trigger: "#bkFilm",
          start: "top top",
          end: "bottom bottom",
          scrub: true
        }
      });
      gsap.from(".bk-who-card", {
        y: 70,
        opacity: 0,
        duration: 1.2,
        stagger: .08,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ".bk-who-grid",
          start: "top 85%"
        }
      });
      gsap.from(".bk-plan", {
        y: 70,
        opacity: 0,
        duration: 1.2,
        stagger: .1,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ".bk-plan-grid",
          start: "top 85%"
        }
      });
    }
    const rings = $$(".bk-ring");
    const fillRings = () => rings.forEach(r => {
      const n = +getComputedStyle(r).getPropertyValue("--n");
      $(".arc", r).style.strokeDashoffset = 314 - 314 * Math.min(1, n / 52);
    });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) {
          fillRings();
          io.disconnect();
        }
      }, {
        threshold: .3
      });
      if (rings[0]) io.observe(rings[0].closest(".bk-plan-grid"));
    } else fillRings();
    const COLS = [ "#0b4f9e", "#2f74e6", "#0fa596", "#1b6fd1", "#5aa7e6", "#14b8a6" ];
    const qty = categories.map(() => 0);
    $("#bkRows").innerHTML = categories.map((c, i) => `\n      <div class="bk-row" data-i="${i}"><img src="${IMG + c.img}" alt="" loading="lazy">\n        <div><b><span class="sw" style="background:${COLS[i % COLS.length]}"></span>${c.name}</b><small>${c.items.slice(0, 3).join(", ")}</small></div>\n        <div class="bk-step"><button type="button" data-d="-1" aria-label="Fewer ${c.name} cartons"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><output aria-label="${c.name} cartons">0</output><button type="button" data-d="1" aria-label="More ${c.name} cartons"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>\n      </div>`).join("");
    const pallet = $("#bkPallet");
    const render = () => {
      const total = qty.reduce((a, b) => a + b, 0);
      $("#bkTotal").textContent = total;
      $("#bkPallets").textContent = total ? Math.max(1, Math.ceil(total / 36)) : 0;
      $("#bkPlan").textContent = !total ? "Choose products" : total >= 60 ? "Every week" : total >= 12 ? "Every month" : "One order";
      $("#bkUse").disabled = !total;
      const cells = [];
      qty.forEach((q, i) => {
        for (let k = 0; k < q; k++) cells.push(COLS[i % COLS.length]);
      });
      const show = cells.slice(0, 96);
      const had = pallet.children.length;
      pallet.innerHTML = show.map(c => `<i style="--c:${c}"></i>`).join("");
      if (hasGsap && !reduce && show.length > had) gsap.from([ ...pallet.children ].slice(had), {
        y: -26,
        opacity: 0,
        duration: .6,
        stagger: .02,
        ease: "back.out(2)"
      });
      $$(".bk-row").forEach((r, i) => {
        r.classList.toggle("has", qty[i] > 0);
        $("output", r).textContent = qty[i];
      });
    };
    $("#bkRows").addEventListener("click", e => {
      const b = e.target.closest("[data-d]");
      if (!b) return;
      const i = +b.closest(".bk-row").dataset.i;
      qty[i] = Math.max(0, Math.min(99, qty[i] + +b.dataset.d * (qty[i] >= 10 && +b.dataset.d > 0 ? 5 : 1)));
      render();
    });
    render();
    $("#bkUse").addEventListener("click", () => {
      const lines = categories.map((c, i) => qty[i] ? `${c.name}: ${qty[i]} cartons a month` : "").filter(Boolean);
      const ta = $("#bList");
      ta.value = lines.join("\n");
      ta.dispatchEvent(new Event("input"));
      const plan = $("#bType");
      const want = $("#bkPlan").textContent;
      [ ...plan.options ].forEach(o => {
        if (o.text === want) plan.value = o.text;
      });
      plan.closest(".fld").classList.add("has");
      $("#bkForm").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      say("Your list is ready in the form below.");
    });
  }
  if (page === "search") {
    filmText("#srFilm", "#srVideo", "#srDots", "#srName", [ "MedFaz · Search", "One word · Is enough", "Every match · In focus" ], [ .3, .68 ]);
    const input = $("#sq"), input2 = $("#sq2"), out = $("#sres"), count = $("#scount"), chips = $("#srChips");
    const q0 = new URLSearchParams(location.search).get("q") || (location.hash.match(/q=([^&]+)/) || [])[1] || "";
    input.value = input2.value = decodeURIComponent(q0);
    let dept = "";
    const depts = [ ...new Set(products.map(p => p.dept)) ];
    chips.innerHTML = '<button type="button" class="on" data-d="">All</button>' + depts.map(d => `<button type="button" data-d="${d}">${deptName(d)}</button>`).join("");
    const mark = (text, words) => words.reduce((t, w) => t.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"), text);
    const run = () => {
      const q = input.value.trim(), words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hit = p => words.every(w => (p.name + " " + p.line + " " + deptName(p.dept) + " " + (p.desc || "")).toLowerCase().includes(w));
      const res = products.filter(p => (!words.length || hit(p)) && (!dept || p.dept === dept));
      out.innerHTML = res.map(p => card(p).replace('<article class="pd-card dp-card">', '<article class="pd-card dp-card wl-card sr-card">').replace(`">${p.name}</a></h3>`, `">${words.length ? mark(p.name, words) : p.name}</a></h3>`)).join("");
      $("#srNone").hidden = res.length > 0;
      $("#srHead").innerHTML = words.length ? `Results for <em>“${q.replace(/[<>&]/g, "")}”</em>` : "All <em>products</em>";
      count.textContent = `${res.length} product${res.length === 1 ? "" : "s"}`;
      if (hasGsap && !reduce) gsap.fromTo("#sres > *", {
        y: 30,
        opacity: 0
      }, {
        y: 0,
        opacity: 1,
        duration: .8,
        stagger: .04,
        ease: "expo.out"
      });
    };
    const toRes = () => go("#srRes");
    input.addEventListener("input", () => {
      input2.value = input.value;
      run();
    });
    input2.addEventListener("input", () => {
      input.value = input2.value;
      run();
    });
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        toRes();
      }
    });
    $("#srGo").addEventListener("click", toRes);
    $$(".s-try button").forEach(b => b.addEventListener("click", () => {
      input.value = input2.value = b.textContent;
      run();
      toRes();
    }));
    chips.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      dept = b.dataset.d;
      $$("button", chips).forEach(x => x.classList.toggle("on", x === b));
      run();
    });
    run();
    if (q0) setTimeout(toRes, 600);
  }
  if (page === "compare") {
    filmText("#cpFilm", "#cpVideo", "#cpDots", "#cpName", [ "MedFaz · Compare", "Step 1 · Choose", "Step 2 · Compare", "Step 3 · Decide" ], [ .2, .48, .76 ]);
    const sel = $$(".cmp-sel select"), diff = $("#cmpDiff");
    const opts = '<option value="">Choose a product</option>' + products.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
    sel.forEach((s, i) => {
      s.innerHTML = opts;
      s.value = [ "thermo", "ir", "bp" ][i] || "";
    });
    const draw = () => {
      const ps = sel.map(s => products.find(p => p.id === s.value)).filter(Boolean);
      const keys = [ ...new Set(ps.flatMap(p => (p.specs || []).map(s => s[0]))) ];
      const val = (p, k) => ((p.specs || []).find(s => s[0] === k) || [ , "—" ])[1];
      const rows = [ [ "Category", ps.map(p => deptName(p.dept)) ], [ "In short", ps.map(p => p.line || "") ], ...keys.map(k => [ k, ps.map(p => val(p, k)) ]) ];
      const same = r => r[1].every(v => v === r[1][0]);
      const shown = rows.filter(r => !(diff.checked && ps.length > 1 && same(r)));
      $("#cmpTable").innerHTML = ps.length ? `<thead><tr><th></th>${ps.map(p => `<th><a class="cp-prod" href="product.html?id=${encodeURIComponent(p.id)}"><span class="cp-pic"><img src="${IMG + p.img}" alt=""></span><b>${p.name}</b></a></th>`).join("")}</tr></thead><tbody>\n        ${shown.map(r => `<tr class="${ps.length > 1 && !same(r) ? "is-diff" : ""}"><td>${r[0]}</td>${r[1].map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}\n        <tr class="cp-act"><td></td>${ps.map(p => `<td><button type="button" class="btn btn-ink btn-sm" data-add="${p.id}">Add to quote</button></td>`).join("")}</tr></tbody>` : '<tbody><tr><td class="cp-none">Choose at least one product above to start comparing.</td></tr></tbody>';
      if (hasGsap && !reduce) gsap.from("#cmpTable tr", {
        opacity: 0,
        y: 14,
        duration: .6,
        stagger: .03,
        ease: "expo.out"
      });
    };
    sel.forEach(s => s.addEventListener("change", draw));
    diff.addEventListener("change", draw);
    draw();
  }
  function filmText(film, video, dotsSel, nameSel, NAMES, cuts) {
    const chs = $$(".bk-ch"), dots = $$(dotsSel + " li");
    let on = 0;
    const show = i => {
      if (i === on) return;
      const prev = chs[on], next = chs[i], dir = i > on ? 1 : -1;
      on = i;
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      $(nameSel).textContent = NAMES[i] || "";
      if (!hasGsap || reduce) {
        chs.forEach(c => c.classList.toggle("is-on", c === next));
        return;
      }
      const parts = ".bk-lede, .bk-num, .ch-ctas, .eyebrow, .s-box, .s-try";
      gsap.killTweensOf([ prev, next, ...$$(".bk-l > span, " + parts, prev), ...$$(".bk-l > span, " + parts, next) ]);
      gsap.to($$(".bk-l > span", prev), {
        yPercent: -110 * dir,
        duration: .6,
        stagger: .05,
        ease: "power3.in"
      });
      gsap.to($$(parts, prev), {
        opacity: 0,
        y: -20 * dir,
        duration: .4,
        ease: "power2.in",
        onComplete: () => prev.classList.remove("is-on")
      });
      next.classList.add("is-on");
      gsap.fromTo($$(".bk-l > span", next), {
        yPercent: 110 * dir
      }, {
        yPercent: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .3
      });
      gsap.fromTo($$(parts, next), {
        opacity: 0,
        y: 24 * dir
      }, {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: .06,
        ease: "expo.out",
        delay: .45
      });
    };
    if (window.ScrollFilm) ScrollFilm($(film), $(video), show, cuts);
    if (hasGsap && !reduce) {
      gsap.from(".bk-ch.is-on .bk-l > span", {
        yPercent: 110,
        duration: 1.5,
        stagger: .1,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".bk-ch.is-on .eyebrow, .bk-ch.is-on .bk-lede, .bk-ch.is-on .ch-ctas, .bk-ch.is-on .s-box, .bk-ch.is-on .s-try, .bk-foot", {
        y: 30,
        opacity: 0,
        duration: 1.2,
        stagger: .08,
        ease: "expo.out",
        delay: .6
      });
    }
  }
  if (page === "hospitals") filmText("#hsFilm", "#hsVideo", "#hsDots", "#hsName", [ "MedFaz · For hospitals", "Department 1 · Wards and ICU", "Department 2 · Operating theatres", "Department 3 · Laboratory", "Department 4 · Infection control" ], [ .18, .38, .56, .76 ]);
  if (page === "clinics") filmText("#clFilm", "#clVideo", "#clDots", "#clName", [ "MedFaz · For clinics", "Need 1 · Diagnostics", "Need 2 · Consumables", "Need 3 · First aid" ], [ .2, .44, .72 ]);
  if (page === "homecare") filmText("#hcFilm", "#hcVideo", "#hcDots", "#hcName", [ "MedFaz · Home care", "Scene 1 · Daily checks", "Scene 2 · Everyday needs", "Scene 3 · At your door" ], [ .26, .58, .8 ]);
  if (page === "partner") filmText("#ptFilm", "#ptVideo", "#ptDots", "#ptName", [ "MedFaz · Partners", "Scene 1 · One promise", "Scene 2 · In good hands", "Scene 3 · One network" ], [ .2, .5, .74 ]);
  if (page === "careers") filmText("#crFilm", "#crVideo", "#crDots", "#crName", [ "MedFaz · Careers", "Scene 1 · Every order", "Scene 2 · Every step", "Scene 3 · Next step" ], [ .2, .5, .8 ]);
  if (page === "insights") filmText("#inFilm", "#inVideo", "#inDots", "#inName", [ "MedFaz · Insights", "Scene 1 · Open a guide", "Scene 2 · Real work", "Scene 3 · Pick a topic" ], [ .2, .46, .74 ]);
  if (page === "help") filmText("#hpFilm", "#hpVideo", "#hpDots", "#hpName", [ "MedFaz · Help centre", "Scene 1 · Ask anything", "Scene 2 · Clear answers", "Scene 3 · Find your topic" ], [ .14, .4, .68 ]);
  if (page === "pharmacies") filmText("#phFilm", "#phVideo", "#phDots", "#phName", [ "MedFaz · For pharmacies", "Shelf 1 · Home-use devices", "Shelf 2 · Protective wear", "Shelf 3 · Checked and ready" ], [ .22, .48, .74 ]);
  if (page === "wishlist") {
    filmText("#wlFilm", "#wlVideo", "#wlDots", "#wlName", [ "MedFaz · Saved products", "Kept safe · Card by card", "Ready · When you are" ], [ .3, .7 ]);
    const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0112 8a3.9 3.9 0 017 2.4C19 15.6 12 20 12 20z"/></svg>';
    const read = () => {
      try {
        return JSON.parse(localStorage.getItem("medfaz-saved")) || [];
      } catch (e) {
        return [];
      }
    };
    const write = v => {
      try {
        localStorage.setItem("medfaz-saved", JSON.stringify(v));
      } catch (e) {
        return;
      }
    };
    const draw = pop => {
      const ids = read().filter((x, k, a) => a.indexOf(x) === k), ps = ids.map(id => products.find(p => p.id === id)).filter(Boolean);
      $("#wlGrid").innerHTML = ps.map(p => card(p).replace('<article class="pd-card dp-card">', `<article class="pd-card dp-card wl-card"><button type="button" class="wl-x" data-unsave="${p.id}" aria-label="Remove ${p.name} from your list">${HEART}</button>`)).join("");
      $("#wlEmpty").hidden = ps.length > 0;
      $("#wlBar").hidden = !ps.length;
      $("#wlCount").textContent = ps.length;
      $("#wlBarN").textContent = ps.length + (ps.length === 1 ? " product" : " products");
      const sug = products.filter(p => !ids.includes(p.id)).slice(0, 4);
      $("#wlSugg").innerHTML = sug.map(p => card(p).replace('<article class="pd-card dp-card">', `<article class="pd-card dp-card wl-card"><button type="button" class="wl-save" data-save="${p.id}" aria-label="Save ${p.name}">${HEART}<span>Save</span></button>`)).join("");
      $(".wl-sugg").hidden = !sug.length;
      if (pop && hasGsap && !reduce) gsap.from("#wlGrid .wl-card", {
        y: 40,
        opacity: 0,
        scale: .96,
        duration: .9,
        stagger: .06,
        ease: "expo.out"
      });
    };
    document.addEventListener("click", e => {
      const s = e.target.closest("[data-save]"), u = e.target.closest("[data-unsave]");
      if (s) {
        write(read().concat(s.dataset.save));
        say("Saved to your list.");
        draw(true);
      }
      if (u) {
        write(read().filter(x => x !== u.dataset.unsave));
        say("Removed from your list.");
        draw();
      }
    });
    $("#wlAll").addEventListener("click", () => {
      read().forEach(id => cart.set(id, (cart.get(id) || 0) + 1));
      saveCart();
      renderCart();
      say("All saved products added to your quote.");
    });
    $("#wlClear").addEventListener("click", () => {
      write([]);
      say("Your list is now empty.");
      draw();
    });
    draw(true);
  }
  if (page === "track") {
    filmText("#trFilm", "#trVideo", "#trDots", "#trName", [ "MedFaz · Track order", "Step 1 · Confirmed", "Step 2 · Checked and packed", "Step 3 · On the way", "Step 4 · Delivered" ], [ .17, .39, .6, .8 ]);
    $("#trackForm").addEventListener("submit", e => {
      e.preventDefault();
      const id = $("#tId"), ph = $("#tPhone");
      const okId = id.value.trim().length > 3, okPh = /^[6-9]\d{9}$/.test(ph.value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""));
      id.closest(".fld").classList.toggle("bad", !okId);
      ph.closest(".fld").classList.toggle("bad", !okPh);
      if (!okId || !okPh) return;
      $("#trackOut").hidden = false;
      $("#trackRef").textContent = id.value.trim().toUpperCase();
      go("#trackOut");
      if (hasGsap && !reduce) {
        gsap.from("#trackOut .cs-step", {
          y: 30,
          opacity: 0,
          duration: 1,
          stagger: .12,
          ease: "expo.out"
        });
        if (window.innerWidth < 900) gsap.fromTo("#trackOut .line", {
          height: 0
        }, {
          height: "62%",
          duration: 2,
          ease: "power3.inOut"
        }); else gsap.fromTo("#trackOut .line", {
          width: 0
        }, {
          width: "62%",
          duration: 2,
          ease: "power3.inOut"
        });
      }
    });
  }
  if (page === "insights") {
    const tags = [ "All", ...new Set(ARTICLES.map(a => a.tag)) ];
    $("#blogTabs").innerHTML = tags.map((t, i) => `<button type="button" data-topic="${t}"${i ? "" : ' class="on"'}>${t}</button>`).join("");
    const draw = t => {
      $("#blogGrid").innerHTML = ARTICLES.filter(a => t === "All" || a.tag === t).map((a, i) => `\n        <a class="post${i === 0 && t === "All" ? " post-big" : ""}" href="article.html?a=${a.slug}">\n          <div class="post-img"><img src="${IMG + a.img}" alt="" loading="lazy"></div>\n          <p class="mono">${a.tag} · ${a.mins} min read</p><h3>${a.title}</h3><p class="post-lede">${a.lede}</p>\n          <span class="pd-card-go">Read <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span></a>`).join("");
      if (hasGsap && !reduce) gsap.from(".post", {
        y: 50,
        opacity: 0,
        duration: 1.1,
        stagger: .07,
        ease: "expo.out"
      });
    };
    $("#blogTabs").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("#blogTabs button").forEach(x => x.classList.toggle("on", x === b));
      draw(b.dataset.topic);
    });
    draw("All");
  }
  if (page === "article") {
    const slug = new URLSearchParams(location.search).get("a") || (location.hash.match(/a=([\w-]+)/) || [])[1];
    const a = ARTICLES.find(x => x.slug === slug) || ARTICLES[0];
    document.title = `${a.title} | MedFaz Insights`;
    const ci = a.title.indexOf(":");
    $("#arTitle").innerHTML = ci > 0 ? `${a.title.slice(0, ci + 1)} <em>${a.title.slice(ci + 1).trim()}</em>` : a.title.replace(/(\S+\s\S+)$/, "<em>$1</em>");
    $("#arTag").textContent = a.tag;
    $("#arCrumb").textContent = a.tag;
    $("#arLede").textContent = a.lede;
    $("#arMins").textContent = `${a.mins} min read`;
    $("#arSecs").textContent = `${a.body.length} sections`;
    $("#arImg").src = IMG + a.img;
    $("#arChip1").textContent = `01 · ${a.body[0][0]}`;
    $("#arChip2").textContent = `${a.mins} min read`;
    $("#arBody").innerHTML = a.body.map(([h, p], i) => `<section id="s${i + 1}"><p class="ar2-n mono">${String(i + 1).padStart(2, "0")}</p><h2>${h}</h2><p>${p}</p>${i === 1 ? `<blockquote class="ar2-quote">${p.split(". ")[0].replace(/\.$/, "")}.</blockquote>` : ""}</section>`).join("");
    $("#arToc").innerHTML = a.body.map(([h], i) => `<li><a href="#s${i + 1}"><span class="mono">${String(i + 1).padStart(2, "0")}</span>${h}<i></i></a></li>`).join("");
    $("#arKeys").innerHTML = a.body.map(([h]) => `<li>${h}</li>`).join("");
    $("#arMore").innerHTML = ARTICLES.filter(x => x !== a).slice(0, 3).map(x => `<a class="post" href="article.html?a=${x.slug}"><div class="post-img"><img src="${IMG + x.img}" alt="" loading="lazy"></div><p class="mono">${x.tag} · ${x.mins} min read</p><h3>${x.title}</h3></a>`).join("");
    const bar = $("#arProgress"), ring = $("#arRing"), pct = $("#arPct"), C = 2 * Math.PI * 19, secs = $$("#arBody section"), links = $$("#arToc a");
    ring.style.strokeDasharray = C;
    const onScroll = () => {
      const b = $("#arBody").getBoundingClientRect(), p = Math.min(1, Math.max(0, (window.innerHeight * .4 - b.top) / b.height));
      bar.style.transform = `scaleX(${p})`;
      ring.style.strokeDashoffset = C * (1 - p);
      pct.textContent = Math.round(p * 100) + "%";
      document.body.classList.toggle("ar2-reading", b.top < window.innerHeight * .6 && b.bottom > 0);
      secs.forEach((s, i) => {
        const r = s.getBoundingClientRect(), f = Math.min(1, Math.max(0, (window.innerHeight * .45 - r.top) / r.height));
        links[i].style.setProperty("--f", f);
        links[i].classList.toggle("on", f > 0 && f < 1);
      });
      const fr = $("#arFrame");
      if (fr && !reduce) {
        const y = Math.min(1, window.scrollY / 600);
        fr.style.setProperty("--sy", y);
      }
    };
    window.addEventListener("scroll", onScroll, {
      passive: true
    });
    onScroll();
    const fr = $("#arFrame");
    if (fr && !reduce && matchMedia("(pointer:fine)").matches) fr.addEventListener("pointermove", e => {
      const r = fr.getBoundingClientRect();
      fr.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5).toFixed(3));
      fr.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    if (fr) fr.addEventListener("pointerleave", () => {
      fr.style.setProperty("--mx", 0);
      fr.style.setProperty("--my", 0);
    });
    $("#arCopy").addEventListener("click", () => {
      try {
        navigator.clipboard.writeText(location.href);
      } catch (e) {}
      $("#arCopy").textContent = "Link copied";
      setTimeout(() => {
        $("#arCopy").textContent = "Copy link";
      }, 1800);
    });
    $("#arPrint").addEventListener("click", () => window.print());
    if (hasGsap && !reduce) {
      gsap.from(".ar2-htext > *", {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: .08,
        ease: "expo.out"
      });
      gsap.from(".ar2-frame", {
        y: 80,
        rotateX: 18,
        opacity: 0,
        duration: 1.6,
        ease: "expo.out",
        delay: .15
      });
    }
  }
  if (page === "shipping") {
    const cv = $("#shClockV"), ck = $("#shClockK");
    const tick = () => {
      const n = new Date, d = n.getDay(), cut = new Date(n);
      cut.setHours(14, 0, 0, 0);
      if (d !== 0 && n < cut) {
        const m = Math.round((cut - n) / 6e4), h = Math.floor(m / 60);
        ck.textContent = "Order in the next";
        cv.textContent = (h ? h + " h " : "") + m % 60 + " min";
        $("#shClock").classList.add("is-open");
      } else {
        ck.textContent = "Next dispatch";
        cv.textContent = (d === 6 || d === 0 ? "Monday" : "Tomorrow") + ", before 2 pm";
        $("#shClock").classList.remove("is-open");
      }
    };
    tick();
    setInterval(tick, 3e4);
    const sec = $(".sh2-journey"), track = $("#shTrack"), line = $("#shLine"), van = $("#shVan"), cards = $$(".sh2-card");
    const wide = () => window.innerWidth > 900 && !reduce;
    const size = () => {
      sec.style.height = wide() ? track.scrollWidth - window.innerWidth + window.innerHeight * 1.15 + "px" : "";
    };
    const run = () => {
      if (!wide()) {
        track.style.transform = "";
        return;
      }
      const r = sec.getBoundingClientRect(), max = sec.offsetHeight - window.innerHeight, p = Math.min(1, Math.max(0, -r.top / max));
      track.style.transform = `translate3d(${-p * (track.scrollWidth - window.innerWidth + 80)}px,0,0)`;
      line.style.transform = `scaleX(${p})`;
      van.style.left = p * 100 + "%";
      cards.forEach((c, i) => c.classList.toggle("on", p >= i / cards.length - .02));
    };
    size();
    run();
    window.addEventListener("resize", () => {
      size();
      run();
    });
    window.addEventListener("scroll", run, {
      passive: true
    });
    const stds = $$(".sh2-std");
    if (window.ShipParcel) ShipParcel($("#shParcel"), $("#shPack"), s => stds.forEach((x, i) => x.classList.toggle("on", i <= s))); else {
      const pk = $("#shPack");
      const up = () => {
        if (!pk) return;
        const r = pk.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
        stds.forEach((x, i) => x.classList.toggle("on", p >= i / stds.length - .02));
      };
      addEventListener("scroll", up, {
        passive: true
      });
      up();
    }
    if (hasGsap && !reduce) {
      gsap.from(".sh2-title span", {
        yPercent: 110,
        opacity: 0,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out"
      });
      gsap.from(".sh2-lede, .sh2-hin .ch-ctas, .sh2-clockrow", {
        y: 30,
        opacity: 0,
        duration: 1.2,
        stagger: .1,
        delay: .35,
        ease: "expo.out"
      });
    }
    const hero = $("#shHero"), caps = $$(".sh2-cap");
    if (window.ScrollFilm && hero && !reduce) ScrollFilm(hero, $("#shVideo"), c => {
      hero.dataset.ch = c;
      caps.forEach(x => x.classList.toggle("on", +x.dataset.c === c));
    }, [ .3, .55, .8 ]);
  }
  if (page === "returns") {
    const hero = $("#rtHero"), caps = $$(".rt-cap");
    if (window.ScrollFilm && hero && !reduce) ScrollFilm(hero, $("#rtVideo"), c => {
      caps.forEach(x => x.classList.toggle("on", +x.dataset.c === c));
    }, [ .38, .6, .82 ]); else hero.style.setProperty("--p", 1);
    const card = $("#rtCard"), qs = $$(".rt-q"), prog = $$(".rt-prog li"), res = $("#rtRes"), ans = {};
    const show = n => {
      qs.forEach(q => {
        q.hidden = +q.dataset.q !== n;
      });
      res.hidden = true;
      prog.forEach((p, i) => p.classList.toggle("on", i < n));
      card.classList.remove("is-ok", "is-no", "is-maybe");
      const q = qs[n - 1];
      if (q) {
        q.classList.remove("in");
        void q.offsetWidth;
        q.classList.add("in");
      }
    };
    const result = (kind, k, h, p) => {
      qs.forEach(q => {
        q.hidden = true;
      });
      prog.forEach(x => x.classList.add("on"));
      res.hidden = false;
      card.classList.remove("is-ok", "is-no", "is-maybe");
      card.classList.add("is-" + kind);
      $("#rtRk").textContent = k;
      $("#rtRh").textContent = h;
      $("#rtRp").textContent = p;
      res.classList.remove("in");
      void res.offsetWidth;
      res.classList.add("in");
      $("#rtGo").hidden = kind === "no";
    };
    card.addEventListener("click", e => {
      const b = e.target.closest("button[data-a]");
      if (!b) return;
      const n = +b.closest(".rt-q").dataset.q, a = b.dataset.a;
      ans[n] = a;
      if (n === 1) {
        if (a === "damaged" || a === "wrong") return result("ok", "Yes, we will put it right", a === "damaged" ? "Damaged items are always replaced." : "Wrong items are always replaced.", "Tell us as soon as possible after delivery" + (a === "damaged" ? ", with a photo of the item and the outer packaging." : ". We will collect it and send the right one."));
        return show(2);
      }
      if (n === 2) return show(3);
      if (n === 3) {
        if (a === "unopened") return result("ok", "Yes, it can be returned", "Unopened items can be returned.", "Send it back in its original, undamaged packaging within the return window shown on your invoice.");
        if (ans[2] === "device") return result("maybe", "Let us check", "Opened devices are checked case by case.", "Contact us with your order number and what is wrong, and our team will tell you the options.");
        return result("no", "Sorry, not this one", "Opened sterile and hygiene products cannot be returned.", "This protects every customer. If the product is faulty or damaged, contact us and we will help.");
      }
    });
    $("#rtAgain").addEventListener("click", () => show(1));
    const tl = $("#rtTl"), rail = $("#rtRail"), steps = $$(".rt-step");
    const onS = () => {
      const r = tl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (window.innerHeight * .6 - r.top) / r.height));
      rail.style.transform = `scaleY(${p})`;
      steps.forEach((s, i) => s.classList.toggle("on", p >= (i + .2) / steps.length));
    };
    window.addEventListener("scroll", onS, {
      passive: true
    });
    onS();
    const q = new URLSearchParams(location.search);
    if (q.get("order")) $("#rtOrder").value = q.get("order");
    if (hasGsap && !reduce) gsap.from(".rt-title span", {
      yPercent: 110,
      opacity: 0,
      duration: 1.4,
      stagger: .12,
      ease: "expo.out"
    });
  }
  if (page === "quality") {
    const hero = $("#qlHero"), cnt = $("#qlCount"), items = $$(".ql-hlist li");
    const setC = c => {
      cnt.textContent = c;
      items.forEach(x => x.classList.toggle("on", +x.dataset.c <= c));
      hero.classList.toggle("is-done", c >= 4);
    };
    if (window.ScrollFilm && hero && !reduce) ScrollFilm(hero, $("#qlVideo"), setC, [ .2, .42, .6, .78 ]); else setC(4);
    const tabs = $$("#qlTabs button"), panels = $$(".qv-p");
    const show = k => {
      tabs.forEach(b => b.classList.toggle("on", b.dataset.spot === k));
      panels.forEach(p => {
        p.hidden = p.dataset.p !== k;
        if (!p.hidden) {
          p.classList.remove("in");
          void p.offsetWidth;
          p.classList.add("in");
        }
      });
    };
    const viewer = window.QualityViewer ? QualityViewer($("#qlStage"), show) : null;
    tabs.forEach(b => b.addEventListener("click", () => {
      if (viewer) viewer.pick(b.dataset.spot); else show(b.dataset.spot);
    }));
    if (hasGsap && !reduce) gsap.from(".ql-title span", {
      yPercent: 110,
      opacity: 0,
      duration: 1.4,
      stagger: .12,
      ease: "expo.out"
    });
  }
  if (page === "privacy") {
    const hero = $("#pvHero"), caps = $$(".pv-ch");
    if (window.PrivacyField && hero) PrivacyField($("#pvStage"), hero, c => caps.forEach(x => x.classList.toggle("on", +x.dataset.c === c)));
    const tabs = $$("#pvTabs button"), panes = $$(".pv-pane");
    tabs.forEach(b => b.addEventListener("click", () => {
      tabs.forEach(x => x.classList.toggle("on", x === b));
      panes.forEach(p => {
        p.hidden = p.dataset.k !== b.dataset.k;
        if (!p.hidden) {
          p.classList.remove("in");
          void p.offsetWidth;
          p.classList.add("in");
        }
      });
    }));
    const secs = $$("#pvBody section"), links = $$("#pvToc a");
    const onS = () => secs.forEach((s, i) => {
      const r = s.getBoundingClientRect(), f = Math.min(1, Math.max(0, (window.innerHeight * .45 - r.top) / r.height));
      links[i].style.setProperty("--f", f);
      links[i].classList.toggle("on", f > 0 && f < 1);
    });
    window.addEventListener("scroll", onS, {
      passive: true
    });
    onS();
    if (hasGsap && !reduce) gsap.from(".pv-title span", {
      yPercent: 110,
      opacity: 0,
      duration: 1.4,
      stagger: .12,
      ease: "expo.out"
    });
  }
  if (page === "terms") {
    const hero = $("#tmHero"), st = $$(".tm-steps li");
    if (window.DocStage && hero) DocStage($("#tmDoc"), hero, c => st.forEach(x => x.classList.toggle("on", +x.dataset.c <= c + 1))); else st.forEach(x => x.classList.add("on"));
    addEventListener("scroll", () => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--p", Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))).toFixed(3));
    }, {
      passive: true
    });
    const tr = $("#tmTrack"), cards = $$(".tm-card"), dots = $$("#tmDots li");
    const idx = () => {
      let b = 0, d = 1e9;
      cards.forEach((c, i) => {
        const x = Math.abs(c.getBoundingClientRect().left - tr.getBoundingClientRect().left - 28);
        if (x < d) {
          d = x;
          b = i;
        }
      });
      return b;
    };
    const go = i => {
      const c = cards[Math.max(0, Math.min(cards.length - 1, i))];
      tr.scrollTo({
        left: c.offsetLeft - tr.offsetLeft - 28,
        behavior: reduce ? "auto" : "smooth"
      });
    };
    $("#tmPrev").addEventListener("click", () => go(idx() - 1));
    $("#tmNext").addEventListener("click", () => go(idx() + 1));
    tr.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(idx() + 1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(idx() - 1);
      }
    });
    tr.addEventListener("scroll", () => {
      const i = idx();
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      cards.forEach((c, j) => c.classList.toggle("on", j === i));
    }, {
      passive: true
    });
    cards[0].classList.add("on");
    const list = $("#tmList"), sw = $$(".tm-switch button");
    sw.forEach(b => b.addEventListener("click", () => {
      sw.forEach(x => x.classList.toggle("on", x === b));
      list.dataset.mode = b.dataset.m;
      $(".tm-switch").classList.toggle("is-full", b.dataset.m === "full");
    }));
    const ob = $("#tmOpen");
    ob.addEventListener("click", () => {
      const all = $$(".tm-item"), open = all.every(d => d.open);
      all.forEach(d => {
        d.open = !open;
      });
      ob.textContent = open ? "Open all" : "Close all";
    });
    $("#tmPrint").addEventListener("click", () => {
      list.dataset.mode = "full";
      $$(".tm-item").forEach(d => {
        d.open = true;
      });
      window.print();
    });
    if (hasGsap && !reduce) gsap.from(".tm-title span", {
      yPercent: 110,
      opacity: 0,
      duration: 1.4,
      stagger: .12,
      ease: "expo.out"
    });
  }
  if (page === "cart") {
    const list = $("#ctList"), grid = $("#ctGrid"), empty = $("#ctEmpty"), rail = $("#ctRail");
    const tags = p => [ "In stock", p.group === "Protection" ? "Sealed pack" : "Checked before dispatch" ].map(t => `<span>${t}</span>`).join("");
    let stage = null;
    const draw = () => {
      const rows = [ ...cart.entries() ].map(([id, q]) => [ products.find(x => x.id === id), q ]).filter(r => r[0]);
      const units = rows.reduce((s, r) => s + r[1], 0);
      list.innerHTML = rows.map(([p, q]) => `<li class="ct-item" data-id="${p.id}"><a class="ct-ph" href="product.html?id=${p.id}"><img src="${IMG + p.img}" alt="${p.name}"></a><div class="ct-info"><span class="mono">${p.group}</span><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p>${p.line}</p><div class="ct-tags">${tags(p)}</div></div><div class="ct-act"><div class="ct-qty"><button type="button" data-d="-1" aria-label="Decrease quantity">−</button><output>${q}</output><button type="button" data-d="1" aria-label="Increase quantity">+</button></div><button type="button" class="ct-rm">Remove</button></div></li>`).join("");
      grid.hidden = !rows.length;
      empty.hidden = !!rows.length;
      $("#ctCount").textContent = rows.length ? `(${units})` : "";
      $("#ctSub").textContent = rows.length ? `${rows.length} ${rows.length === 1 ? "product" : "products"}, ${units} ${units === 1 ? "unit" : "units"}. Review and continue.` : "Nothing here yet.";
      $("#sumLines").textContent = rows.length;
      $("#sumUnits").textContent = units;
      $("#ctGo").setAttribute("aria-disabled", rows.length ? "false" : "true");
      const inCart = new Set(rows.map(r => r[0].id));
      rail.innerHTML = products.filter(p => !inCart.has(p.id)).slice(0, 4).map(p => `<div class="ct-card"><a class="ct-ph" href="product.html?id=${p.id}"><img src="${IMG + p.img}" alt="${p.name}" loading="lazy"></a><b>${p.name}</b><small>${p.line}</small><button type="button" data-add="${p.id}">Add to cart</button></div>`).join("");
      stage && stage.set(rows.length ? rows.map(r => r[0]) : products.slice(0, 5));
    };
    const change = () => {
      saveCart();
      renderCart();
      draw();
    };
    list.addEventListener("click", e => {
      const li = e.target.closest(".ct-item");
      if (!li) return;
      const id = li.dataset.id, b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.d) {
        const q = cart.get(id) + +b.dataset.d;
        if (q <= 0) cart.delete(id); else cart.set(id, q);
        change();
      } else if (b.classList.contains("ct-rm")) {
        li.classList.add("out");
        setTimeout(() => {
          cart.delete(id);
          change();
          say("Removed from cart");
        }, 380);
      }
    });
    rail.addEventListener("click", e => {
      const b = e.target.closest("[data-add]");
      if (!b) return;
      cart.set(b.dataset.add, (cart.get(b.dataset.add) || 0) + 1);
      change();
      say("Added to cart");
    });
    stage = window.CartStage ? CartStage($("#ctStage")) : null;
    draw();
    if (window.gsap && !reduce) gsap.from(".ct-item, .ct-sum", {
      y: 40,
      opacity: 0,
      duration: .9,
      stagger: .08,
      ease: "power3.out",
      delay: .15
    });
  }
  if (page === "checkout") {
    const rows = [ ...cart.entries() ].map(([id, q]) => [ products.find(x => x.id === id), q ]).filter(r => r[0]);
    const form = $("#ckForm"), steps = $$(".ck-step", form), sec = $(".ck"), HINT = [ "Step 1 of 3 · Your details", "Step 2 of 3 · Delivery address", "Step 3 of 3 · Review and send" ];
    const units = rows.reduce((s, r) => s + r[1], 0);
    $("#ckUnits").textContent = units;
    $("#ckLines").textContent = rows.length;
    $("#ckItems").innerHTML = rows.length ? rows.map(([p, q]) => `<li>${p.name}<b>× ${q}</b></li>`).join("") : '<li>Your cart is empty. <a href="shop.html" style="color:#8ff0c8">Browse the shop</a></li>';
    const stage = window.CartStage ? CartStage($("#ckStage"), {
      ring: true
    }) : null;
    stage && stage.set(rows.length ? rows.map(r => r[0]) : products.slice(0, 5));
    const rules = {
      ckTel: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")),
      ckMail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      ckPin: v => /^[1-9]\d{5}$/.test(v.trim())
    };
    const ok = el => {
      let good = el.type === "checkbox" ? el.checked : !el.required && !el.value ? true : el.value.trim().length > 1 && (!rules[el.id] || rules[el.id](el.value));
      const f = el.closest(".ck-f, .ck-agree");
      f && f.classList.toggle("bad", !good);
      return good;
    };
    $$("input, select", form).forEach(el => el.addEventListener("input", () => {
      const f = el.closest(".ck-f, .ck-agree");
      f && f.classList.contains("bad") && ok(el);
    }));
    const val = id => ($("#" + id).value || "").trim(), esc = s => s.replace(/[&<>"]/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    }[c]));
    let cur = 0;
    const show = n => {
      cur = n;
      steps.forEach((s, i) => s.classList.toggle("on", i === n));
      $("#ckBar").style.width = (n + 1) / 3 * 100 + "%";
      $("#ckHint").textContent = HINT[n];
      stage && stage.step(n);
      if (n === 2) $("#ckRev").innerHTML = `<div><span class="mono">Contact</span><p>${esc(val("ckName"))}${val("ckOrg") ? "<br>" + esc(val("ckOrg")) : ""}<br>${esc(val("ckTel"))}<br>${esc(val("ckMail"))}</p><button type="button" data-go="0">Edit</button></div><div><span class="mono">Deliver to</span><p>${esc(val("ckAddr"))}<br>${esc(val("ckCity"))}, ${esc(val("ckState"))} ${esc(val("ckPin"))}<br>${esc(form.ckShip.value)}</p><button type="button" data-go="1">Edit</button></div>`;
      const top = sec.getBoundingClientRect().top + scrollY + (innerWidth < 980 ? $(".ck-right").offsetHeight - 20 : 0);
      if (scrollY > top + 40 || innerWidth < 980) window.lenis ? lenis.scrollTo(top, {
        duration: .8
      }) : scrollTo({
        top: top,
        behavior: "smooth"
      });
      const first = $("input, select", steps[n]);
      first && !("ontouchstart" in window) && setTimeout(() => first.focus({
        preventScroll: true
      }), 350);
    };
    const check = n => {
      const bad = $$("input, select", steps[n]).filter(el => (el.required || el.value) && !ok(el));
      if (bad.length) {
        bad[0].focus();
        if (hasGsap && !reduce) gsap.fromTo(steps[n], {
          x: -10
        }, {
          x: 0,
          duration: .6,
          ease: "elastic.out(1, .3)"
        });
      }
      return !bad.length;
    };
    form.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if ("next" in b.dataset) {
        if (check(cur)) show(cur + 1);
      } else if ("prev" in b.dataset) show(cur - 1); else if (b.dataset.go) show(+b.dataset.go);
    });
    form.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < 2) {
        e.preventDefault();
        if (check(cur)) show(cur + 1);
      }
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!check(2)) return;
      if (!rows.length) {
        say("Your cart is empty.");
        return;
      }
      const ref = "MF-" + (new Date).toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.floor(1e3 + Math.random() * 9e3);
      try {
        sessionStorage.setItem("medfaz-order", JSON.stringify({
          ref: ref,
          name: val("ckName"),
          mail: val("ckMail"),
          city: val("ckCity"),
          ship: form.ckShip.value,
          units: units,
          items: rows.map(([p, q]) => [ p.id, q ])
        }));
      } catch (err) {}
      cart.clear();
      saveCart();
      renderCart();
      sec.classList.add("sending");
      $("#ckHint").textContent = "Sending your order…";
      stage && stage.send();
      setTimeout(() => {
        location.href = "thankyou.html";
      }, reduce ? 200 : 1700);
    });
    const hdr = $(".hdr"), foot = $("footer");
    if (hdr && foot) addEventListener("scroll", () => hdr.classList.toggle("ck-foot", foot.getBoundingClientRect().top < 60), {
      passive: true
    });
    if (hasGsap && !reduce) gsap.from(".ck-steps, .ck-title, .ck-lede, .ck-bar, .ck-order > *", {
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: .07,
      ease: "expo.out",
      delay: .2
    });
  }
  if (page === "thankyou") {
    let o = null;
    try {
      o = JSON.parse(sessionStorage.getItem("medfaz-order"));
    } catch (err) {}
    const esc = s => String(s).replace(/[&<>"]/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    }[c]));
    const rows = o && o.items ? o.items.map(([id, q]) => [ products.find(x => x.id === id), q ]).filter(r => r[0]) : [];
    if (o && o.ref) {
      const first = (o.name || "").trim().split(/\s+/).slice(0, 2).join(" ");
      if (first) $("#tyName").textContent = ", " + first;
      $("#tyRef").hidden = false;
      $("#tyRefNo").textContent = o.ref;
      $("#tyLede").textContent = `We have received your order of ${o.units} ${o.units === 1 ? "unit" : "units"}. A quotation with price and delivery date will be emailed to ${o.mail}.`;
      $("#tyCopy").addEventListener("click", () => {
        const done = () => {
          $("#tyCopy").textContent = "Copied";
          say("Order reference copied");
        };
        navigator.clipboard ? navigator.clipboard.writeText(o.ref).then(done).catch(() => say(o.ref)) : say(o.ref);
      });
      if (rows.length) {
        $("#tySum").hidden = false;
        $("#tyMeta").innerHTML = [ [ "Reference", o.ref ], [ "Deliver to", o.city ], [ "Delivery", o.ship ], [ "Total units", o.units ] ].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("");
        $("#tyItems").innerHTML = rows.map(([p, q]) => `<li><div class="ct-ph"><img src="${IMG + p.img}" alt=""></div><div><b>${p.name}</b><small>${p.line}</small></div><span>× ${q}</span></li>`).join("");
        $("#tyPrint").addEventListener("click", () => window.print());
      }
    }
    if (window.ThanksStage) ThanksStage($("#tyStage"), rows.length ? rows.map(r => r[0].id) : [ "stethoscope", "firstaid", "thermo" ]);
    const line = $("#tyLine"), sts = $$(".ty-st");
    const spy = () => {
      const r = line.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight * .78 - r.top) / (r.height + innerHeight * .25)));
      line.style.setProperty("--k", k.toFixed(3));
      sts.forEach((s, i) => s.classList.toggle("on", k > (i + .12) / sts.length));
    };
    addEventListener("scroll", spy, {
      passive: true
    });
    spy();
    if (hasGsap && !reduce) {
      gsap.from(".ty-title > span", {
        yPercent: 110,
        duration: 1.4,
        stagger: .14,
        ease: "expo.out",
        delay: 1.9
      });
      gsap.from(".ty-steps, .ty-lede, .ty-ref, .ty-ctas", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .1,
        ease: "expo.out",
        delay: 2.3
      });
    }
  }
  if (page === "signin") {
    const form = $("#auForm"), card = $("#auCard"), tabs = $(".au-tabs"), panes = $$(".au-pane");
    let mode = "pw";
    const M = n => "assets/models/" + n + ".glb";
    const POSES = [ {
      px: .75,
      py: .15,
      my: 2.1,
      s: 1,
      look: 0,
      model: M("stethoscope")
    }, {
      px: 2.5,
      py: 0,
      my: 2,
      s: 1,
      look: 1,
      model: M("first_aid_kit")
    }, {
      px: -2.6,
      py: 0,
      my: 2,
      s: 1,
      look: 3,
      model: M("wheelchair")
    }, {
      px: 2.5,
      py: 0,
      my: 2,
      s: 1,
      look: 2,
      model: M("microscope")
    }, {
      px: -2.6,
      py: 0,
      my: 2,
      s: 1,
      look: 0,
      model: M("surgical_set")
    }, {
      px: 0,
      py: 2.1,
      my: 2.6,
      s: .5,
      look: 3,
      model: M("stethoscope")
    }, {
      px: 0,
      py: 1.1,
      my: 1.6,
      s: 1.15,
      look: 1,
      model: M("stethoscope")
    } ];
    const world = $("#auWorld"), vid = $("#auVid"), stage = vid ? {
      pose: c => {
        world.dataset.look = c.look;
        world.dataset.side = c.px > .9 ? "r" : c.px < -.9 ? "l" : "c";
      },
      load: () => {},
      kick: () => {
        if (hasGsap && !reduce) gsap.fromTo(vid, {
          scale: 1.12
        }, {
          scale: 1.04,
          duration: 1.4,
          ease: "expo.out"
        });
      },
      look: n => {
        world.dataset.look = n;
      },
      tilt: () => {}
    } : window.GlassStage ? GlassStage($("#auStage"), {
      fixed: true,
      orbs: 9
    }) : null;
    if (vid) {
      vid.play && vid.play().catch(() => {});
      if (hasGsap && !reduce) gsap.to(vid, {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: world,
          start: "top top",
          end: "bottom bottom",
          scrub: true
        }
      });
    }
    if (stage) {
      [ [ "stethoscope", 3.9 ], [ "first_aid_kit", 2.5 ], [ "wheelchair", 3.1 ], [ "microscope", 3.1 ], [ "surgical_set", 3.2 ] ].forEach(([n, s]) => stage.load(M(n), s));
      stage.pose(POSES[0]);
      const secs = $$("#auWorld [data-c]"), aj = $(".aj");
      let cur = 0;
      const spy = () => {
        const mid = innerHeight * .55;
        let best = 0, bd = 1e9;
        secs.forEach(s => {
          const r = s.getBoundingClientRect(), d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
          if (d < bd) {
            bd = d;
            best = +s.dataset.c;
          }
          s.classList.toggle("on", r.top < innerHeight * .72 && r.bottom > innerHeight * .28);
        });
        if (best !== cur) {
          cur = best;
          stage.pose(POSES[best]);
        }
        const r = aj.getBoundingClientRect();
        $("#ajRail").style.setProperty("--k", Math.max(0, Math.min(1, (innerHeight * .5 - r.top) / r.height)).toFixed(3));
      };
      addEventListener("scroll", spy, {
        passive: true
      });
      addEventListener("resize", spy);
      spy();
      $("#ajTop").addEventListener("click", e => {
        e.preventDefault();
        window.lenis ? lenis.scrollTo(0, {
          duration: 1.6
        }) : scrollTo({
          top: 0,
          behavior: "smooth"
        });
        setTimeout(() => $("#auId").focus({
          preventScroll: true
        }), 1700);
      });
    }
    const telOk = v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")), mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
    const rule = {
      auId: v => telOk(v) || mailOk(v),
      auPw: v => v.length >= 6,
      auTel: telOk
    };
    const ok = el => {
      const good = rule[el.id] ? rule[el.id](el.value) : true;
      el.closest(".au-f").classList.toggle("bad", !good);
      return good;
    };
    tabs.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      mode = b.dataset.m;
      tabs.classList.toggle("b", mode === "otp");
      $$("button", tabs).forEach(x => {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-selected", x === b);
      });
      panes.forEach(p => {
        p.hidden = p.dataset.m !== mode;
      });
      $("#auGoT").textContent = mode === "otp" ? "Send code" : "Sign in";
      stage && (stage.kick(), stage.look(mode === "otp" ? 3 : 0));
    });
    $("#auEye").addEventListener("click", () => {
      const i = $("#auPw"), show = i.type === "password";
      i.type = show ? "text" : "password";
      $("#auEye").setAttribute("aria-pressed", show);
      $("#auEye").setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
    $$("input", form).forEach(el => {
      el.addEventListener("focus", () => stage && stage.tilt(el.id === "auPw" ? -1 : 1));
      el.addEventListener("blur", () => stage && stage.tilt(0));
      el.addEventListener("input", () => el.closest(".au-f") && el.closest(".au-f").classList.contains("bad") && ok(el));
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const els = $$(".au-pane:not([hidden]) input[required]", form), bad = els.filter(el => !ok(el));
      if (bad.length) {
        bad[0].focus();
        if (hasGsap && !reduce) gsap.fromTo(card, {
          x: -10
        }, {
          x: 0,
          duration: .6,
          ease: "elastic.out(1, .3)"
        });
        return;
      }
      if (mode === "otp") {
        try {
          sessionStorage.setItem("medfaz-otp", JSON.stringify({
            to: $("#auTel").value.trim(),
            next: "myaccount.html"
          }));
        } catch (err) {}
        stage && stage.kick();
        setTimeout(() => {
          location.href = "enterotp.html";
        }, 500);
        return;
      }
      try {
        sessionStorage.setItem("medfaz-user", JSON.stringify({
          id: $("#auId").value.trim()
        }));
      } catch (err) {}
      card.classList.add("ok");
      stage && (stage.kick(), stage.look(3));
      setTimeout(() => {
        location.href = "myaccount.html";
      }, reduce ? 300 : 1900);
    });
    if (hasGsap && !reduce) {
      gsap.from(".au-title > span", {
        yPercent: 110,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".au-copy .eyebrow, .au-lede, .au-scroll", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .6
      });
      gsap.from(card, {
        y: 60,
        opacity: 0,
        rotateX: 8,
        transformPerspective: 1200,
        duration: 1.4,
        ease: "expo.out",
        delay: .4
      });
    }
  }
  if (page === "signup") {
    const form = $("#suForm"), card = $("#suCard"), panes = $$(".su-pane", form), world = $("#suWorld");
    let cur = 0;
    const orb = window.CineOrb ? CineOrb($("#suStage"), $("#suVid")) : null;
    const POSES = [ {
      x: .5,
      y: .5,
      z: 1.25,
      my: .8,
      mz: 1.5,
      look: 0
    }, {
      x: .7,
      y: .5,
      z: 1.7,
      my: .76,
      mz: 1.7,
      look: 1
    }, {
      x: .3,
      y: .5,
      z: 1.7,
      my: .76,
      mz: 1.7,
      look: 3
    }, {
      x: .7,
      y: .5,
      z: 1.7,
      my: .76,
      mz: 1.7,
      look: 2
    }, {
      x: .82,
      y: .8,
      z: 1.1,
      my: .86,
      mz: 1.2,
      look: 3
    }, {
      x: .5,
      y: .64,
      z: 1.55,
      my: .7,
      mz: 2,
      look: 0
    } ];
    const ROLE = {
      clinic: 0,
      hospital: 3,
      pharmacy: 1,
      home: 2
    };
    if (orb) {
      orb.pose(POSES[0]);
      const secs = $$("#suWorld [data-c]"), aj = $(".aj", world);
      let on = 0;
      const wins = $$(".su-win", world), hx = $("#suHx"), track = $("#hxTrack"), panels = $$(".hx-p", world);
      const feed = (v, near) => {
        if (near && v.dataset.src) {
          v.src = v.dataset.src;
          delete v.dataset.src;
        }
        if (!v.dataset.src && !reduce) {
          near ? v.play().catch(() => {}) : v.pause();
        }
      };
      const spy = () => {
        const mid = innerHeight * .55;
        let best = 0, bd = 1e9;
        secs.forEach(s => {
          const r = s.getBoundingClientRect(), d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
          if (d < bd) {
            bd = d;
            best = +s.dataset.c;
          }
          s.classList.toggle("on", r.top < innerHeight * .72 && r.bottom > innerHeight * .28);
        });
        if (best !== on) {
          on = best;
          orb.pose(POSES[best]);
        }
        const r = aj.getBoundingClientRect();
        $("#suRail").style.setProperty("--k", Math.max(0, Math.min(1, (innerHeight * .5 - r.top) / r.height)).toFixed(3));
        wins.forEach(win => {
          const w = win.getBoundingClientRect(), k = Math.max(-1, Math.min(1, (w.top + w.height / 2 - innerHeight / 2) / innerHeight)), base = win.classList.contains("su-port") ? -12 : win.closest(".r") ? -10 : 10;
          win.style.setProperty("--ry", (base + k * 14 * Math.sign(base)).toFixed(2));
          win.style.setProperty("--rx", (k * -6).toFixed(2));
          win.style.setProperty("--sc", (1 - Math.abs(k) * .14).toFixed(3));
          win.style.setProperty("--py", (k * -40).toFixed(1));
          feed($("video", win), w.top < innerHeight * 1.2 && w.bottom > -innerHeight * .2);
        });
        if (hx && !reduce) {
          const h = hx.getBoundingClientRect(), hp = Math.max(0, Math.min(1, -h.top / (h.height - innerHeight))), near = h.top < innerHeight && h.bottom > 0;
          hx.style.setProperty("--hp", hp.toFixed(4));
          track.style.transform = `translate3d(${-(hp * Math.max(0, track.scrollWidth - innerWidth)).toFixed(1)}px,0,0)`;
          panels.forEach(p => {
            const b = p.getBoundingClientRect(), t = Math.max(-1, Math.min(1, (b.left + b.width / 2 - innerWidth / 2) / innerWidth));
            p.style.setProperty("--t", t.toFixed(3));
            p.style.setProperty("--a", Math.abs(t).toFixed(3));
            feed($("video", p), near && b.right > -200 && b.left < innerWidth + 200);
          });
        }
      };
      addEventListener("scroll", spy, {
        passive: true
      });
      addEventListener("resize", spy);
      spy();
      $("#suTop").addEventListener("click", e => {
        e.preventDefault();
        window.lenis ? lenis.scrollTo(0, {
          duration: 1.6
        }) : scrollTo({
          top: 0,
          behavior: "smooth"
        });
      });
    }
    const telOk = v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")), mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
    const rule = {
      suName: v => v.trim().length > 1,
      suTel: telOk,
      suMail: mailOk,
      suPw: v => v.length >= 8
    };
    const ok = el => {
      const good = el.type === "checkbox" ? el.checked : !el.required && !el.value ? true : rule[el.id] ? rule[el.id](el.value) : true;
      const f = el.closest(".au-f, .su-agree");
      f && f.classList.toggle("bad", !good);
      return good;
    };
    const show = n => {
      cur = n;
      panes.forEach((p, i) => p.classList.toggle("on", i === n));
      $("#suBar").style.width = (n + 1) / 3 * 100 + "%";
      $("#suStepT").textContent = `Step ${n + 1} of 3`;
      const f = $("input:not([type=radio])", panes[n]);
      f && !("ontouchstart" in window) && setTimeout(() => f.focus({
        preventScroll: true
      }), 350);
    };
    const check = n => {
      const bad = $$("input", panes[n]).filter(el => el.type !== "radio" && !ok(el));
      if (bad.length) {
        bad[0].focus();
        if (hasGsap && !reduce) gsap.fromTo(card, {
          x: -10
        }, {
          x: 0,
          duration: .6,
          ease: "elastic.out(1, .3)"
        });
      }
      return !bad.length;
    };
    form.addEventListener("change", e => {
      if (e.target.name === "suRole" && orb) orb.look(ROLE[e.target.value]);
    });
    form.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if ("next" in b.dataset) {
        if (check(cur)) show(cur + 1);
      } else if ("prev" in b.dataset) show(cur - 1);
    });
    form.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < 2) {
        e.preventDefault();
        if (check(cur)) show(cur + 1);
      }
    });
    $$("input", form).forEach(el => el.addEventListener("input", () => {
      const f = el.closest(".au-f, .su-agree");
      f && f.classList.contains("bad") && ok(el);
    }));
    $("#suEye").addEventListener("click", () => {
      const i = $("#suPw"), s = i.type === "password";
      i.type = s ? "text" : "password";
      $("#suEye").setAttribute("aria-pressed", s);
      $("#suEye").setAttribute("aria-label", s ? "Hide password" : "Show password");
    });
    $("#suPw").addEventListener("input", e => {
      const v = e.target.value;
      let n = 0;
      if (v.length >= 8) n++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) n++;
      if (/\d/.test(v)) n++;
      if (/[^A-Za-z0-9]/.test(v) || v.length >= 14) n++;
      if (v.length < 8) n = v.length ? 1 : 0;
      $(".su-meter").dataset.n = n;
      $("#suMeterT").textContent = [ "At least 8 characters", "Too short", "Fair. Add a number", "Good. Add a symbol", "Strong password" ][v.length < 8 ? v.length ? 1 : 0 : n];
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!check(2)) return;
      try {
        sessionStorage.setItem("medfaz-otp", JSON.stringify({
          to: $("#suTel").value.trim(),
          next: "myaccount.html"
        }));
        sessionStorage.setItem("medfaz-user", JSON.stringify({
          name: $("#suName").value.trim(),
          id: $("#suMail").value.trim(),
          role: form.suRole.value
        }));
      } catch (err) {}
      card.classList.add("ok");
      orb && orb.pose({
        x: .5,
        y: .5,
        z: 2.2,
        my: .6,
        mz: 2.4,
        look: 3
      });
      setTimeout(() => {
        location.href = "enterotp.html";
      }, reduce ? 300 : 2e3);
    });
    if (hasGsap && !reduce) {
      gsap.from(".au-title > span", {
        yPercent: 110,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".au-copy .eyebrow, .au-lede, .au-scroll", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .6
      });
      gsap.from(card, {
        y: 60,
        opacity: 0,
        rotateX: 8,
        transformPerspective: 1200,
        duration: 1.4,
        ease: "expo.out",
        delay: .4
      });
    }
  }
  if (page === "otp") {
    let info = null;
    try {
      info = JSON.parse(sessionStorage.getItem("medfaz-otp"));
    } catch (err) {}
    const mask = v => {
      const d = String(v).replace(/\D/g, "");
      return d.length >= 4 ? "••••• ••" + d.slice(-3) : "your mobile number";
    };
    if (info && info.to) $("#otTo").textContent = mask(info.to);
    const row = $("#otRow"), bs = $$(".ot-b", row), go = $("#otGo"), msg = $("#otMsg"), form = $("#otForm"), card = $("#otCard"), ring = $(".ot-ring"), arc = $("#otArc"), secEl = $("#otSec"), resend = $("#otResend");
    bs.forEach((b, i) => b.style.setProperty("--i", i));
    const orb = window.CineOrb ? CineOrb($("#otStage"), $("#otVid")) : null;
    const P0 = {
      x: .5,
      y: .52,
      z: 1.9,
      my: .76,
      mz: 1.9,
      look: 0
    };
    orb && orb.pose(P0);
    const code = () => bs.map(b => b.value).join("");
    const sync = () => {
      bs.forEach(b => b.classList.toggle("f", !!b.value));
      go.disabled = code().length < 6;
      row.classList.remove("bad");
      msg.textContent = "";
      orb && orb.pose(Object.assign({}, P0, {
        z: 1.9 + code().length * .06
      }));
    };
    const fill = (s, from) => {
      s.replace(/\D/g, "").split("").slice(0, 6 - from).forEach((ch, k) => {
        bs[from + k].value = ch;
      });
      sync();
      const n = Math.min(5, from + s.replace(/\D/g, "").length);
      bs[n].focus();
      if (code().length === 6) setTimeout(() => form.requestSubmit ? form.requestSubmit() : go.click(), 250);
    };
    bs.forEach((b, i) => {
      b.addEventListener("input", () => {
        const v = b.value.replace(/\D/g, "");
        b.value = "";
        if (v) fill(v, i); else sync();
      });
      b.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !b.value && i) {
          bs[i - 1].value = "";
          bs[i - 1].focus();
          sync();
          e.preventDefault();
        } else if (e.key === "ArrowLeft" && i) bs[i - 1].focus(); else if (e.key === "ArrowRight" && i < 5) bs[i + 1].focus();
      });
      b.addEventListener("paste", e => {
        e.preventDefault();
        fill((e.clipboardData || window.clipboardData).getData("text"), 0);
      });
      b.addEventListener("focus", () => b.select());
    });
    let left = 30, tm = null;
    const tick = () => {
      secEl.textContent = left;
      arc.style.strokeDashoffset = 176 * (1 - left / 30);
      ring.classList.toggle("out", left === 0);
      resend.disabled = left > 0;
      resend.textContent = left > 0 ? `Resend in ${left}s` : "Resend code";
      if (left > 0) {
        left--;
        tm = setTimeout(tick, 1e3);
      }
    };
    tick();
    resend.addEventListener("click", () => {
      clearTimeout(tm);
      left = 30;
      tick();
      bs.forEach(b => {
        b.value = "";
      });
      sync();
      bs[0].focus();
      say("A new code has been sent.");
      orb && orb.look(1);
      setTimeout(() => orb && orb.look(0), 1400);
      if (hasGsap && !reduce) gsap.fromTo(ring, {
        rotate: -180,
        scale: .6
      }, {
        rotate: 0,
        scale: 1,
        duration: 1,
        ease: "elastic.out(1, .5)"
      });
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (code().length < 6) return;
      go.classList.add("busy");
      bs.forEach(b => {
        b.disabled = true;
      });
      setTimeout(() => {
        go.classList.remove("busy");
        go.classList.add("done");
        row.classList.add("ok");
        clearTimeout(tm);
        msg.style.color = "var(--teal)";
        msg.textContent = "Verified. Taking you to your account…";
        orb && orb.pose({
          x: .5,
          y: .5,
          z: 3,
          my: .6,
          mz: 3,
          look: 3
        });
        try {
          sessionStorage.removeItem("medfaz-otp");
        } catch (err) {}
        setTimeout(() => {
          location.href = info && info.next || "myaccount.html";
        }, reduce ? 300 : 1900);
      }, reduce ? 100 : 1100);
    });
    if (hasGsap && !reduce) {
      gsap.from(card, {
        y: 80,
        opacity: 0,
        scale: .92,
        duration: 1.3,
        ease: "elastic.out(1, .75)",
        delay: .3
      });
      row.classList.add("in");
      gsap.from(".ot-port", {
        x: -80,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        delay: .5
      });
      gsap.from(ring, {
        scale: 0,
        rotate: -90,
        duration: 1,
        ease: "back.out(2)",
        delay: 1.1
      });
    }
    const secs = $$("#otWorld [data-c]");
    let on = 0;
    if (orb) addEventListener("scroll", () => {
      const n = secs[1].getBoundingClientRect().top < innerHeight * .55 ? 1 : 0;
      if (n !== on) {
        on = n;
        orb.pose(n ? {
          x: .5,
          y: .86,
          z: 1.2,
          my: .9,
          mz: 1.2,
          look: 3
        } : P0);
      }
    }, {
      passive: true
    });
    !("ontouchstart" in window) && setTimeout(() => bs[0].focus({
      preventScroll: true
    }), 1400);
  }
  if (page === "forgot") {
    const form = $("#fgForm"), card = $("#fgCard"), panes = $$(".su-pane", form), dots = $$("#fgDots li"), bs = $$("#fgRow .ot-b"), verify = $("#fgVerify"), resend = $("#fgResend"), msg = $("#fgMsg");
    let cur = 0, tm = null, left = 30;
    const orb = window.CineOrb ? CineOrb($("#fgStage")) : null;
    const P = [ {
      x: .72,
      y: .5,
      z: 1.2,
      look: 0
    }, {
      x: .72,
      y: .5,
      z: 1.35,
      look: 3
    }, {
      x: .72,
      y: .5,
      z: 1.5,
      look: 1
    } ];
    orb && orb.pose(P[0]);
    const telOk = v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")), mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
    const bad = (el, b) => {
      el.closest(".au-f").classList.toggle("bad", b);
      return !b;
    };
    const mask = v => mailOk(v) ? v.replace(/^(.).*(@.*)$/, "$1•••••$2") : "••••• ••" + v.replace(/\D/g, "").slice(-3);
    const tick = () => {
      resend.disabled = left > 0;
      resend.textContent = left > 0 ? `Resend in ${left}s` : "Resend code";
      if (left > 0) {
        left--;
        tm = setTimeout(tick, 1e3);
      }
    };
    const show = n => {
      cur = n;
      panes.forEach((p, i) => p.classList.toggle("on", i === n));
      dots.forEach((d, i) => {
        d.classList.toggle("on", i === n);
        d.classList.toggle("done", i < n);
      });
      orb && orb.pose(P[n]);
      if (n === 1) {
        $("#fgTo").textContent = mask($("#fgId").value.trim());
        clearTimeout(tm);
        left = 30;
        tick();
        bs.forEach(b => {
          b.value = "";
          b.classList.remove("f");
        });
        verify.disabled = true;
        setTimeout(() => bs[0].focus({
          preventScroll: true
        }), 350);
        const row = $("#fgRow");
        row.classList.remove("in");
        void row.offsetWidth;
        row.classList.add("in");
      }
      if (n === 2) {
        clearTimeout(tm);
        setTimeout(() => $("#fgPw").focus({
          preventScroll: true
        }), 350);
      }
      if (n === 0) setTimeout(() => $("#fgId").focus({
        preventScroll: true
      }), 350);
    };
    const code = () => bs.map(b => b.value).join("");
    const sync = () => {
      bs.forEach(b => b.classList.toggle("f", !!b.value));
      verify.disabled = code().length < 6;
      msg.textContent = "";
    };
    const fill = (s, from) => {
      s.replace(/\D/g, "").split("").slice(0, 6 - from).forEach((ch, k) => {
        bs[from + k].value = ch;
      });
      sync();
      bs[Math.min(5, from + s.replace(/\D/g, "").length)].focus();
    };
    bs.forEach((b, i) => {
      b.style.setProperty("--i", i);
      b.addEventListener("input", () => {
        const v = b.value.replace(/\D/g, "");
        b.value = "";
        if (v) fill(v, i); else sync();
      });
      b.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !b.value && i) {
          bs[i - 1].value = "";
          bs[i - 1].focus();
          sync();
          e.preventDefault();
        } else if (e.key === "Enter" && code().length === 6) {
          e.preventDefault();
          verify.click();
        }
      });
      b.addEventListener("paste", e => {
        e.preventDefault();
        fill((e.clipboardData || window.clipboardData).getData("text"), 0);
      });
    });
    resend.addEventListener("click", () => {
      left = 30;
      tick();
      bs.forEach(b => {
        b.value = "";
      });
      sync();
      bs[0].focus();
      say("A new code has been sent.");
    });
    form.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if ("prev" in b.dataset) {
        show(cur - 1);
        return;
      }
      if (!("next" in b.dataset)) return;
      if (cur === 0) {
        const el = $("#fgId"), v = el.value.trim();
        if (bad(el, !(telOk(v) || mailOk(v)))) show(1); else el.focus();
      } else if (cur === 1 && code().length === 6) {
        const row = $("#fgRow");
        row.classList.add("ok");
        setTimeout(() => {
          row.classList.remove("ok");
          show(2);
        }, reduce ? 50 : 750);
      }
    });
    $("#fgId").addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        $('[data-s="0"] [data-next]').click();
      }
    });
    $("#fgEye").addEventListener("click", () => {
      const i = $("#fgPw"), s = i.type === "password";
      i.type = s ? "text" : "password";
      $("#fgEye").setAttribute("aria-pressed", s);
    });
    $("#fgPw").addEventListener("input", e => {
      const v = e.target.value;
      let n = 0;
      if (v.length >= 8) n++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) n++;
      if (/\d/.test(v)) n++;
      if (/[^A-Za-z0-9]/.test(v) || v.length >= 14) n++;
      if (v.length < 8) n = v.length ? 1 : 0;
      $("#fgMeter").dataset.n = n;
      $("#fgMeterT").textContent = [ "At least 8 characters", "Too short", "Fair. Add a number", "Good. Add a symbol", "Strong password" ][v.length < 8 ? v.length ? 1 : 0 : n];
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const a = $("#fgPw"), b = $("#fgPw2");
      const ok1 = bad(a, a.value.length < 8), ok2 = bad(b, b.value !== a.value || !b.value);
      if (!ok1 || !ok2) {
        (ok1 ? b : a).focus();
        if (hasGsap && !reduce) gsap.fromTo(card, {
          x: -10
        }, {
          x: 0,
          duration: .6,
          ease: "elastic.out(1, .3)"
        });
        return;
      }
      dots.forEach(d => {
        d.classList.remove("on");
        d.classList.add("done");
      });
      card.classList.add("ok");
      orb && orb.pose({
        x: .72,
        y: .5,
        z: 1.6,
        look: 3
      });
      setTimeout(() => {
        location.href = "signin.html";
      }, reduce ? 300 : 2e3);
    });
    const secs = $$("#fgWorld [data-c]");
    let on = 0;
    if (orb) addEventListener("scroll", () => {
      const n = secs[1].getBoundingClientRect().top < innerHeight * .55 ? 1 : 0;
      if (n !== on) {
        on = n;
        orb.pose(n ? {
          x: .5,
          y: .8,
          z: 1.1,
          look: 2
        } : P[cur]);
      }
    }, {
      passive: true
    });
    if (hasGsap && !reduce) {
      gsap.from(".au-title > span", {
        yPercent: 110,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".fg-copy .eyebrow, .au-lede, .fg-win", {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: .1,
        ease: "expo.out",
        delay: .6
      });
      gsap.from(card, {
        y: 60,
        opacity: 0,
        rotateX: 8,
        transformPerspective: 1200,
        duration: 1.4,
        ease: "expo.out",
        delay: .4
      });
    }
  }
  if (page === "account") {
    const mxH = $(".mx-hero");
    if (mxH) {
      if (window.HoloCard) HoloCard($("#mxCard"), {
        name: "City Care Clinic",
        tier: "Gold",
        since: "2024"
      });
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        mxH.classList.add("in");
        $$(".mx-rings b", mxH).forEach(b => {
          const n = +b.dataset.n, t0 = performance.now();
          const f = t => {
            const k = Math.min(1, (t - t0) / 1600);
            b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(f);
          };
          reduce ? b.textContent = n : requestAnimationFrame(f);
        });
        setTimeout(() => {
          $("#mxRoute").style.width = "72%";
        }, 300);
        io.disconnect();
      }), {
        threshold: .25
      });
      io.observe(mxH);
      const v = $("#mxVid");
      if (v) new IntersectionObserver(es => {
        es[0].isIntersecting && !reduce ? v.play().catch(() => {}) : v.pause();
      }).observe(v);
      const M = [ 28, 34, 31, 42, 38, 47, 44, 52, 49, 58, 63 ], ch = $("#mxChart"), W = 600, Hh = 220, mx = 70, step = W / (M.length - 1);
      const pt = M.map((m, i) => [ i * step, Hh - 20 - m / mx * (Hh - 40) ]);
      let d = "M" + pt[0].join(" ");
      for (let i = 1; i < pt.length; i++) {
        const [x0, y0] = pt[i - 1], [x1, y1] = pt[i], cx = (x0 + x1) / 2;
        d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
      }
      ch.innerHTML = '<defs><linearGradient id="mxG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a996ff" stop-opacity=".55"/><stop offset="1" stop-color="#a996ff" stop-opacity="0"/></linearGradient><linearGradient id="mxL" x1="0" x2="1"><stop offset="0" stop-color="#35d0b9"/><stop offset=".6" stop-color="#a996ff"/><stop offset="1" stop-color="#ff8fc7"/></linearGradient></defs>' + [ .25, .5, .75 ].map(g => `<line x1="0" x2="${W}" y1="${Hh * g}" y2="${Hh * g}" stroke="rgba(255,255,255,.08)"/>`).join("") + `<path d="${d} L${W} ${Hh} L0 ${Hh}Z" fill="url(#mxG)"/><path id="mxPath" d="${d}" fill="none" stroke="url(#mxL)" stroke-width="3" stroke-linecap="round"/><circle cx="${pt[pt.length - 1][0]}" cy="${pt[pt.length - 1][1]}" r="6" fill="#fff" stroke="#ff8fc7" stroke-width="3"/>`;
      const mp = $("#mxPath"), L = mp.getTotalLength();
      if (!reduce) {
        mp.style.strokeDasharray = L;
        mp.style.strokeDashoffset = L;
        new IntersectionObserver((es, o) => {
          if (es[0].isIntersecting) {
            mp.style.transition = "stroke-dashoffset 2.2s cubic-bezier(.2,.8,.2,1)";
            mp.style.strokeDashoffset = 0;
            o.disconnect();
          }
        }).observe(ch);
      }
    }
    let u = {};
    try {
      u = JSON.parse(sessionStorage.getItem("medfaz-user")) || {};
    } catch (err) {}
    const name = (u.name || "Dr. Asha Rao").trim(), first = name.replace(/^(dr\.?|mr\.?|ms\.?|mrs\.?)\s+/i, "").split(/\s+/)[0];
    const esc = s => String(s).replace(/[&<>"]/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    }[c]));
    const hr = (new Date).getHours();
    $("#maTitle").firstChild.textContent = hr < 12 ? "Good morning, " : hr < 17 ? "Good afternoon, " : "Good evening, ";
    $("#maName").textContent = first + ".";
    $("#maAv").textContent = name.replace(/^(dr\.?|mr\.?|ms\.?|mrs\.?)\s+/i, "").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
    $("#maOrg").textContent = "City Care Clinic · Pune";
    $("#maDate").textContent = (new Date).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
    const P = id => products.find(p => p.id === id) || products[0];
    const ORD = [ [ "MF-261114-4821", "14 Nov 2026", [ "bp", "thermo", "firstaid" ], 17, "On the way", "w" ], [ "MF-261109-3317", "9 Nov 2026", [ "n95", "masks" ], 400, "Delivered", "d" ], [ "MF-261102-2290", "2 Nov 2026", [ "syringe", "firstaid" ], 512, "Delivered", "d" ], [ "MF-261116-5102", "16 Nov 2026", [ "stethoscope", "ir" ], 6, "Processing", "p" ], [ "MF-261025-1874", "25 Oct 2026", [ "masks", "syringe", "thermo" ], 260, "Delivered", "d" ], [ "MF-261018-1420", "18 Oct 2026", [ "bp" ], 4, "Delivered", "d" ] ];
    const row = o => `<div class="ma-row"><span class="ref">${o[0]}</span><span>${o[1]}</span><span class="it">${o[2].map(id => P(id).name).join(", ")}</span><span>${o[3]} units</span><span><span class="ma-pill ${o[5]}">${o[4]}</span></span><button type="button" data-ord="${o[0]}">${o[5] === "d" ? "Reorder" : "Track"}</button></div>`;
    const head = '<div class="ma-row h"><span>Order</span><span>Date</span><span>Products</span><span>Units</span><span>Status</span><span></span></div>';
    $("#maRecent").innerHTML = head + ORD.slice(0, 4).map(row).join("");
    const drawAll = f => {
      $("#maAll").innerHTML = head + ORD.filter(o => f === "all" || o[4] === f).map(row).join("");
    };
    drawAll("all");
    $("#maChips").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("#maChips button").forEach(x => x.classList.toggle("on", x === b));
      drawAll(b.dataset.f);
    });
    const STATS = [ [ ORD.length, "Orders this year", "+2 this month", "#b3a2ff" ], [ 1, "On the way", "Arrives Thu, 19 Nov", "#9fc6ff" ], [ 3, "Saved quotations", "1 expires soon", "#ffb6dc" ], [ ORD.reduce((s, o) => s + o[3], 0), "Units ordered", "Across 6 departments", "#9fe6d9" ] ];
    $("#maStats").innerHTML = STATS.map(([n, l, s, c]) => `<li style="--c:${c}"><b data-n="${n}">0</b><span>${l}</span><small>${s}</small></li>`).join("");
    $$("#maStats b").forEach((b, i) => {
      const n = +b.dataset.n;
      if (reduce) {
        b.textContent = n.toLocaleString("en-IN");
        return;
      }
      const t0 = performance.now() + i * 120;
      const f = now => {
        const k = Math.min(1, Math.max(0, (now - t0) / 1400));
        b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString("en-IN");
        if (k < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    $("#maLive").innerHTML = `<p class="mono">Live delivery</p><div class="ma-ref"><h2>MF-261114-4821</h2><span>17 units · 3 products</span></div><ol class="ma-track" style="--k:0"><li class="d">Packed</li><li class="d">Dispatched</li><li class="n">Out for delivery</li><li>Delivered</li></ol><div class="ma-eta"><span>Expected</span><b>Thu, 19 Nov · by 6 pm</b></div>`;
    setTimeout(() => $(".ma-track").style.setProperty("--k", .667), 300);
    $("#maRe").innerHTML = [ "bp", "n95", "syringe" ].map(id => {
      const p = P(id);
      return `<li><img src="${IMG + p.img}" alt=""><div><b>${p.name}</b><small>Last ordered 9 Nov</small></div><button type="button" data-add="${p.id}">Add</button></li>`;
    }).join("");
    $("#maRe").addEventListener("click", e => {
      const b = e.target.closest("[data-add]");
      if (!b) return;
      cart.set(b.dataset.add, (cart.get(b.dataset.add) || 0) + 1);
      saveCart();
      renderCart();
      b.textContent = "Added";
      b.classList.add("ok");
      say("Added to cart");
    });
    const QS = [ [ "Clinic restock", 14, "Valid till 30 Nov", 0, [ [ "BP Monitor", 4 ], [ "Digital Thermometer", 10 ], [ "First Aid Kit", 6 ] ] ], [ "Ward consumables", 9, "Expires in 2 days", 1, [ [ "Disposable Syringes", 500 ], [ "Surgical Masks", 300 ], [ "N95 Respirator", 120 ] ] ], [ "Lab setup", 22, "Valid till 12 Dec", 0, [ [ "Microscope", 2 ], [ "Glassware set", 8 ], [ "Nitrile gloves", 40 ] ] ] ];
    $("#maQs").innerHTML = QS.map(([t, n, v, soon, items], i) => `<article class="ma-card ma-q"><span class="mono">Quotation · MQ-2611${String(i + 3).padStart(2, "0")}</span><h3>${t}</h3><p class="ma-muted">${n} items</p><ul>${items.map(([a, b]) => `<li><span>${a}</span><b>× ${b}</b></li>`).join("")}</ul><div class="ma-qf"><small class="${soon ? "soon" : ""}">${v}</small><button type="button" class="btn btn-ink" data-q="${i}">Approve</button></div></article>`).join("");
    $("#maQs").addEventListener("click", e => {
      const b = e.target.closest("[data-q]");
      if (!b) return;
      b.innerHTML = "Approved";
      b.disabled = true;
      say("Quotation approved. Our team will confirm shortly.");
    });
    const AD = [ [ "Default", "City Care Clinic", "12 Lake Road, Sector 4, Pune, Maharashtra 411001", 1 ], [ "Branch", "City Care Clinic, Baner", "7 Hill View, Baner, Pune, Maharashtra 411045", 0 ] ];
    $("#maAddr").innerHTML = AD.map(([t, h, a, d]) => `<article class="ma-card ma-a${d ? " def" : ""}"><span class="tag">${t}</span><h3>${h}</h3><p>${a}</p><div class="ma-fa"><button type="button" class="ma-link">Edit</button>${d ? "" : '<button type="button" class="ma-link">Make default</button>'}</div></article>`).join("") + '<button type="button" class="ma-card ma-new"><i>+</i>Add a new address</button>';
    $("#mfName").value = name;
    $("#mfOrg").value = "City Care Clinic";
    $("#mfMail").value = u.id && u.id.includes("@") ? u.id : "asha@example.com";
    $("#mfTel").value = "98765 43210";
    $("#maForm").addEventListener("submit", e => {
      e.preventDefault();
      const chk = [ [ "mfName", v => v.trim().length > 1 ], [ "mfMail", v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ], [ "mfTel", v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")) ] ];
      let okAll = true;
      chk.forEach(([id, f]) => {
        const el = $("#" + id), g = f(el.value);
        el.closest(".au-f").classList.toggle("bad", !g);
        if (!g && okAll) {
          okAll = false;
          el.focus();
        }
      });
      if (okAll) say("Your details have been saved.");
    });
    const tabs = $$(".ma-tab[data-t]"), ind = $(".ma-ind"), orb = window.CineOrb ? CineOrb($("#maStage")) : null, LK = {
      overview: 0,
      orders: 3,
      quotes: 1,
      addresses: 2,
      profile: 0
    };
    orb && orb.pose({
      x: .78,
      y: .3,
      z: 1.3,
      look: 0
    });
    const place = b => {
      if (ind) {
        ind.style.transform = `translateY(${b.offsetTop - 10}px)`;
        ind.style.height = b.offsetHeight + "px";
      }
    };
    const go = k => {
      tabs.forEach(b => {
        const on = b.dataset.t === k;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on);
        if (on) {
          place(b);
          b.scrollIntoView && innerWidth < 860 && b.scrollIntoView({
            inline: "center",
            block: "nearest"
          });
        }
      });
      $$(".ma-pane").forEach(p => {
        p.hidden = p.dataset.t !== k;
        p.classList.toggle("on", p.dataset.t === k);
      });
      orb && orb.look(LK[k]);
      try {
        history.replaceState(null, "", "#" + k);
      } catch (err) {}
    };
    $(".ma-nav").addEventListener("click", e => {
      const b = e.target.closest(".ma-tab[data-t]");
      if (b) go(b.dataset.t);
    });
    $(".ma-body").addEventListener("click", e => {
      const g = e.target.closest("[data-go]");
      if (g) {
        go(g.dataset.go);
        scrollTo({
          top: 0,
          behavior: reduce ? "auto" : "smooth"
        });
      }
      const o = e.target.closest("[data-ord]");
      if (o) location.href = "orderdetails.html?ref=" + o.dataset.ord;
    });
    $("#maOut").addEventListener("click", () => {
      try {
        sessionStorage.removeItem("medfaz-user");
      } catch (err) {}
    });
    requestAnimationFrame(() => place($(".ma-tab.on")));
    addEventListener("resize", () => place($(".ma-tab.on")));
    const h0 = location.hash.slice(1);
    if (LK[h0] != null && h0 !== "overview") go(h0);
    if (hasGsap && !reduce) {
      gsap.from(".ma-av", {
        scale: 0,
        rotate: -40,
        duration: 1.1,
        ease: "back.out(2)",
        delay: .2
      });
      gsap.from(".ma-title, .ma-sub, .ma-head .eyebrow, .ma-acts", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".ma-nav, .ma-stats li, .ma-two > *, .ma-pane.on > .ma-card", {
        y: 50,
        opacity: 0,
        duration: 1.1,
        stagger: .07,
        ease: "expo.out",
        delay: .45
      });
    }
  }
  if (page === "orderdetails") {
    const P = id => products.find(p => p.id === id) || products[0];
    const DB = {
      "MF-261114-4821": [ "14 Nov 2026", [ [ "bp", 2 ], [ "thermo", 10 ], [ "firstaid", 5 ] ], 2, "On the way", "w", "Thu, 19 Nov · by 6 pm" ],
      "MF-261109-3317": [ "9 Nov 2026", [ [ "n95", 200 ], [ "masks", 200 ] ], 4, "Delivered", "d", "Delivered 12 Nov" ],
      "MF-261102-2290": [ "2 Nov 2026", [ [ "syringe", 500 ], [ "firstaid", 12 ] ], 4, "Delivered", "d", "Delivered 5 Nov" ],
      "MF-261116-5102": [ "16 Nov 2026", [ [ "stethoscope", 4 ], [ "ir", 2 ] ], 0, "Processing", "p", "Dispatch by Wed, 18 Nov" ],
      "MF-261025-1874": [ "25 Oct 2026", [ [ "masks", 100 ], [ "syringe", 150 ], [ "thermo", 10 ] ], 4, "Delivered", "d", "Delivered 28 Oct" ],
      "MF-261018-1420": [ "18 Oct 2026", [ [ "bp", 4 ] ], 4, "Delivered", "d", "Delivered 21 Oct" ]
    };
    const ref = (new URLSearchParams(location.search).get("ref") || "").toUpperCase(), key = DB[ref] ? ref : "MF-261114-4821", o = DB[key];
    const [date, items, stage, status, cls, eta] = o, units = items.reduce((s, x) => s + x[1], 0);
    document.title = key + " · Order Details · MedFaz";
    $("#odRef").textContent = key;
    $("#odCrumb").textContent = key;
    $("#odPlaced").textContent = "Placed on " + date;
    $("#odPill").textContent = status;
    $("#odPill").classList.add(cls);
    $("#odEta").textContent = eta;
    const ST = [ [ "Placed", date.replace(" 2026", "") ], [ "Packed", "Checked and sealed" ], [ "Dispatched", "Handed to courier" ], [ "Out for delivery", "With your courier" ], [ "Delivered", "Signed for" ] ];
    $("#odSteps").innerHTML = ST.map(([a, b], i) => `<li class="${i < stage ? "d" : i === stage ? "n" : ""}"><b>${a}</b><small>${b}</small></li>`).join("");
    const k = stage / (ST.length - 1);
    requestAnimationFrame(() => setTimeout(() => {
      $("#odBar").style.width = k * 100 + "%";
      $("#odVan").style.left = k * 100 + "%";
    }, 200));
    $("#odCount").textContent = `${items.length} products · ${units} units`;
    $("#odItems").innerHTML = items.map(([id, q]) => {
      const p = P(id);
      return `<li><a class="ct-ph" href="product.html?id=${p.id}"><img src="${IMG + p.img}" alt="${p.name}"></a><div><b>${p.name}</b><small>${p.line}</small><div class="tags"><span>Batch MF-B26${String(p.name.length * 37).padStart(3, "0")}</span><span>Seal checked</span></div></div><span class="q">× ${q}</span></li>`;
    }).join("");
    $("#odDel").innerHTML = [ [ "Deliver to", "City Care Clinic" ], [ "Address", "12 Lake Road, Sector 4, Pune 411001" ], [ "Delivery", stage >= 4 ? "Standard · delivered" : "Standard · 3 to 5 working days" ], [ "Courier", stage >= 2 ? "BlueDart · AWB 7710 2265 41" : "Assigned at dispatch" ], [ "Invoice", "GST invoice · emailed" ] ].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
    const LOG = [ [ "Order placed", date + ", 10:42 am" ], [ "Packed and checked", "Seal, batch and expiry verified" ], [ "Dispatched from Pune hub", "Courier picked up" ], [ "Out for delivery", "Courier is on the way" ], [ "Delivered", eta ] ];
    $("#odLog").innerHTML = LOG.slice(0, stage + 1).map(([a, b], i) => `<li class="${i < stage || stage === 4 ? "d" : "n"}"><b>${a}</b><small>${b}</small></li>`).reverse().join("");
    $("#odRe").addEventListener("click", () => {
      items.forEach(([id, q]) => cart.set(id, (cart.get(id) || 0) + q));
      saveCart();
      renderCart();
      say("All items added to your cart");
      setTimeout(() => {
        location.href = "addtocart.html";
      }, 900);
    });
    $("#odPrint").addEventListener("click", () => window.print());
    const orb = window.CineOrb ? CineOrb($("#odStage")) : null;
    orb && orb.pose({
      x: .8,
      y: .25,
      z: 1.3,
      look: {
        w: 3,
        d: 2,
        p: 1
      }[cls]
    });
    if (hasGsap && !reduce) {
      gsap.from(".od-crumb, .od-head > div > *, .ma-acts", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .07,
        ease: "expo.out",
        delay: .2
      });
      gsap.from(".od-journey", {
        y: 60,
        opacity: 0,
        scale: .97,
        duration: 1.3,
        ease: "expo.out",
        delay: .35
      });
      gsap.from(".od-grid .ma-card, .od-items li", {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: .06,
        ease: "expo.out",
        delay: .5
      });
    }
  }
  if (page === "allcatalog") {
    const hero = $("#acHero"), grid = $("#acGrid"), q = $("#acQ"), AR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const open = c => {
      location.href = "singlecatalog.html?c=" + c.id;
    };
    if (window.CatalogStage) CatalogStage($("#acStage"), hero, categories, {
      onPick: open,
      x: 2.7,
      my: -.6
    });
    addEventListener("scroll", () => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--p", Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))).toFixed(3));
    }, {
      passive: true
    });
    let sort = "az";
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      let list = categories.filter(c => !s || (c.name + " " + c.note + " " + c.items.join(" ")).toLowerCase().includes(s));
      list = list.slice().sort((a, b) => sort === "az" ? a.name.localeCompare(b.name) : b.count - a.count);
      grid.innerHTML = list.map(c => {
        const i = categories.indexOf(c);
        return `<a class="ac-card" href="singlecatalog.html?c=${c.id}"><div class="ac-cov"><img src="${IMG + c.img}" alt="" loading="lazy"><span class="ac-vol">CATALOG 2026 · VOL ${i + 1}</span><span class="ac-cnt">${c.count}+<small>products</small></span></div><div class="ac-bd"><h3>${c.name}</h3><p>${c.note}.</p><div class="ac-tags">${c.items.map(x => `<span>${x}</span>`).join("")}</div><div class="ac-ft"><b>Open catalog ${AR}</b><small>${Math.round(c.count * .4) + 12} pages</small></div></div></a>`;
      }).join("");
      $("#acEmpty").hidden = !!list.length;
      $$(".ac-card", grid).forEach(card => {
        card.addEventListener("pointermove", e => {
          if (reduce) return;
          const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          card.style.transform = `translateY(-10px) perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
        });
        card.addEventListener("pointerleave", () => {
          card.style.transform = "";
        });
      });
      if (hasGsap && !reduce) gsap.from($$(".ac-card", grid), {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: .07,
        ease: "expo.out"
      });
    };
    q.addEventListener("input", draw);
    $("#acSort").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      sort = b.dataset.s;
      $$("#acSort button").forEach(x => x.classList.toggle("on", x === b));
      draw();
    });
    draw();
    const film = $(".ac-film"), v = $("#acVid");
    addEventListener("scroll", () => {
      const r = film.getBoundingClientRect(), near = r.top < innerHeight * 1.3 && r.bottom > -200;
      if (near && v.dataset.src) {
        v.src = v.dataset.src;
        delete v.dataset.src;
      }
      if (!v.dataset.src && !reduce) near ? v.play().catch(() => {}) : v.pause();
      film.style.setProperty("--fy", ((r.top + r.height / 2 - innerHeight / 2) * -.12).toFixed(1));
    }, {
      passive: true
    });
    if (hasGsap && !reduce) {
      gsap.from(".ac-title > span", {
        yPercent: 110,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out",
        delay: .4
      });
      gsap.from(".ac-copy .eyebrow, .ac-lede, .ac-copy .au-scroll", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .7
      });
    }
  }
  if (page === "singlecatalog") {
    const id = new URLSearchParams(location.search).get("c"), cat = categories.find(c => c.id === id) || categories[0], ci = categories.indexOf(cat);
    const list = products.filter(p => p.dept === cat.id || cat.id === "care" && p.dept === "firstaid");
    document.title = cat.name + " Catalog · MedFaz";
    $("#scCrumb").textContent = cat.name;
    $("#scVol").textContent = "Catalog 2026 · Vol " + (ci + 1);
    $("#scName").innerHTML = cat.name.split(" ").slice(0, -1).join(" ") + (cat.name.includes(" ") ? " " : "") + "<em>" + cat.name.split(" ").slice(-1)[0] + ".</em>";
    $("#scNote").textContent = `${cat.note.charAt(0).toUpperCase() + cat.note.slice(1)}. Specifications, pack sizes and ordering codes for the ${cat.name.toLowerCase()} range.`;
    $("#scBg").style.backgroundImage = `url(${IMG + cat.img})`;
    $("#scStats").innerHTML = [ [ cat.count + "+", "Products" ], [ cat.items.length, "Ranges" ], [ Math.round(cat.count * .4) + 12, "Pages" ] ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("");
    const code = p => "MF-" + cat.id.slice(0, 3).toUpperCase() + "-" + String(100 + p.name.length * 7).slice(-3);
    const pages = [], pn = n => `<div class="pn"><span>MedFaz · ${cat.name}</span><span>${String(n).padStart(2, "0")}</span></div>`;
    pages.push(`<div class="fb-pg fb-cover"><img src="${IMG + cat.img}" alt=""><span class="lg">MedFaz</span><div class="in"><span class="k">CATALOG 2026 · VOL ${ci + 1}</span><h3>${cat.name}</h3><p>${cat.count}+ products · ${cat.note}</p></div></div>`);
    pages.push(`<div class="fb-pg"><span class="k">Inside this catalog</span><h4>Contents <em>.</em></h4><ul class="fb-toc">${cat.items.map((x, i) => `<li><b>${x}</b><span></span><span>${String(4 + i * 3).padStart(2, "0")}</span></li>`).join("")}<li><b>How to order</b><span></span><span>${String(4 + cat.items.length * 3).padStart(2, "0")}</span></li></ul>${pn(2)}</div>`);
    pages.push(`<div class="fb-pg"><span class="k">About this range</span><h4>Chosen for <em>daily use.</em></h4><div class="fb-ph cov"><img src="${IMG + cat.img}" alt=""></div><p>Every product in this catalog is stocked in our warehouse and checked for seal, batch and expiry before it ships.</p><p>Prices are shared on your quotation, with bulk pricing for clinics and hospitals.</p>${pn(3)}</div>`);
    list.forEach((p, i) => pages.push(`<div class="fb-pg"><span class="k">${p.group || cat.name} · ${String(i + 1).padStart(2, "0")}</span><div class="fb-ph">${p.tag ? `<span class="tg">${p.tag}</span>` : ""}<img src="${IMG + p.img}" alt="${p.name}"></div><h4>${p.name}</h4><p>${p.desc || p.line}</p><table class="fb-spec">${(p.specs || [ [ "Range", p.line ] ]).slice(0, 3).map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table><span class="fb-code">Order code ${code(p)}</span>${pn(4 + i)}</div>`));
    pages.push(`<div class="fb-pg fb-back"><span class="k">How to order</span><h4>Three steps <em>to your door.</em></h4><ol><li>Add products to your cart or list the order codes.</li><li>Receive your quotation with price and delivery date.</li><li>Confirm, and we pack and dispatch.</li></ol><p>Questions about a product? Our team replies within one working day.</p>${pn(pages.length + 1)}</div>`);
    if (pages.length % 2) pages.splice(pages.length - 1, 0, `<div class="fb-pg"><span class="k">Notes</span><h4>Need something <em>not listed?</em></h4><p>Our range grows every month. Tell us what you need and we will source it for you.</p>${pn(pages.length)}</div>`);
    const book = $("#fbBook"), single = () => innerWidth <= 760;
    let leaves = [], cur = 0;
    const build = () => {
      book.innerHTML = "";
      leaves = [];
      const s = single(), n = s ? pages.length : pages.length / 2;
      for (let i = 0; i < n; i++) {
        const L = document.createElement("div");
        L.className = "fb-leaf";
        L.innerHTML = s ? `<div class="fb-face f">${pages[i]}</div>` : `<div class="fb-face f">${pages[i * 2]}</div><div class="fb-face b">${pages[i * 2 + 1]}</div>`;
        book.appendChild(L);
        leaves.push(L);
        L.addEventListener("click", () => {
          i < cur ? go(cur - 1) : go(cur + 1);
        });
      }
      $("#fbRange").max = leaves.length;
      go(Math.min(cur, leaves.length), true);
    };
    const label = n => {
      const s = single();
      if (n === 0) return "Cover";
      if (n >= leaves.length && !s) return "Back cover";
      return s ? `Page ${n + 1} of ${pages.length}` : `Pages ${n * 2} – ${n * 2 + 1} of ${pages.length}`;
    };
    const go = (n, quick) => {
      n = Math.max(0, Math.min(leaves.length - (single() ? 1 : 0), n));
      cur = n;
      leaves.forEach((L, i) => {
        const t = i < n;
        if (L.classList.contains("t") !== t && !quick) {
          L.classList.add("turning");
          setTimeout(() => L.classList.remove("turning"), 1100);
        }
        L.classList.toggle("t", t);
        L.style.zIndex = t ? i + 1 : leaves.length - i;
      });
      if (!single()) book.style.setProperty("--shift", n === 0 ? -.25 : n >= leaves.length ? .25 : 0);
      $("#fbRange").value = n;
      $("#fbPage").textContent = label(n);
      $("#fbPrev").disabled = n === 0;
      $("#fbNext").disabled = n >= leaves.length - (single() ? 1 : 0);
    };
    $("#fbPrev").addEventListener("click", () => go(cur - 1));
    $("#fbNext").addEventListener("click", () => go(cur + 1));
    $("#fbRange").addEventListener("input", e => go(+e.target.value));
    $("#fb").addEventListener("keydown", e => {
      if (e.key === "ArrowRight") {
        go(cur + 1);
        e.preventDefault();
      }
      if (e.key === "ArrowLeft") {
        go(cur - 1);
        e.preventDefault();
      }
    });
    let sx = null;
    $("#fb").addEventListener("pointerdown", e => {
      sx = e.clientX;
    });
    addEventListener("pointerup", e => {
      if (sx == null) return;
      const d = e.clientX - sx;
      sx = null;
      if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1));
    });
    let wasSingle = single();
    addEventListener("resize", () => {
      if (single() !== wasSingle) {
        wasSingle = single();
        build();
      }
    });
    build();
    $("#scGrid").innerHTML = list.map(p => `<a class="sc-card" href="product.html?id=${p.id}"><div class="ct-ph"><img src="${IMG + p.img}" alt="" loading="lazy"></div><b>${p.name}</b><small>${p.line}</small><span class="go">View product →</span></a>`).join("");
    const VID = {
      lab: "lab",
      diagnostics: "doctor",
      protection: "hospital",
      care: "hospital",
      surgical: "hospital",
      mobility: "hospital"
    }[cat.id] || "lab", v = $("#scVid");
    v.poster = `${IMG}real-${VID}-poster.webp`;
    v.dataset.src = `${IMG}real-${VID}.mp4`;
    const film = $(".ac-film");
    addEventListener("scroll", () => {
      const r = film.getBoundingClientRect(), near = r.top < innerHeight * 1.3 && r.bottom > -200;
      if (near && v.dataset.src) {
        v.src = v.dataset.src;
        delete v.dataset.src;
      }
      if (!v.dataset.src && !reduce) near ? v.play().catch(() => {}) : v.pause();
      film.style.setProperty("--fy", ((r.top + r.height / 2 - innerHeight / 2) * -.12).toFixed(1));
    }, {
      passive: true
    });
    if (hasGsap && !reduce) {
      gsap.from(".sc-head > div > *, .sc-stats li, .od-crumb", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .06,
        ease: "expo.out",
        delay: .2
      });
      gsap.from("#fbBook", {
        y: 120,
        rotateX: 40,
        opacity: 0,
        duration: 1.6,
        ease: "expo.out",
        delay: .4
      });
      setTimeout(() => {
        if (cur === 0) go(1);
      }, 1900);
    }
  }
  if (page === "subcategory") {
    const qs = new URLSearchParams(location.search), cat = categories.find(c => c.id === qs.get("c")) || categories[0], si = Math.max(0, Math.min(cat.items.length - 1, +qs.get("s") || 0)), sub = cat.items[si];
    let MODEL = {
      diagnostics: [ "stethoscope", 3.4 ],
      surgical: [ "surgical_set", 2.8 ],
      care: [ "first_aid_kit", 2.4 ],
      mobility: [ "wheelchair", 2.9 ],
      lab: [ "microscope", 3 ]
    }[cat.id];
    const SUBM = [ [ /bp/i, [ "bp_monitor", 2.6 ] ], [ /oxim/i, [ "pulse_oximeter", 2.2 ] ], [ /thermo/i, [ "thermometer", 2.8 ] ], [ /wheel/i, [ "wheelchair", 2.9 ] ], [ /syring/i, [ "syringe", 3 ] ], [ /micro/i, [ "microscope", 3 ] ], [ /scalpel|forcep|scissor|needle/i, [ "surgical_set", 2.8 ] ] ].find(([r]) => r.test(sub));
    if (SUBM) MODEL = SUBM[1];
    document.title = sub + " · " + cat.name + " · MedFaz";
    $("#sbCat").textContent = cat.name;
    $("#sbCat").href = "department.html?d=" + cat.id;
    $("#sbCrumb").textContent = sub;
    $("#sbKick").textContent = cat.name;
    const w = sub.split(" ");
    $("#sbName").innerHTML = (w.length > 1 ? w.slice(0, -1).join(" ") + " " : "Every ") + "<em>" + w.slice(-1)[0].toLowerCase() + ".</em>";
    $("#sbLede").textContent = `Every ${sub.toLowerCase()} we stock, checked for seal, batch and expiry before it ships. Compare models, read the buying guide and order for your clinic or hospital.`;
    $("#sbSubs").innerHTML = cat.items.map((x, i) => `<a href="subcategory.html?c=${cat.id}&s=${i}" class="${i === si ? "on" : ""}" ${i === si ? 'aria-current="page"' : ""}>${x}</a>`).join("");
    let list = products.filter(p => p.dept === cat.id || cat.id === "care" && p.dept === "firstaid");
    const rel = products.filter(p => !list.includes(p)).slice(0, Math.max(0, 6 - list.length));
    const all = list.concat(rel);
    $("#sbFacts").innerHTML = [ [ Math.max(12, Math.round(cat.count / cat.items.length)) + "+", "Models in stock" ], [ "24 h", "Dispatch" ], [ "GST", "Invoice" ] ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("");
    if (MODEL && window.ModelStage) ModelStage($("#sbStage"), "assets/models/" + MODEL[0] + ".glb", {
      size: MODEL[1],
      onFail: () => {
        $("#sbFallback").src = IMG + cat.img;
        $("#sbFallback").hidden = false;
      }
    }); else {
      $("#sbFallback").src = IMG + cat.img;
      $("#sbFallback").hidden = false;
      $(".sb-drag").hidden = true;
    }
    const pick = new Set;
    let filt = "all", sort = "pop";
    const draw = () => {
      let L = all.filter(p => filt === "all" || (filt === "best" ? /best|popular/i.test(p.tag || "") || all.indexOf(p) < 2 : /off|offer|%/i.test(p.tag || "")));
      if (sort === "az") L = L.slice().sort((a, b) => a.name.localeCompare(b.name));
      if (sort === "za") L = L.slice().sort((a, b) => b.name.localeCompare(a.name));
      $("#slCount").textContent = L.length;
      $("#sbItems").innerHTML = L.length ? L.map(p => `<article class="sb-it"><div class="ph">${p.tag ? `<span class="tg${/off|%/i.test(p.tag) ? " o" : ""}">${p.tag}</span>` : ""}<label class="sb-ck"><input type="checkbox" data-c="${p.id}" ${pick.has(p.id) ? "checked" : ""}>Compare</label><img src="${IMG + p.img}" alt="${p.name}" loading="lazy" class="${/\.jpg$/.test(p.img) ? "cov" : ""}"></div><div class="bd"><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p>${p.line}</p><ul>${(p.specs || []).slice(0, 2).map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join("")}</ul><div class="ft"><button type="button" data-add="${p.id}">Add to cart</button><a href="product.html?id=${p.id}">Details</a></div></div></article>`).join("") : '<p class="ac-empty">No products match this filter.</p>';
      if (hasGsap && !reduce) gsap.from($$(".sb-it"), {
        y: 50,
        opacity: 0,
        duration: .9,
        stagger: .06,
        ease: "expo.out"
      });
    };
    $("#sbF").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      filt = b.dataset.f;
      $$("#sbF button").forEach(x => x.classList.toggle("on", x === b));
      draw();
    });
    $("#sbSort").addEventListener("change", e => {
      sort = e.target.value;
      draw();
    });
    const cmp = () => {
      $("#sbCmp").hidden = !pick.size;
      $("#sbCmpT").textContent = `${pick.size} selected`;
      $("#sbCmpGo").href = "compare.html?ids=" + [ ...pick ].join(",");
    };
    $("#sbItems").addEventListener("change", e => {
      const c = e.target.closest("[data-c]");
      if (!c) return;
      if (c.checked) {
        if (pick.size >= 3) {
          c.checked = false;
          say("You can compare up to 3 products.");
          return;
        }
        pick.add(c.dataset.c);
      } else pick.delete(c.dataset.c);
      cmp();
    });
    $("#sbItems").addEventListener("click", e => {
      const b = e.target.closest("[data-add]");
      if (!b) return;
      cart.set(b.dataset.add, (cart.get(b.dataset.add) || 0) + 1);
      saveCart();
      renderCart();
      b.textContent = "Added";
      b.classList.add("ok");
      say("Added to cart");
      setTimeout(() => {
        b.textContent = "Add to cart";
        b.classList.remove("ok");
      }, 1800);
    });
    $("#sbCmpX").addEventListener("click", () => {
      pick.clear();
      $$("#sbItems [data-c]").forEach(c => {
        c.checked = false;
      });
      cmp();
    });
    draw();
    $("#sgName").textContent = "the right " + sub.toLowerCase().replace(/s$/, "") + ".";
    const G = [ [ "Check what you will measure or do", "List the daily tasks first: patient type, how often it is used and by whom." ], [ "Look at certification", "Choose products with the marks and documents your facility needs for audits." ], [ "Think about consumables", "Cuffs, probes, batteries or refills: make sure they are easy to reorder." ], [ "Plan for volume", "Buying for more than one room? Ask for bulk pricing on one invoice." ] ];
    $("#sbGuide").innerHTML = G.map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join("");
    if (hasGsap && !reduce) {
      gsap.from(".sb-copy > *", {
        y: 36,
        opacity: 0,
        duration: 1.1,
        stagger: .07,
        ease: "expo.out",
        delay: .2
      });
      if (window.ScrollTrigger) gsap.from(".sb-gl li", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: .1,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ".sb-guide",
          start: "top 70%"
        }
      });
    }
  }
  if (page === "gallery") {
    const G = [ [ "cat-diagnostics.jpg", "Diagnostic devices", "Products", .67 ], [ "real-lab", "Inside a working laboratory", "Video", 1.78 ], [ "cat-surgical.jpg", "Surgical instruments", "Products", .67 ], [ "promo-lab.jpg", "Laboratory supplies", "Facilities", 1.5 ], [ "real-pharmacy", "Pharmacy restock", "Video", 1.78 ], [ "cat-mobility.jpg", "Mobility aids", "Products", 1.5 ], [ "sub-patient-monitor.jpg", "Patient monitoring", "Facilities", .67 ], [ "cat-patient-care.jpg", "Patient care", "Products", 1.78 ], [ "real-hospital", "Hospital corridors", "Video", 1.78 ], [ "cat-protection.jpg", "Protective wear", "Products", 1.5 ], [ "sub-pulse-oximeter.jpg", "Pulse oximeters", "Products", 1.78 ], [ "cat-laboratory.jpg", "Laboratory", "Facilities", .67 ], [ "real-doctor", "Clinics and doctors", "Video", .56 ], [ "sub-glucometer.jpg", "Glucose meters", "Products", 1.5 ] ];
    const items = G.map(([f, t, k, w]) => {
      const v = !/\./.test(f);
      return {
        src: IMG + (v ? f + "-poster.webp" : f),
        video: v ? IMG + f + ".mp4" : null,
        title: t,
        kind: k,
        w: w
      };
    });
    const hero = $("#glHero"), lb = $("#glLb"), fig = $("#glFig");
    let cur = 0, view = items.map((_, i) => i);
    const show = i => {
      cur = (i + items.length) % items.length;
      const it = items[cur];
      fig.innerHTML = (it.video ? `<video src="${it.video}" poster="${it.src}" autoplay muted loop playsinline controls></video>` : `<img src="${it.src}" alt="${it.title}">`) + `<figcaption><span class="mono">${it.kind}</span><b>${it.title}</b><small>${cur + 1} of ${items.length}</small></figcaption>`;
    };
    const open = i => {
      show(i);
      lb.hidden = false;
      document.documentElement.style.overflow = "hidden";
      window.lenis && lenis.stop();
      $("#glX").focus();
    };
    const close = () => {
      lb.hidden = true;
      fig.innerHTML = "";
      document.documentElement.style.overflow = "";
      window.lenis && lenis.start();
    };
    $("#glX").addEventListener("click", close);
    $("#glP").addEventListener("click", () => show(cur - 1));
    $("#glN").addEventListener("click", () => show(cur + 1));
    lb.addEventListener("click", e => {
      if (e.target === lb) close();
    });
    addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
    if (window.GalleryRing) GalleryRing($("#glStage"), hero, items, open);
    addEventListener("scroll", () => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--p", Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))).toFixed(3));
    }, {
      passive: true
    });
    const grid = $("#glGrid");
    const draw = f => {
      grid.innerHTML = items.map((it, i) => [ it, i ]).filter(([it]) => f === "all" || it.kind === f).map(([it, i]) => `<button type="button" class="gl-it" data-i="${i}" aria-label="Open ${it.title}">${it.video ? `<video muted loop playsinline preload="none" poster="${it.src}" data-v="${it.video}"></video><span class="gl-play">Film</span>` : `<img src="${it.src}" alt="" loading="lazy">`}<span class="gl-cap"><span class="mono">${it.kind}</span><b>${it.title}</b></span></button>`).join("");
      $$(".gl-it", grid).forEach(b => {
        const v = $("video", b);
        if (v) {
          b.addEventListener("pointerenter", () => {
            if (v.dataset.v) {
              v.src = v.dataset.v;
              delete v.dataset.v;
            }
            if (!reduce) v.play().catch(() => {});
          });
          b.addEventListener("pointerleave", () => v.pause());
        }
      });
      if (hasGsap && !reduce) gsap.from($$(".gl-it", grid), {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: .05,
        ease: "expo.out"
      });
    };
    grid.addEventListener("click", e => {
      const b = e.target.closest(".gl-it");
      if (b) open(+b.dataset.i);
    });
    $("#glF").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("#glF button").forEach(x => x.classList.toggle("on", x === b));
      draw(b.dataset.f);
    });
    draw("all");
    if (hasGsap && !reduce) gsap.from(".gl-title > span", {
      yPercent: 110,
      duration: 1.4,
      stagger: .12,
      ease: "expo.out",
      delay: .5
    });
  }
  if (page === "section") {
    const P = id => products.find(p => p.id === id);
    const SEC = [ [ "ward", "Hospital ward", "essentials.", "Monitoring, infection control and nursing supplies for a general ward.", "real-hospital", [ [ "bp", 4 ], [ "ir", 4 ], [ "n95", 200 ], [ "masks", 300 ], [ "syringe", 500 ], [ "firstaid", 4 ] ] ], [ "clinic", "Clinic", "starter kit.", "Everything a new consulting room needs on day one.", "real-doctor", [ [ "stethoscope", 2 ], [ "bp", 2 ], [ "thermo", 4 ], [ "firstaid", 2 ], [ "masks", 100 ] ] ], [ "lab", "Laboratory", "bench.", "Glassware, instruments and protective wear for a working lab bench.", "real-lab", products.filter(p => p.dept === "lab").map(p => [ p.id, 4 ]).concat([ [ "masks", 100 ], [ "n95", 50 ] ]) ], [ "pharmacy", "Pharmacy", "counter.", "Fast-moving counter stock and diagnostics customers ask for.", "real-pharmacy", [ [ "thermo", 20 ], [ "ir", 6 ], [ "masks", 500 ], [ "firstaid", 10 ], [ "bp", 6 ] ] ], [ "home", "Home care", "kit.", "For a patient recovering at home: monitoring, comfort and safety.", "real-hospital", products.filter(p => p.dept === "mobility").map(p => [ p.id, 1 ]).concat([ [ "bp", 1 ], [ "thermo", 1 ], [ "firstaid", 1 ] ]) ] ].map(([k, a, b, d, v, it]) => ({
      k: k,
      a: a,
      b: b,
      d: d,
      v: v,
      it: it.filter(([id]) => P(id))
    }));
    const AR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    $("#seTrack").innerHTML = SEC.map((s, i) => `<article class="se-p"><div class="ph"><video muted loop playsinline preload="none" poster="${IMG}${s.v}-poster.webp" data-src="${IMG}${s.v}.mp4"></video></div><div class="bd"><h2>${s.a}<em>${s.b}</em></h2><p>${s.d}</p><ul>${s.it.slice(0, 5).map(([id]) => `<li>${P(id).name}</li>`).join("")}</ul><button type="button" class="btn go" data-sec="${i}">Build this section ${AR}</button></div></article>`).join("");
    const hero = $("#seHero"), H = $("#seH"), track = $("#seTrack"), panels = $$(".se-p", track), vids = $$("video", track);
    const fit = () => {
      H.style.height = reduce ? "auto" : track.scrollWidth - innerWidth + innerHeight * 1.2 + "px";
    };
    fit();
    addEventListener("resize", fit);
    const tick = () => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--p", Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))).toFixed(4));
      if (reduce) return;
      const h = H.getBoundingClientRect(), k = Math.max(0, Math.min(1, -h.top / (h.height - innerHeight))), max = track.scrollWidth - innerWidth;
      track.style.transform = `translate3d(${(-k * max).toFixed(1)}px,0,0)`;
      $("#seProg").style.width = k * 100 + "%";
      panels.forEach((p, i) => {
        const b = p.getBoundingClientRect(), t = (b.left + b.width / 2 - innerWidth / 2) / innerWidth;
        p.style.setProperty("--t", t.toFixed(3));
        const v = vids[i], near = h.top < innerHeight && h.bottom > 0 && b.right > -200 && b.left < innerWidth + 200;
        if (near && v.dataset.src) {
          v.src = v.dataset.src;
          delete v.dataset.src;
        }
        if (!v.dataset.src) near ? v.play().catch(() => {}) : v.pause();
      });
    };
    addEventListener("scroll", tick, {
      passive: true
    });
    tick();
    let cur = 0;
    const pick = new Map;
    const draw = () => {
      const s = SEC[cur];
      $$("#seTabs button").forEach((b, i) => b.classList.toggle("on", i === cur));
      $("#seSumT").textContent = s.a + " " + s.b.replace(".", "");
      $("#seList").innerHTML = s.it.map(([id, q]) => {
        const p = P(id), on = pick.has(id);
        return `<li class="se-li"><input type="checkbox" id="se_${id}" data-id="${id}" ${on ? "checked" : ""}><label for="se_${id}"><img src="${IMG + p.img}" alt=""><span><b>${p.name}</b><small>${p.line}</small></span><span class="q"><button type="button" data-d="-1" data-id="${id}" aria-label="Fewer">−</button><output>${pick.get(id) || q}</output><button type="button" data-d="1" data-id="${id}" aria-label="More">+</button></span></label></li>`;
      }).join("");
      sum();
    };
    const sum = () => {
      let n = 0, u = 0;
      pick.forEach(q => {
        n++;
        u += q;
      });
      $("#seN").textContent = n;
      $("#seU").textContent = u;
      $("#seAdd").disabled = !n;
    };
    $("#seTabs").innerHTML = SEC.map(s => `<button type="button">${s.a}</button>`).join("");
    const load = i => {
      cur = i;
      pick.clear();
      SEC[i].it.forEach(([id, q]) => pick.set(id, q));
      draw();
    };
    $("#seTabs").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (b) load($$("#seTabs button").indexOf(b));
    });
    $("#seList").addEventListener("change", e => {
      const c = e.target.closest("[data-id]");
      if (!c || c.type !== "checkbox") return;
      const q = SEC[cur].it.find(([id]) => id === c.dataset.id)[1];
      c.checked ? pick.set(c.dataset.id, +c.nextElementSibling.querySelector("output").textContent || q) : pick.delete(c.dataset.id);
      sum();
    });
    $("#seList").addEventListener("click", e => {
      const b = e.target.closest("[data-d]");
      if (!b) return;
      e.preventDefault();
      const o = b.parentNode.querySelector("output"), v = Math.max(1, +o.textContent + +b.dataset.d * (+o.textContent >= 50 ? 10 : 1));
      o.textContent = v;
      if (pick.has(b.dataset.id)) pick.set(b.dataset.id, v);
      sum();
    });
    $("#seAdd").addEventListener("click", () => {
      pick.forEach((q, id) => cart.set(id, (cart.get(id) || 0) + q));
      saveCart();
      renderCart();
      say(`${pick.size} products added to your cart`);
      $("#seAdd").textContent = "Added";
      setTimeout(() => {
        $("#seAdd").textContent = "Add all to cart";
      }, 1800);
    });
    track.addEventListener("click", e => {
      const b = e.target.closest("[data-sec]");
      if (!b) return;
      load(+b.dataset.sec);
      const top = $(".se-kit").getBoundingClientRect().top + scrollY - 80;
      window.lenis ? lenis.scrollTo(top, {
        duration: 1.4
      }) : scrollTo({
        top: top,
        behavior: "smooth"
      });
    });
    load(0);
    if (hasGsap && !reduce) {
      gsap.from(".se-title > span", {
        yPercent: 110,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out",
        delay: .3
      });
      gsap.from(".se-copy .eyebrow, .se-lede", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        delay: .6
      });
      gsap.from(".se-win", {
        y: 120,
        opacity: 0,
        duration: 1.6,
        ease: "expo.out",
        delay: .5
      });
    }
  }
  if (page === "sitemap") {
    const map = $("#smMap"), cv = $("#smCanvas"), ctx = cv.getContext("2d"), nodes = $$(".sm-node"), hubs = $$(".sm-hub");
    const G = [ "shop", "dept", "serve", "company" ], C = {
      shop: [ .14, .36 ],
      dept: [ .36, .66 ],
      serve: [ .56, .3 ],
      company: [ .78, .62 ]
    };
    let W = 0, H = 0, hover = null, q = "";
    const pos = new Map;
    const lay = () => {
      W = map.clientWidth;
      H = map.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const small = W < 700;
      G.forEach(g => {
        const list = nodes.filter(n => n.dataset.g === g), [cx, cy] = small ? [ .5, (G.indexOf(g) + .5) / 4 ] : C[g], R = small ? Math.min(W * .34, 120) : Math.min(W * .085, 130) + list.length * 2.5;
        const hx = cx * W, hy = cy * H;
        pos.set("hub-" + g, [ hx, hy ]);
        list.forEach((n, i) => {
          const a = i / list.length * 6.283 + G.indexOf(g) * .7 + .35;
          const r = R * (i % 2 ? 1.12 : .74) * (list.length > 10 ? 1.18 : 1);
          pos.set(n, [ Math.min(W - 150, Math.max(18, hx + Math.cos(a) * r * (small ? 1.1 : 1.3))), Math.min(H - 20, Math.max(16, hy + Math.sin(a) * r * (small ? .55 : .85))), a ]);
        });
      });
      const ps = Array.from(pos.values());
      for (let k = 0; k < 4; k++) ps.forEach((p, i) => ps.forEach((q, j) => {
        if (j <= i) return;
        const dx = Math.abs(p[0] - q[0]), dy = q[1] - p[1];
        if (dx < 110 && Math.abs(dy) < 22) {
          const s = (22 - Math.abs(dy)) / 2 + 1, d = dy >= 0 ? 1 : -1;
          p[1] = Math.max(16, Math.min(H - 20, p[1] - s * d));
          q[1] = Math.max(16, Math.min(H - 20, q[1] + s * d));
        }
      }));
    };
    lay();
    window.addEventListener("resize", lay);
    nodes.forEach(n => {
      n.addEventListener("mouseenter", () => {
        hover = n;
      });
      n.addEventListener("mouseleave", () => {
        hover = null;
      });
      n.addEventListener("focus", () => {
        hover = n;
      });
      n.addEventListener("blur", () => {
        hover = null;
      });
    });
    const match = n => !q || n.textContent.toLowerCase().includes(q);
    const draw = now => {
      requestAnimationFrame(draw);
      ctx.clearRect(0, 0, W, H);
      const t = reduce ? 0 : now * 25e-5;
      hubs.forEach(h => {
        const g = h.dataset.g, [x, y] = pos.get("hub-" + g);
        h.style.transform = `translate(${x}px, ${y}px)`;
        const on = !hover || hover.dataset.g === g;
        h.classList.toggle("dim", !on);
      });
      nodes.forEach((n, i) => {
        const p = pos.get(n);
        if (!p) return;
        const x = p[0] + Math.sin(t * 3 + i) * 6, y = p[1] + Math.cos(t * 2.4 + i * 1.3) * 6;
        n.style.transform = `translate(${x}px, ${y}px)`;
        const [hx, hy] = pos.get("hub-" + n.dataset.g), m = match(n), act = hover ? hover === n || hover.dataset.g === n.dataset.g : m;
        n.classList.toggle("dim", !(m && (!hover || act)));
        n.classList.toggle("hit", !!q && m);
        const gr = ctx.createLinearGradient(hx, hy, x, y);
        gr.addColorStop(0, act && m ? "rgba(185,166,255,.55)" : "rgba(185,166,255,.08)");
        gr.addColorStop(1, act && m ? "rgba(143,240,200,.5)" : "rgba(143,240,200,.05)");
        ctx.strokeStyle = gr;
        ctx.lineWidth = hover === n ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
    };
    requestAnimationFrame(draw);
    const inp = $("#smQ"), cnt = $("#smCount"), links = $$(".sm-col li"), cols = $$(".sm-col");
    inp.addEventListener("input", () => {
      q = inp.value.trim().toLowerCase();
      let k = 0;
      links.forEach(li => {
        const m = !q || li.textContent.toLowerCase().includes(q);
        li.hidden = !m;
        if (m) k++;
      });
      cols.forEach(c => {
        c.hidden = !$$("li", c).some(li => !li.hidden);
      });
      cnt.textContent = q ? `${k} found` : `${links.length} pages`;
      $("#smNone").hidden = k > 0;
    });
    if (hasGsap && !reduce) {
      gsap.from(".sm-title span", {
        yPercent: 110,
        opacity: 0,
        duration: 1.4,
        stagger: .12,
        ease: "expo.out"
      });
      gsap.from(".sm-map", {
        opacity: 0,
        duration: 1.6,
        delay: .2,
        ease: "power2.out"
      });
    }
  }
};