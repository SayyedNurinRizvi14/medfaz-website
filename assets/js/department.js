MedPage.init = function() {
  const INFO = {
    diagnostics: {
      cat: "diagnostics",
      model: {
        file: "assets/models/bp_monitor.glb",
        size: 1.9
      }
    },
    surgical: {
      cat: "surgical",
      model: {
        file: "assets/models/surgical_set.glb",
        size: 2.1
      }
    },
    care: {
      cat: "care",
      model: {
        file: "assets/models/syringe.glb",
        size: 2.4,
        tint: /liquid|blood/i,
        rot: [ 0, 0, -.5 ]
      }
    },
    protection: {
      cat: "protection",
      model: null
    },
    mobility: {
      cat: "mobility",
      model: {
        file: "assets/models/wheelchair.glb",
        size: 2.3
      }
    },
    lab: {
      cat: "lab",
      model: {
        file: "assets/models/microscope.glb",
        size: 2.1
      }
    },
    firstaid: {
      cat: null,
      model: {
        file: "assets/models/first_aid_kit.glb",
        size: 1.9
      },
      name: "First Aid",
      note: "Kits, dressings and antiseptics for homes, offices and clinics",
      items: [ "First aid kits", "Bandages", "Dressings", "Antiseptics" ],
      img: "p-first-aid-kit.webp"
    }
  };
  const want = new URLSearchParams(location.search).get("d") || (location.hash.match(/d=([\w-]+)/) || [])[1];
  const did = INFO[want] ? want : "diagnostics";
  const info = INFO[did];
  const cat = categories.find(c => c.id === info.cat) || {};
  const name = info.name || cat.name || (DEPTS.find(d => d.id === did) || {}).name;
  const short = (DEPTS.find(d => d.id === did) || {}).name || name;
  const items = info.items || cat.items || [];
  const list = products.filter(p => p.dept === did);
  document.title = `${name} | MedFaz Medical Supplies`;
  $("#dpName").textContent = name;
  $("#dpBig").textContent = short;
  $("#dpCrumb").textContent = short;
  $("#dpNote").textContent = (info.note || cat.note || "") + ".";
  $("#dpCount").textContent = `${String(list.length).padStart(2, "0")} products`;
  $("#dpItems").innerHTML = items.map(x => `<li>${x}</li>`).join("");
  const cards = list.map(p => ({
    title: p.name,
    kicker: p.tag || short,
    img: IMG + p.img,
    href: `product.html?id=${encodeURIComponent(p.id)}`
  })).concat(items.map(x => ({
    title: x,
    kicker: "We supply",
    img: null,
    href: null
  })));
  while (cards.length < 7) cards.push(...cards.slice(0, Math.min(cards.length, 7 - cards.length)));
  const ok = window.DeptRing3D && DeptRing3D($("#dp"), $("#dpCanvas"), cards, info.model, () => {});
  if (!ok) $("#dp").classList.add("dp-flat");
  const grid = $("#dpGrid");
  const render = how => {
    const arr = list.slice().sort((a, b) => how === "new" ? (b.tag === "New") - (a.tag === "New") || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
    grid.innerHTML = arr.map(p => `\n      <article class="pd-card dp-card">\n        <a class="pd-card-img" href="product.html?id=${encodeURIComponent(p.id)}">${p.tag ? `<span class="ptag">${p.tag}</span>` : ""}<img src="${IMG + p.img}" alt="${p.name}" loading="lazy"></a>\n        <p class="mono">${short}</p><h3><a href="product.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3><p class="pd-card-line">${p.line || ""}</p>\n        <div class="dp-card-row"><a class="pd-card-go" href="product.html?id=${encodeURIComponent(p.id)}">View product <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>\n        <button type="button" class="dp-add" data-add="${p.id}" aria-label="Add ${p.name} to cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.6l2.3 10.4a1.6 1.6 0 001.6 1.3h8.4a1.6 1.6 0 001.6-1.2L21 8H6"/><circle cx="9.6" cy="19.6" r="1.4"/><circle cx="17" cy="19.6" r="1.4"/></svg></button></div>\n      </article>`).join("") || '<p class="dp-empty">New products for this category are on the way. Send us your list and we will source them for you.</p>';
    if (hasGsap && !reduce) gsap.fromTo(".dp-card", {
      y: 50,
      opacity: 0
    }, {
      y: 0,
      opacity: 1,
      duration: 1.1,
      stagger: .06,
      ease: "expo.out"
    });
  };
  render("name");
  $$(".dp-sort button").forEach(b => b.addEventListener("click", () => {
    $$(".dp-sort button").forEach(x => x.classList.toggle("on", x === b));
    render(b.dataset.sort);
  }));
  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    const id = b.dataset.add;
    cart.set(id, (cart.get(id) || 0) + 1);
    saveCart();
    renderCart();
    say(`${(products.find(p => p.id === id) || {}).name} added to your quote.`);
  });
  $("#bulkCart").addEventListener("click", () => $("#cartOpen").click());
  const others = Object.keys(INFO).filter(k => k !== did);
  $("#dpOthers").innerHTML = others.map((k, i) => {
    const c = categories.find(x => x.id === INFO[k].cat) || {};
    const nm = INFO[k].name || c.name;
    const img = INFO[k].img || c.img;
    const n = products.filter(p => p.dept === k).length;
    return `<a class="dp-o" href="department.html?d=${k}"><img src="${IMG + img}" alt="" loading="lazy"><span class="dp-o-shade"></span>\n      <span class="mono">0${i + 1}</span><b>${nm}</b><small>${n} product${n === 1 ? "" : "s"}</small></a>`;
  }).join("");
  if (hasGsap && !reduce) {
    gsap.from("#dpInfo > *", {
      y: 40,
      opacity: 0,
      duration: 1.3,
      stagger: .07,
      ease: "expo.out",
      delay: .2
    });
    gsap.fromTo("#dpBig", {
      yPercent: 30,
      opacity: 0
    }, {
      yPercent: 0,
      opacity: 1,
      duration: 1.8,
      ease: "expo.out"
    });
    gsap.to("#dpBig", {
      xPercent: -18,
      ease: "none",
      scrollTrigger: {
        trigger: "#dp",
        start: "top top",
        end: "bottom bottom",
        scrub: true
      }
    });
    gsap.from(".dp-o", {
      y: 60,
      opacity: 0,
      duration: 1.2,
      stagger: .06,
      ease: "expo.out",
      scrollTrigger: {
        trigger: "#dpOthers",
        start: "top 85%"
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
};