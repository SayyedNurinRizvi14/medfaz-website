MedPage.init = function() {
  const deptName = id => (DEPTS.find(d => d.id === id) || {}).name || "";
  const icon = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.6l2.3 10.4a1.6 1.6 0 001.6 1.3h8.4a1.6 1.6 0 001.6-1.2L21 8H6"/><circle cx="9.6" cy="19.6" r="1.4"/><circle cx="17" cy="19.6" r="1.4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  const addToQuote = (id, n = 1) => {
    cart.set(id, (cart.get(id) || 0) + n);
    saveCart();
    renderCart();
    const p = products.find(x => x.id === id);
    say(`${p ? p.name : "Product"} added to your quote.`);
  };
  const P = id => products.find(p => p.id === id) || {};
  const ROOMS = [ {
    file: "assets/models/first_aid_kit.glb",
    size: 2.6,
    explode: .6,
    turn: -.5,
    id: "firstaid",
    dept: "firstaid"
  }, {
    file: "assets/models/bp_monitor.glb",
    size: 2.3,
    turn: .3,
    id: "bp",
    dept: "diagnostics"
  }, {
    file: "assets/models/pulse_oximeter.glb",
    size: 1.7,
    explode: .55,
    turn: .4,
    id: "pulse-oximeter",
    dept: "diagnostics"
  }, {
    file: "assets/models/syringe.glb",
    size: 3.7,
    explode: .5,
    tint: /liquid|blood/i,
    rot: [ 0, 0, -.5 ],
    id: "syringe",
    dept: "care"
  }, {
    file: "assets/models/microscope.glb",
    size: 2.5,
    turn: -.4,
    id: "microscope",
    dept: "lab",
    name: "Laboratory Microscope",
    line: "Binocular head · LED illumination",
    desc: "A teaching and clinical microscope with a binocular head, four objectives and LED illumination, for pathology and sample rooms.",
    specs: [ [ "Head", "Binocular, 360° rotation" ], [ "Objectives", "4x, 10x, 40x, 100x" ], [ "Light", "LED, adjustable" ] ]
  }, {
    file: "assets/models/wheelchair.glb",
    size: 2.9,
    turn: .7,
    id: "wheelchair",
    dept: "mobility"
  } ];
  const collSec = $("#catalog"), rail = $("#collRail");
  rail.innerHTML = ROOMS.map((r, i) => `<li><span class="mono">0${i + 1}</span><b>${deptName(r.dept)}</b></li>`).join("");
  if ($("#collT")) $("#collT").textContent = String(ROOMS.length).padStart(2, "0");
  const info = r => Object.assign({}, P(r.id), r.name ? {
    name: r.name,
    line: r.line,
    desc: r.desc,
    specs: r.specs
  } : {});
  let ci = -1;
  const fillRoom = i => {
    const r = ROOMS[i], p = info(r);
    $("#collDept").textContent = deptName(r.dept);
    if ($("#collN")) $("#collN").textContent = String(i + 1).padStart(2, "0");
    $("#collName").textContent = p.name;
    $("#collLine").textContent = p.line || "";
    $("#collDesc").textContent = p.desc || "";
    $("#collSpecs").innerHTML = (p.specs || []).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    $$("li", rail).forEach((li, j) => {
      li.classList.toggle("on", j === i);
      li.classList.toggle("done", j < i);
    });
  };
  const onRoom = i => {
    if (i === ci) return;
    const dir = i > ci ? 1 : -1;
    ci = i;
    const parts = $$("#collCopy > *");
    if (!hasGsap || reduce) {
      fillRoom(i);
      return;
    }
    gsap.timeline().to(parts, {
      y: -20 * dir,
      opacity: 0,
      filter: "blur(6px)",
      duration: .35,
      stagger: .03,
      ease: "power2.in"
    }).add(() => fillRoom(i)).fromTo(parts, {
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
  fillRoom(0);
  ci = 0;
  window.ProductRooms && ProductRooms(collSec, $("#collCanvas"), ROOMS, onRoom);
  $("#collAdd").addEventListener("click", () => {
    const r = ROOMS[Math.max(ci, 0)];
    if (products.some(p => p.id === r.id)) addToQuote(r.id); else say("Noted. Our team will include this in your quotation.");
  });
  const intro = $("#collIntro"), ui = $(".coll-ui");
  const introTick = () => {
    const r = collSec.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (window.innerHeight * .9)));
    intro.style.opacity = (1 - p * 1.6).toFixed(3);
    intro.style.transform = `translateY(${(-p * 60).toFixed(1)}px) scale(${(1 + p * .06).toFixed(3)})`;
    ui.style.opacity = Math.min(1, Math.max(0, (p - .35) / .35)).toFixed(3);
  };
  window.addEventListener("scroll", introTick, {
    passive: true
  });
  introTick();
  const grid = $("#shopGrid");
  grid.innerHTML = products.map((p, i) => `\n    <article class="pcard scard2${p.cut === false ? " is-photo" : ""}" data-id="${p.id}" data-dept="${p.dept}" data-i="${i}">\n      <div class="pmedia${p.cut === false ? " photo" : ""}" data-qv="${p.id}">\n        ${p.tag ? `<span class="ptag">${p.tag}</span>` : ""}\n        <img src="${IMG + p.img}" alt="${p.name}" loading="lazy" data-fx="off">\n        <button type="button" class="pfav" aria-label="Save ${p.name}" aria-pressed="false">${icon.heart}</button>\n        <div class="pquick">\n          <button type="button" class="btn pview" data-qv="${p.id}">Quick view</button>\n          <button type="button" class="btn padd" data-add="${p.id}" aria-label="Add ${p.name} to cart">${icon.cart}</button>\n        </div>\n      </div>\n      <div class="pinfo">\n        <span class="mono">${deptName(p.dept)}</span>\n        <h3><a href="product.html?id=${encodeURIComponent(p.id)}" class="plink">${p.name}</a></h3>\n        <p>${p.line}</p>\n        <p class="plong">${p.desc}</p>\n        <button type="button" class="btn btn-line plist-add" data-add="${p.id}">Add to quote ${icon.plus}</button>\n      </div>\n    </article>`).join("");
  const cards = $$(".pcard", grid);
  try {
    (JSON.parse(localStorage.getItem("medfaz-saved")) || []).forEach(id => {
      const f = $(`.pcard[data-id="${id}"] .pfav`, grid);
      if (f) {
        f.setAttribute("aria-pressed", "true");
        f.classList.add("on");
      }
    });
  } catch (er) {}
  const chips = $("#shopChips");
  chips.innerHTML = DEPTS.map(d => {
    const n = d.id === "all" ? products.length : products.filter(p => p.dept === d.id).length;
    return n ? `<button type="button" role="tab" data-d="${d.id}"${d.id === "all" ? ' class="on" aria-selected="true"' : ' aria-selected="false"'}>${d.name}<sup>${n}</sup></button>` : "";
  }).join("");
  const pill = document.createElement("span");
  pill.className = "chip-pill";
  pill.setAttribute("aria-hidden", "true");
  chips.prepend(pill);
  const movePill = () => {
    const on = $("button.on", chips);
    if (!on) return;
    pill.style.width = on.offsetWidth + "px";
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  const state = {
    dept: "all",
    q: "",
    sort: "featured",
    view: "grid"
  };
  const apply = (animate = true) => {
    const flipState = animate && hasGsap && window.Flip && !reduce ? Flip.getState(cards) : null;
    const q = state.q.trim().toLowerCase();
    let shown = 0;
    cards.forEach(c => {
      const p = products.find(x => x.id === c.dataset.id);
      const ok = (state.dept === "all" || p.dept === state.dept) && (!q || (p.name + " " + p.line + " " + deptName(p.dept)).toLowerCase().includes(q));
      c.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    const order = [ ...cards ].sort((a, b) => {
      const A = products.find(x => x.id === a.dataset.id), B = products.find(x => x.id === b.dataset.id);
      if (state.sort === "az") return A.name.localeCompare(B.name);
      if (state.sort === "za") return B.name.localeCompare(A.name);
      if (state.sort === "dept") return DEPTS.findIndex(d => d.id === A.dept) - DEPTS.findIndex(d => d.id === B.dept) || A.name.localeCompare(B.name);
      return a.dataset.i - b.dataset.i;
    });
    order.forEach(c => grid.appendChild(c));
    grid.classList.toggle("as-list", state.view === "list");
    $("#shopCount").textContent = shown;
    $("#shopEmpty").hidden = shown > 0;
    if (flipState) {
      Flip.from(flipState, {
        duration: .8,
        ease: "expo.out",
        absolute: true,
        scale: true,
        nested: true,
        onEnter: els => gsap.fromTo(els, {
          opacity: 0,
          scale: .86,
          y: 40
        }, {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: .8,
          stagger: .04,
          ease: "expo.out"
        }),
        onLeave: els => gsap.to(els, {
          opacity: 0,
          scale: .86,
          duration: .4,
          ease: "power2.in"
        }),
        onComplete: () => ScrollTrigger.refresh()
      });
    }
  };
  chips.addEventListener("click", e => {
    const b = e.target.closest("button[data-d]");
    if (!b) return;
    $$("button", chips).forEach(x => {
      x.classList.toggle("on", x === b);
      x.setAttribute("aria-selected", x === b);
    });
    state.dept = b.dataset.d;
    movePill();
    apply();
  });
  let qt;
  $("#shopQ").addEventListener("input", e => {
    clearTimeout(qt);
    qt = setTimeout(() => {
      state.q = e.target.value;
      apply();
    }, 180);
  });
  $("#shopSort").addEventListener("change", e => {
    state.sort = e.target.value;
    apply();
  });
  $$(".shop-view button").forEach(b => b.addEventListener("click", () => {
    $$(".shop-view button").forEach(x => {
      x.classList.toggle("on", x === b);
      x.setAttribute("aria-pressed", x === b);
    });
    state.view = b.dataset.view;
    apply();
  }));
  apply(false);
  requestAnimationFrame(movePill);
  window.addEventListener("resize", movePill);
  document.fonts && document.fonts.ready.then(movePill);
  grid.addEventListener("click", e => {
    const add = e.target.closest("[data-add]"), fav = e.target.closest(".pfav"), qv = e.target.closest("[data-qv]");
    if (add) {
      e.stopPropagation();
      addToQuote(add.dataset.add);
      if (hasGsap) gsap.fromTo(add, {
        scale: .8
      }, {
        scale: 1,
        duration: .6,
        ease: "back.out(3)"
      });
      return;
    }
    if (fav) {
      e.stopPropagation();
      const on = fav.getAttribute("aria-pressed") !== "true";
      fav.setAttribute("aria-pressed", on);
      fav.classList.toggle("on", on);
      const pid = fav.closest("[data-id]").dataset.id;
      let sv = [];
      try {
        sv = JSON.parse(localStorage.getItem("medfaz-saved")) || [];
      } catch (er) {}
      sv = sv.filter(x => x !== pid);
      if (on) sv.push(pid);
      try {
        localStorage.setItem("medfaz-saved", JSON.stringify(sv));
      } catch (er) {}
      say(on ? "Saved to your wishlist." : "Removed from your wishlist.");
      return;
    }
    if (qv) openQuick(qv.dataset.qv);
  });
  if (finePointer && !reduce) cards.forEach(c => {
    const m = $(".pmedia", c);
    m.addEventListener("pointermove", e => {
      const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      m.style.transform = `perspective(900px) rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
    });
    m.addEventListener("pointerleave", () => {
      m.style.transform = "";
    });
  });
  if (hasGsap && !reduce) {
    gsap.set(grid, {
      perspective: 1400
    });
    ScrollTrigger.batch(cards, {
      start: "top 92%",
      once: true,
      onEnter: b => gsap.fromTo(b, {
        rotateX: -30,
        y: 110,
        opacity: 0,
        transformOrigin: "50% 100%"
      }, {
        rotateX: 0,
        y: 0,
        opacity: 1,
        duration: 1.4,
        stagger: .07,
        ease: "expo.out",
        clearProps: "transform,opacity"
      })
    });
    gsap.from(".shop-bar", {
      y: 30,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".shop-bar",
        start: "top 92%"
      }
    });
    gsap.fromTo(".ab-cta-card", {
      clipPath: "inset(8% 6% 8% 6% round 60px)"
    }, {
      clipPath: "inset(0% 0% 0% 0% round 36px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".ab-cta",
        start: "top 90%",
        end: "top 30%",
        scrub: true
      }
    });
  }
  const bar = $("#shopBar");
  const stuck = () => bar.classList.toggle("stuck", bar.getBoundingClientRect().top <= 86);
  window.addEventListener("scroll", stuck, {
    passive: true
  });
  stuck();
  let qvId = null, qn = 1;
  function openQuick(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    qvId = id;
    qn = 1;
    $("#qNum").textContent = 1;
    const img = $("#qvImg");
    img.src = IMG + p.img;
    img.alt = p.name;
    $(".qv-media").classList.toggle("photo", p.cut === false);
    $("#qvCat").textContent = deptName(p.dept);
    $("#qvName").textContent = p.name;
    $("#qvDesc").textContent = p.desc;
    $("#qvSpecs").innerHTML = p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    $("#qvAdd").textContent = "Add to quote";
    $("#qvMore").href = "product.html?id=" + encodeURIComponent(p.id);
    showLayer($("#qv"));
    if (hasGsap && !reduce) gsap.fromTo(".qv-body > *", {
      y: 20,
      opacity: 0
    }, {
      y: 0,
      opacity: 1,
      duration: .8,
      stagger: .05,
      ease: "expo.out",
      delay: .15
    });
  }
  window.openQuick = openQuick;
  $("#qvClose").addEventListener("click", () => hideLayer());
  $("#qv").addEventListener("click", e => {
    if (e.target === $("#qv")) hideLayer();
  });
  $("#qMinus").addEventListener("click", () => {
    qn = Math.max(1, qn - 1);
    $("#qNum").textContent = qn;
  });
  $("#qPlus").addEventListener("click", () => {
    qn = Math.min(999, qn + 1);
    $("#qNum").textContent = qn;
  });
  $("#qvAdd").addEventListener("click", () => {
    addToQuote(qvId, qn);
    hideLayer();
  });
  $("#bulkCart").addEventListener("click", () => showLayer($("#drawer")));
};