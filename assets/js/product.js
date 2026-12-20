MedPage.init = function() {
  const MODELS = {
    firstaid: {
      file: "assets/models/first_aid_kit.glb",
      size: 2.05,
      explode: .55,
      turn: -.4
    },
    bp: {
      file: "assets/models/bp_monitor.glb",
      size: 2.3,
      turn: .3
    },
    "pulse-oximeter": {
      file: "assets/models/pulse_oximeter.glb",
      size: 1.9,
      explode: .5,
      turn: .4
    },
    syringe: {
      file: "assets/models/syringe.glb",
      size: 2.9,
      explode: .45,
      tint: /liquid|blood/i,
      rot: [ 0, 0, -.5 ]
    },
    wheelchair: {
      file: "assets/models/wheelchair.glb",
      size: 2.7,
      turn: .7
    },
    stethoscope: {
      file: "assets/models/stethoscope.glb",
      size: 2.2,
      turn: .3
    },
    thermo: {
      file: "assets/models/thermometer.glb",
      size: 2.8,
      explode: .9,
      turn: .2
    },
    "surgical-set": {
      file: "assets/models/surgical_set.glb",
      size: 2.6,
      turn: -.3
    }
  };
  const id = new URLSearchParams(location.search).get("id") || (location.hash.match(/p=([\w-]+)/) || [])[1];
  const p = products.find(x => x.id === id) || products.find(x => x.id === "firstaid");
  const deptName = d => (DEPTS.find(x => x.id === d) || {}).name || "";
  document.title = `${p.name} | MedFaz Medical Supplies`;
  $("#pdName").textContent = p.name;
  $("#pdLine").textContent = p.line || "";
  $("#pdDesc").textContent = p.desc || "";
  $("#pdDept").textContent = deptName(p.dept);
  $("#pdDeptLink").textContent = deptName(p.dept);
  if (p.tag) {
    $("#pdTag").textContent = p.tag;
    $("#pdTag").hidden = false;
  }
  $("#pdSpecs").innerHTML = (p.specs || []).concat([ [ "Category", deptName(p.dept) ], [ "Quotation", "Bulk pricing on request" ] ]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  const qty = $("#qty");
  const clampQ = () => {
    qty.value = Math.max(1, Math.min(9999, parseInt(qty.value, 10) || 1));
  };
  $("#qtyMinus").addEventListener("click", () => {
    qty.value = (parseInt(qty.value, 10) || 1) - 1;
    clampQ();
  });
  $("#qtyPlus").addEventListener("click", () => {
    qty.value = (parseInt(qty.value, 10) || 1) + 1;
    clampQ();
  });
  qty.addEventListener("change", clampQ);
  const addToQuote = (pid, n) => {
    cart.set(pid, (cart.get(pid) || 0) + n);
    saveCart();
    renderCart();
    const x = products.find(q => q.id === pid);
    say(`${n} × ${x ? x.name : "product"} added to your quote.`);
  };
  $("#pdAdd").addEventListener("click", () => {
    clampQ();
    addToQuote(p.id, parseInt(qty.value, 10));
  });
  $("#bulkCart").addEventListener("click", () => $("#cartOpen").click());
  const cfg = MODELS[p.id];
  const steps = $$("#pdSteps li");
  const names = [ "Up close", "All round", "Every part", "Ready to ship" ];
  const onStage = (i, parts) => {
    if (parts !== null) {
      names[2] = parts ? "Every part" : "Checked inside out";
      $("#pdStep3").firstChild.textContent = names[2];
    }
    $("#pdSn").textContent = "0" + (i + 1);
    const t = $("#pdSt");
    if (hasGsap && !reduce) gsap.fromTo(t, {
      y: 18,
      opacity: 0,
      filter: "blur(6px)"
    }, {
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      duration: .8,
      ease: "expo.out",
      onStart: () => {
        t.textContent = names[i];
      }
    }); else t.textContent = names[i];
    steps.forEach((li, j) => {
      li.classList.toggle("on", j === i);
      li.classList.toggle("done", j < i);
    });
    $("#pdDrag").classList.toggle("hide", i > 0);
    $(".pd-stage-copy").classList.toggle("hide", i === 0 && !window.matchMedia("(max-width: 899px)").matches);
  };
  let stage = null;
  if (cfg && window.ProductDetail3D) stage = ProductDetail3D($("#pd"), $("#pdCanvas"), cfg, onStage);
  if (stage) {
    const gh = document.createElement("div");
    gh.className = "pd-load";
    gh.setAttribute("aria-hidden", "true");
    gh.innerHTML = '<i></i><i></i><i></i><span class="mono">Preparing 3D view</span>';
    $(".pd-ui").appendChild(gh);
    const done = () => gh.classList.add("out");
    $("#pdCanvas").addEventListener("mfready", done, {
      once: true
    });
    setTimeout(done, 15e3);
  }
  const DV = {
    diagnostics: "real-consult",
    protection: "real-cleanroom",
    care: "real-homecare",
    lab: "real-lab",
    surgical: "real-hospital",
    mobility: "real-homecare"
  }, dv = DV[p.dept] || "real-hospital", uv = $("#puVid");
  if (uv) {
    uv.poster = "assets/images/" + dv + "-poster.webp";
    uv.innerHTML = '<source src="assets/images/' + dv + '.mp4" type="video/mp4">';
    $("#puName").textContent = p.name;
    const pu = $("#pu");
    new IntersectionObserver(es => {
      es[0].isIntersecting && !reduce ? (uv.load(), uv.play().catch(() => {})) : uv.pause();
    }, {
      rootMargin: "100px"
    }).observe(pu);
    const grow = () => {
      const r = pu.getBoundingClientRect(), k = Math.max(0, Math.min(1, 1 - r.top / innerHeight));
      pu.style.setProperty("--g", k.toFixed(3));
    };
    addEventListener("scroll", grow, {
      passive: true
    });
    grow();
  }
  if (!stage) {
    const img = $("#pdPhoto");
    img.src = IMG + p.img;
    img.alt = p.name;
    img.hidden = false;
    $("#pd").classList.add("pd-flat");
    $("#pdCanvas").hidden = true;
    onStage(0, null);
  }
  if (hasGsap && !reduce) {
    gsap.from("#pdInfo > *", {
      y: 40,
      opacity: 0,
      duration: 1.3,
      stagger: .07,
      ease: "expo.out",
      delay: .2
    });
    if (stage) gsap.to("#pdInfo", {
      opacity: 0,
      y: -60,
      filter: "blur(8px)",
      ease: "none",
      scrollTrigger: {
        trigger: "#pd",
        start: "top top",
        end: () => "+=" + window.innerHeight * .7,
        scrub: true
      }
    });
  }
  const rel = products.filter(x => x.id !== p.id && x.dept === p.dept).concat(products.filter(x => x.id !== p.id && x.dept !== p.dept)).slice(0, 4);
  $("#pdRel").innerHTML = rel.map(x => `\n    <a class="pd-card" href="product.html?id=${encodeURIComponent(x.id)}">\n      <div class="pd-card-img"><img src="${IMG + x.img}" alt="" loading="lazy"></div>\n      <p class="mono">${deptName(x.dept)}</p><h3>${x.name}</h3><p class="pd-card-line">${x.line || ""}</p>\n      <span class="pd-card-go">View product <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span>\n    </a>`).join("");
  if (hasGsap && !reduce) gsap.from(".pd-card", {
    y: 70,
    opacity: 0,
    rotateX: 12,
    transformPerspective: 1200,
    duration: 1.3,
    stagger: .08,
    ease: "expo.out",
    scrollTrigger: {
      trigger: "#pdRel",
      start: "top 85%"
    }
  });
  if (hasGsap && !reduce) gsap.fromTo(".ab-cta-card", {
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
};