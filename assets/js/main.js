const $ = (s, r = document) => r.querySelector(s);

const $$ = (s, r = document) => [ ...r.querySelectorAll(s) ];

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const hasGsap = !!window.gsap;

if (hasGsap) gsap.registerPlugin(ScrollTrigger, ...window.SplitText ? [ SplitText ] : [], ...window.Flip ? [ Flip ] : []);

const icon = {
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.6l2.3 10.4a1.6 1.6 0 001.6 1.3h8.4a1.6 1.6 0 001.6-1.2L21 8H6"/><circle cx="9.6" cy="19.6" r="1.4"/><circle cx="17" cy="19.6" r="1.4"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>'
};

$("#cgrid").innerHTML = categories.map(c => `\n  <a class="ccard" href="department.html?d=${c.id}">\n    <div class="ccard-img"><img src="${IMG + c.img}" alt="${c.name}" loading="lazy"><span class="ccard-count mono">${c.count}+ products</span></div>\n    <div class="ccard-body">\n      <h3>${c.name}</h3>\n      <ul class="ccard-items">${c.items.map(x => `<li>${x}</li>`).join("")}</ul>\n      <span class="ccard-go">View products ${icon.arrow}</span>\n    </div>\n  </a>`).join("");

$("#megaCats").innerHTML = categories.map(c => `\n  <a href="department.html?d=${c.id}"><img src="${IMG + c.img}" alt="" loading="lazy"><span><b>${c.name}</b><small>${c.note}</small></span><span class="mono">${c.count}+</span></a>`).join("");

$("#mnavCats").innerHTML = categories.map(c => `<a href="department.html?d=${c.id}">${c.name}</a>`).join("");

const pgrid = $("#pgrid");

pgrid.innerHTML = products.map(p => `\n  <article class="pcard" data-id="${p.id}" data-group="${p.group}">\n    <div class="pmedia" data-qv="${p.id}">\n      ${p.tag ? `<span class="ptag${p.tag === "25% off" ? " hot" : ""}">${p.tag}</span>` : ""}\n      <img src="${IMG + p.img}" alt="${p.name}" loading="lazy">\n      <button type="button" class="pfav" aria-label="Save ${p.name}" aria-pressed="false">${icon.heart}</button>\n      <div class="pquick">\n        <button type="button" class="btn pview" data-qv="${p.id}">Quick view</button>\n        <button type="button" class="btn padd" data-add="${p.id}" aria-label="Add ${p.name} to cart">${icon.cart}</button>\n      </div>\n    </div>\n    <div class="pinfo">\n      <span class="mono">${p.group === "Care" ? "Care & First Aid" : p.group}</span>\n      <h3><a href="product.html?id=${encodeURIComponent(p.id)}" class="plink">${p.name}</a></h3>\n      <p>${p.line}</p>\n    </div>\n  </article>`).join("");

const promoIds = [ "bp", "ir", "thermo", "stethoscope" ];

$("#promoItems").innerHTML = promoIds.map(id => {
  const p = products.find(x => x.id === id);
  return `<li class="promo-item"><i>−25%</i><div class="pi-img"><img src="${IMG + p.img}" alt="${p.name}" loading="lazy"></div><b><a href="product.html?id=${encodeURIComponent(p.id)}" class="plink">${p.name}</a></b><span>${p.line}</span></li>`;
}).join("");

$("#subsTrack").innerHTML = subcategories.map(s => `\n  <a href="#products" class="scard">\n    <div class="smedia${s.cut ? " cut" : ""}"><img src="${IMG + s.img}" alt="${s.name}" loading="lazy"></div>\n    <div class="sinfo"><div><b>${s.name}</b><span>${s.count} products</span></div><i>${icon.arrow}</i></div>\n  </a>`).join("");

$("#subTotal").textContent = String(subcategories.length).padStart(2, "0");

$("#year").textContent = (new Date).getFullYear();

const toast = $("#toast");

let toastT;

const say = msg => {
  toast.textContent = msg;
  toast.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => toast.classList.remove("on"), 2400);
};

const scrim = $("#scrim");

let openLayer = null;

const lock = on => document.body.classList.toggle("lock", on);

function showLayer(el) {
  if (openLayer && openLayer !== el) hideLayer(openLayer);
  openLayer = el;
  el.classList.add("open");
  el.setAttribute("aria-hidden", "false");
  if (el !== $("#search")) scrim.classList.add("on");
  lock(true);
  if (window.lenis) window.lenis.stop();
}

function hideLayer(el = openLayer) {
  if (!el) return;
  el.classList.remove("open");
  el.setAttribute("aria-hidden", "true");
  scrim.classList.remove("on");
  openLayer = null;
  lock(false);
  if (window.lenis) window.lenis.start();
}

scrim.addEventListener("click", () => hideLayer());

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    hideLayer();
    closeMega();
    closeMenu();
  }
});

const cart = new Map;

const cartCount = $("#cartCount");

function renderCart() {
  const list = $("#cartList");
  let items = 0;
  list.innerHTML = [ ...cart.entries() ].map(([id, q]) => {
    const p = products.find(x => x.id === id);
    items += q;
    return `<li data-id="${id}"><div class="thumb"><img src="${IMG + p.img}" alt=""></div>\n      <div><b>${p.name}</b><small>${p.line}</small>\n      <div class="mini-qty"><button type="button" data-dec="${id}" aria-label="Decrease">−</button><output>${q}</output><button type="button" data-inc="${id}" aria-label="Increase">+</button></div></div>\n      <button type="button" class="rm" data-rm="${id}">Remove</button></li>`;
  }).join("");
  $("#cartEmpty").hidden = cart.size > 0;
  $("#cartItems").textContent = items;
  cartCount.textContent = items;
  cartCount.classList.remove("pop");
  void cartCount.offsetWidth;
  cartCount.classList.add("pop");
}

function addToCart(id, q = 1) {
  cart.set(id, (cart.get(id) || 0) + q);
  renderCart();
  const p = products.find(x => x.id === id);
  say(`${p.name} added to cart`);
}

$("#cartList").addEventListener("click", e => {
  const t = e.target.closest("button");
  if (!t) return;
  const id = t.dataset.inc || t.dataset.dec || t.dataset.rm;
  if (t.dataset.inc) cart.set(id, cart.get(id) + 1);
  if (t.dataset.dec) {
    const n = cart.get(id) - 1;
    n > 0 ? cart.set(id, n) : cart.delete(id);
  }
  if (t.dataset.rm) cart.delete(id);
  renderCart();
});

$("#cartOpen").addEventListener("click", () => showLayer($("#drawer")));

$("#cartClose").addEventListener("click", () => hideLayer());

$("#cartQuote").addEventListener("click", () => {
  if (!cart.size) {
    say("Add a product first to request a quotation");
    return;
  }
  hideLayer();
  say("Quotation request ready. Our team will contact you.");
});

renderCart();

pgrid.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  const fav = e.target.closest(".pfav");
  const qv = e.target.closest("[data-qv]");
  if (add) {
    addToCart(add.dataset.add);
    add.classList.add("done");
    add.innerHTML = icon.check;
    setTimeout(() => {
      add.classList.remove("done");
      add.innerHTML = icon.cart;
    }, 1400);
  } else if (fav) {
    const on = fav.classList.toggle("on");
    fav.setAttribute("aria-pressed", on);
    say(on ? "Saved to your list" : "Removed from your list");
  } else if (qv) openQuick(qv.dataset.qv);
});

let qvId = null, qvQty = 1;

function openQuick(id) {
  const p = products.find(x => x.id === id);
  qvId = id;
  qvQty = 1;
  $("#qvImg").src = IMG + p.img;
  $("#qvImg").alt = p.name;
  $("#qvCat").textContent = p.group === "Care" ? "Care & First Aid" : p.group;
  $("#qvName").textContent = p.name;
  $("#qvDesc").textContent = p.desc;
  $("#qvSpecs").innerHTML = p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  $("#qNum").textContent = qvQty;
  showLayer($("#qv"));
  if (hasGsap && !reduce) gsap.fromTo("#qvImg", {
    y: 30,
    rotate: -8,
    opacity: 0
  }, {
    y: 0,
    rotate: 0,
    opacity: 1,
    duration: .9,
    ease: "expo.out",
    delay: .1
  });
}

$("#qvClose").addEventListener("click", () => hideLayer());

$("#qv").addEventListener("click", e => {
  if (e.target === $("#qv")) hideLayer();
});

$("#qMinus").addEventListener("click", () => {
  qvQty = Math.max(1, qvQty - 1);
  $("#qNum").textContent = qvQty;
});

$("#qPlus").addEventListener("click", () => {
  qvQty = Math.min(99, qvQty + 1);
  $("#qNum").textContent = qvQty;
});

$("#qvAdd").addEventListener("click", () => {
  addToCart(qvId, qvQty);
  hideLayer();
});

const search = $("#search");

const sInput = $("#searchInput");

const sList = $("#searchList");

const index = [ ...products.map(p => ({
  name: p.name,
  sub: p.line,
  kind: p.group === "Care" ? "Care & First Aid" : p.group,
  img: p.img,
  cut: true,
  id: p.id
})), ...subcategories.map(s => ({
  name: s.name,
  sub: `${s.count} products`,
  kind: "Sub category",
  img: s.img,
  cut: !!s.cut
})), ...categories.map(c => ({
  name: c.name,
  sub: c.note,
  kind: "Category",
  img: c.img,
  cut: false
})) ];

function runSearch() {
  const q = sInput.value.trim().toLowerCase();
  if (!q) {
    sList.innerHTML = "";
    $("#searchHint").hidden = false;
    return;
  }
  $("#searchHint").hidden = true;
  const words = q.split(/\s+/);
  const hits = index.filter(r => words.every(w => (r.name + " " + r.sub + " " + r.kind).toLowerCase().includes(w))).slice(0, 8);
  sList.innerHTML = hits.length ? hits.map(r => `\n    <li><a href="${r.id ? "#products" : "#shop"}" ${r.id ? `data-open="${r.id}"` : ""}>\n      <span class="thumb"><img src="${IMG + r.img}" alt="" class="${r.cut ? "" : "cover"}"></span>\n      <span><b>${r.name}</b><small>${r.sub}</small></span><span class="mono">${r.kind}</span></a></li>`).join("") : `<li class="search-none">No match for “${sInput.value.trim()}”. Try “mask”, “thermometer” or “BP”.</li>`;
}

sInput.addEventListener("input", runSearch);

$("#searchOpen").addEventListener("click", () => {
  showLayer(search);
  setTimeout(() => sInput.focus(), 80);
});

$("#searchClose").addEventListener("click", () => hideLayer());

search.addEventListener("click", e => {
  if (e.target === search) hideLayer();
});

sList.addEventListener("click", e => {
  const a = e.target.closest("a");
  if (!a) return;
  e.preventDefault();
  hideLayer();
  if (a.dataset.open) setTimeout(() => openQuick(a.dataset.open), 300); else go(a.getAttribute("href"));
});

const hdr = $("#hdr");

const mega = $(".has-mega");

const megaBtn = $("#megaBtn");

let megaTimer;

const openMega = () => {
  clearTimeout(megaTimer);
  mega.classList.add("open");
  megaBtn.setAttribute("aria-expanded", "true");
};

const closeMega = () => {
  mega.classList.remove("open");
  megaBtn.setAttribute("aria-expanded", "false");
};

megaBtn.addEventListener("click", () => mega.classList.contains("open") ? closeMega() : openMega());

if (finePointer) {
  mega.addEventListener("pointerenter", openMega);
  mega.addEventListener("pointerleave", () => {
    megaTimer = setTimeout(closeMega, 180);
  });
}

$$(".mega a").forEach(a => a.addEventListener("click", closeMega));

const burger = $("#burger");

const mnav = $("#mnav");

function closeMenu() {
  if (!mnav.classList.contains("open")) return;
  mnav.classList.remove("open");
  burger.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  mnav.setAttribute("aria-hidden", "true");
  lock(false);
  if (window.lenis) window.lenis.start();
}

burger.addEventListener("click", () => {
  if (mnav.classList.contains("open")) {
    closeMenu();
    return;
  }
  mnav.classList.add("open");
  burger.classList.add("open");
  burger.setAttribute("aria-expanded", "true");
  mnav.setAttribute("aria-hidden", "false");
  lock(true);
  if (window.lenis) window.lenis.stop();
  if (hasGsap && !reduce) gsap.fromTo(".mnav-links a, .mnav-cats a, .mnav .btn", {
    y: 40,
    opacity: 0
  }, {
    y: 0,
    opacity: 1,
    duration: .8,
    stagger: .04,
    ease: "expo.out",
    delay: .15
  });
});

function go(hash) {
  const el = hash === "#top" ? document.body : $(hash);
  if (!el) return;
  if (window.lenis) window.lenis.scrollTo(hash === "#top" ? 0 : el, {
    offset: hash === "#top" ? 0 : -90,
    duration: 1.4
  }); else el.scrollIntoView({
    behavior: reduce ? "auto" : "smooth"
  });
}

document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.closest("#searchList")) return;
  const h = a.getAttribute("href");
  if (h.length < 2) return;
  e.preventDefault();
  closeMenu();
  closeMega();
  setTimeout(() => go(h), mnav.classList.contains("open") ? 300 : 0);
});

$("#toTop").addEventListener("click", () => go("#top"));

let lastY = 0;

const navLinks = $$(".hdr-nav > a");

const watched = [ "#categories", "#products", "#offers", "#shop", "#contact" ].map(id => $(id));

const tones = $$("[data-tone]");

function onScroll(y) {
  hdr.classList.toggle("solid", y > 40);
  let tone = "dark";
  tones.forEach(sec => {
    const r = sec.getBoundingClientRect();
    if (r.top <= 42 && r.bottom > 42) tone = sec.dataset.tone;
  });
  hdr.classList.toggle("on-light", tone === "light" && !mnav.classList.contains("open"));
  const down = y > lastY + 4, up = y < lastY - 4;
  if (down && y > window.innerHeight * .9 && !openLayer) {
    hdr.classList.add("hide");
    closeMega();
  }
  if (up || y < 200) hdr.classList.remove("hide");
  lastY = y;
  let current = "#top";
  watched.forEach(s => {
    if (s && s.getBoundingClientRect().top < window.innerHeight * .45) current = "#" + s.id;
  });
  navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === current));
}

const tabs = $("#tabs");

const ink = $("#tabInk");

function moveInk() {
  const on = $(".is-on", tabs);
  ink.style.width = on.offsetWidth + "px";
  ink.style.transform = `translateX(${on.offsetLeft - 5}px)`;
}

tabs.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.classList.contains("is-on")) return;
  $$("button", tabs).forEach(x => {
    x.classList.toggle("is-on", x === b);
    x.setAttribute("aria-selected", x === b);
  });
  moveInk();
  const f = b.dataset.f;
  const cards = $$(".pcard", pgrid);
  const state = hasGsap && window.Flip && !reduce ? Flip.getState(cards) : null;
  cards.forEach(c => {
    c.hidden = !(f === "all" || c.dataset.group === f);
  });
  if (state) {
    Flip.from(state, {
      duration: .75,
      ease: "expo.inOut",
      absolute: true,
      scale: true,
      onEnter: els => gsap.fromTo(els, {
        opacity: 0,
        scale: .85
      }, {
        opacity: 1,
        scale: 1,
        duration: .6,
        ease: "expo.out"
      }),
      onLeave: els => gsap.to(els, {
        opacity: 0,
        scale: .85,
        duration: .4
      }),
      onComplete: () => ScrollTrigger.refresh()
    });
  }
});

window.addEventListener("resize", moveInk);

if (finePointer && !reduce) {
  $$(".promo-item").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
  $$(".magnetic").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

const end = (() => {
  const d = new Date;
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  d.setHours(23, 59, 59, 0);
  return d.getTime();
})();

const pad = n => String(n).padStart(2, "0");

function tick() {
  const ms = Math.max(0, end - Date.now());
  $("#cD").textContent = pad(Math.floor(ms / 864e5));
  $("#cH").textContent = pad(Math.floor(ms / 36e5) % 24);
  $("#cM").textContent = pad(Math.floor(ms / 6e4) % 60);
  $("#cS").textContent = pad(Math.floor(ms / 1e3) % 60);
}

tick();

setInterval(tick, 1e3);

$("#newsForm").addEventListener("submit", e => {
  e.preventDefault();
  const input = $("#newsEmail");
  const msg = $("#newsMsg");
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  msg.classList.toggle("err", !ok);
  msg.textContent = ok ? "Subscribed. Watch your inbox for the next restock list." : "Enter a valid email address, for example name@clinic.com.";
  if (ok) input.value = "";
});

const loader = $("#loader");

const loaderBar = $("#loaderBar");

let shown = 0;

const loadTick = setInterval(() => {
  shown = Math.min(99, shown + 3 + Math.random() * 6);
  loaderBar.style.width = shown + "%";
}, 45);

let started = false;

function start() {
  if (started) return;
  started = true;
  clearInterval(loadTick);
  loaderBar.style.width = "100%";
  setTimeout(() => {
    loader.classList.add("done");
    intro();
  }, 260);
}

window.addEventListener("load", start);

setTimeout(start, 3500);

function intro() {
  moveInk();
  onScroll(window.scrollY);
  if (!hasGsap) {
    window.addEventListener("scroll", () => onScroll(window.scrollY), {
      passive: true
    });
    return;
  }
  if (window.Lenis && !reduce) {
    window.lenis = new Lenis({
      lerp: .085,
      wheelMultiplier: .95
    });
    window.lenis.on("scroll", ({scroll: scroll}) => {
      ScrollTrigger.update();
      onScroll(scroll);
    });
    gsap.ticker.add(t => window.lenis.raf(t * 1e3));
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener("scroll", () => onScroll(window.scrollY), {
      passive: true
    });
  }
  const slides = $$(".slide");
  const railItems = $$("#rail li");
  let current = 0;
  function showSlide(n) {
    if (n === current) return;
    const out = slides[current], inn = slides[n];
    const dir = n > current ? 1 : -1;
    current = n;
    railItems.forEach((li, i) => li.classList.toggle("is-on", i === n));
    if (reduce) {
      slides.forEach((s, i) => s.classList.toggle("is-on", i === n));
      return;
    }
    gsap.killTweensOf([ out, inn, ...$$(".lni, .slide-desc, .slide-cta, .eyebrow", out), ...$$(".lni, .slide-desc, .slide-cta, .eyebrow", inn) ]);
    gsap.to($$(".lni", out), {
      yPercent: -110 * dir,
      duration: .6,
      stagger: .05,
      ease: "power3.in"
    });
    gsap.to($$(".slide-desc, .slide-cta, .eyebrow", out), {
      opacity: 0,
      y: -16 * dir,
      duration: .4,
      onComplete: () => {
        if (current !== slides.indexOf(out)) out.classList.remove("is-on");
      }
    });
    inn.classList.add("is-on");
    gsap.fromTo($$(".lni", inn), {
      yPercent: 110 * dir
    }, {
      yPercent: 0,
      duration: 1.1,
      stagger: .08,
      ease: "expo.out",
      delay: .35
    });
    gsap.fromTo($$(".slide-desc, .slide-cta, .eyebrow", inn), {
      opacity: 0,
      y: 20 * dir
    }, {
      opacity: 1,
      y: 0,
      duration: .9,
      stagger: .06,
      ease: "expo.out",
      delay: .5
    });
  }
  if (!reduce) {
    const tl = gsap.timeline({
      defaults: {
        ease: "expo.out"
      }
    });
    tl.from(".hdr-inner > *", {
      y: -24,
      opacity: 0,
      duration: 1.2,
      stagger: .06
    }).from(slides[0].querySelectorAll(".lni"), {
      yPercent: 110,
      duration: 1.6,
      stagger: .1
    }, .3).from(slides[0].querySelectorAll(".eyebrow, .slide-desc, .slide-cta"), {
      y: 20,
      opacity: 0,
      duration: 1.2,
      stagger: .08
    }, .6).from(".hero-rail", {
      opacity: 0,
      duration: 1.2
    }, .9);
  }
  ScrollTrigger.create({
    trigger: "#hero",
    start: "top top",
    end: () => "+=" + Math.max(1, document.getElementById("hero").offsetHeight - window.innerHeight * 2),
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: s => {
      window.MedHero.progress = s.progress;
      const f = s.progress * 3;
      showSlide(f < .5 ? 0 : f < 1.45 ? 1 : f < 2.55 ? 2 : 3);
    }
  });
  $("#hero").addEventListener("click", e => {
    const b = e.target.closest("[data-qv]");
    if (b) openQuick(b.dataset.qv);
  });
  if (!reduce && window.SplitText) {
    $$(".split").forEach(h => {
      const split = new SplitText(h, {
        type: "lines,words",
        linesClass: "sl",
        mask: "lines"
      });
      gsap.from(split.words, {
        yPercent: 110,
        duration: 1.2,
        stagger: .035,
        ease: "expo.out",
        scrollTrigger: {
          trigger: h,
          start: "top 85%"
        }
      });
    });
  }
  if (!reduce) {
    $$(".sec-lede, .sec-head .eyebrow, .tabs, .subs-meta").forEach(el => gsap.from(el, {
      y: 24,
      opacity: 0,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%"
      }
    }));
    gsap.fromTo(".promo-card", {
      clipPath: "inset(8% 6% 8% 6% round 60px)"
    }, {
      clipPath: "inset(0% 0% 0% 0% round 36px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".promo",
        start: "top 90%",
        end: "top 30%",
        scrub: true
      }
    });
    gsap.fromTo(".promo-item", {
      y: 60,
      opacity: 0
    }, {
      y: 0,
      opacity: 1,
      duration: 1.1,
      stagger: .08,
      ease: "expo.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: ".promo-items",
        start: "top 85%",
        once: true
      }
    });
    gsap.from(".clock div", {
      y: 30,
      opacity: 0,
      duration: .9,
      stagger: .06,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".clock",
        start: "top 90%"
      }
    });
    gsap.from(".promo-perks li", {
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: .08,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".promo-perks",
        start: "top 92%"
      }
    });
    gsap.from(".foot-title, .news, .foot-cols > div", {
      y: 40,
      opacity: 0,
      duration: 1.1,
      stagger: .08,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".foot",
        start: "top 80%"
      }
    });
  }
  const subs = $("#shop");
  const track = $("#subsTrack");
  const bar = $("#subBar");
  const now = $("#subNow");
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", () => {
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const pin = $(".subs-pin");
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: "none",
      scrollTrigger: {
        trigger: subs,
        pin: pin,
        start: "top top",
        end: () => "+=" + dist(),
        scrub: .6,
        invalidateOnRefresh: true,
        onUpdate: s => {
          bar.style.transform = `scaleX(${s.progress})`;
          now.textContent = String(Math.min(subcategories.length, 1 + Math.round(s.progress * (subcategories.length - 1)))).padStart(2, "0");
        }
      }
    });
    return () => tween.kill();
  });
  mm.add("(max-width: 899px)", () => {
    const rail = $("#subsRail");
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const p = max > 0 ? rail.scrollLeft / max : 0;
      bar.style.transform = `scaleX(${p})`;
      now.textContent = String(1 + Math.round(p * (subcategories.length - 1))).padStart(2, "0");
    };
    rail.addEventListener("scroll", upd, {
      passive: true
    });
    upd();
    return () => rail.removeEventListener("scroll", upd);
  });
  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    moveInk();
  });
}