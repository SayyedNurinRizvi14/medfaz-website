const $ = (s, r = document) => r.querySelector(s);

const $$ = (s, r = document) => [ ...r.querySelectorAll(s) ];

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const hasGsap = !!window.gsap;

if (hasGsap) gsap.registerPlugin(ScrollTrigger, ...window.SplitText ? [ SplitText ] : []);

const HOME = "index.html";

if ($("#megaCats")) $("#megaCats").innerHTML = categories.map(c => `\n  <a href="${HOME}#categories"><img src="${IMG + c.img}" alt="" loading="lazy"><span><b>${c.name}</b><small>${c.note}</small></span><span class="mono">${c.count}+</span></a>`).join("");

if ($("#mnavCats")) $("#mnavCats").innerHTML = categories.map(c => `<a href="${HOME}#categories">${c.name}</a>`).join("");

if ($("#year")) $("#year").textContent = (new Date).getFullYear();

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

try {
  (JSON.parse(localStorage.getItem("medfaz-cart")) || []).forEach(([k, v]) => cart.set(k, v));
} catch (e) {}

const saveCart = () => {
  try {
    localStorage.setItem("medfaz-cart", JSON.stringify([ ...cart.entries() ]));
  } catch (e) {}
};

function renderCart() {
  const list = $("#cartList");
  let n = 0;
  list.innerHTML = [ ...cart.entries() ].map(([id, q]) => {
    const p = products.find(x => x.id === id);
    if (!p) return "";
    n += q;
    return `<li data-id="${id}"><div class="thumb"><img src="${IMG + p.img}" alt=""></div>\n      <div><b>${p.name}</b><small>${p.line}</small>\n      <div class="mini-qty"><button type="button" data-dec="${id}" aria-label="Decrease">−</button><output>${q}</output><button type="button" data-inc="${id}" aria-label="Increase">+</button></div></div>\n      <button type="button" class="rm" data-rm="${id}">Remove</button></li>`;
  }).join("");
  $("#cartEmpty").hidden = n > 0;
  $("#cartItems").textContent = n;
  $("#cartCount").textContent = n;
}

$("#cartList").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const id = b.dataset.inc || b.dataset.dec || b.dataset.rm;
  if (b.dataset.inc) cart.set(id, cart.get(id) + 1);
  if (b.dataset.dec) {
    const q = cart.get(id) - 1;
    if (q <= 0) cart.delete(id); else cart.set(id, q);
  }
  if (b.dataset.rm) cart.delete(id);
  saveCart();
  renderCart();
});

$("#cartOpen").addEventListener("click", () => showLayer($("#drawer")));

$("#cartClose").addEventListener("click", () => hideLayer());

$("#cartQuote").addEventListener("click", () => {
  hideLayer();
  if ($("#qtForm")) {
    go("#qtForm");
    return;
  }
  location.href = "quote.html";
});

renderCart();

const search = $("#search"), sInput = $("#searchInput"), sList = $("#searchList"), sHint = $("#searchHint");

const index = [ ...products.map(p => ({
  name: p.name,
  sub: p.line,
  kind: p.group === "Care" ? "Care & First Aid" : p.group,
  img: p.img,
  cut: true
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
  sHint.hidden = !!q;
  if (!q) {
    sList.innerHTML = "";
    return;
  }
  const words = q.split(/\s+/);
  const hits = index.filter(r => words.every(w => (r.name + " " + r.sub + " " + r.kind).toLowerCase().includes(w))).slice(0, 8);
  sList.innerHTML = hits.length ? hits.map(r => `\n    <li><a href="${HOME}#products"><span class="thumb"><img src="${IMG + r.img}" alt="" class="${r.cut ? "" : "cover"}"></span>\n      <span><b>${r.name}</b><small>${r.sub}</small></span><span class="mono">${r.kind}</span></a></li>`).join("") : `<li class="search-none">No match for “${sInput.value.trim()}”. Try “mask”, “thermometer” or “BP”.</li>`;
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
  if (!a) return;
  const h = a.getAttribute("href");
  if (h.length < 2) return;
  e.preventDefault();
  closeMenu();
  closeMega();
  go(h);
});

$("#toTop").addEventListener("click", () => go("#top"));

let lastY = 0;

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
}

if (finePointer && !reduce) {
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

$("#newsForm").addEventListener("submit", e => {
  e.preventDefault();
  const input = $("#newsEmail"), msg = $("#newsMsg");
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  msg.classList.toggle("err", !ok);
  msg.textContent = ok ? "Subscribed. Watch your inbox for the next restock list." : "Enter a valid email address, for example name@clinic.com.";
  if (ok) input.value = "";
});

const loader = $("#loader"), loaderBar = $("#loaderBar");

let shown = 0;

const loadTick = setInterval(() => {
  shown = Math.min(99, shown + 3 + Math.random() * 6);
  loaderBar.style.width = shown + "%";
}, 45);

let started = false;

window.MedPage = window.MedPage || {};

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
  onScroll(window.scrollY);
  if (!hasGsap) {
    window.addEventListener("scroll", () => onScroll(window.scrollY), {
      passive: true
    });
    if (MedPage.init) MedPage.init();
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
  } else window.addEventListener("scroll", () => onScroll(window.scrollY), {
    passive: true
  });
  if (!reduce) gsap.from(".hdr-inner > *", {
    y: -24,
    opacity: 0,
    duration: 1.2,
    stagger: .06,
    ease: "expo.out"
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
    $$(".rv").forEach(el => gsap.from(el, {
      y: 36,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%"
      }
    }));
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
  if (window.MedJourney) MedJourney();
  if (MedPage.init) MedPage.init();
  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}