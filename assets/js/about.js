MedPage.init = function() {
  if (!hasGsap) return;
  const mm = gsap.matchMedia();
  const st = $(".ab-statement");
  if (window.SplitText && !reduce) {
    const sp = new SplitText(st, {
      type: "words"
    });
    gsap.fromTo(sp.words, {
      opacity: .16
    }, {
      opacity: 1,
      stagger: .08,
      ease: "none",
      scrollTrigger: {
        trigger: st,
        start: "top 80%",
        end: "bottom 45%",
        scrub: true
      }
    });
  }
  $$(".count-up").forEach(el => {
    const o = {
      v: 0
    }, to = +el.dataset.to;
    gsap.to(o, {
      v: to,
      duration: 2,
      ease: "expo.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%"
      },
      onUpdate: () => {
        el.textContent = Math.round(o.v);
      }
    });
  });
  if (!reduce) gsap.from(".stat-grid li", {
    y: 60,
    opacity: 0,
    duration: 1.2,
    stagger: .1,
    ease: "expo.out",
    scrollTrigger: {
      trigger: ".stat-grid",
      start: "top 85%"
    }
  });
  if (!reduce) {
    gsap.fromTo(".ab-film-frame", {
      clipPath: "inset(14% 18% 14% 18% round 40px)"
    }, {
      clipPath: "inset(0% 0% 0% 0% round 0px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".ab-film",
        start: "top 85%",
        end: "top 10%",
        scrub: true
      }
    });
    gsap.fromTo(".ab-film-img", {
      scale: 1.3
    }, {
      scale: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".ab-film",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  }
  const STEPS = [ [ "Source", "We buy from certified manufacturers and authorised distributors only. No grey market, no unknown labels." ], [ "Check", "Each batch is inspected on arrival: packaging, expiry dates, seals and the documents that come with it." ], [ "Store", "Products are stored by type, with sterile and temperature-sensitive items kept apart from general stock." ], [ "Dispatch", "Orders placed before 2 pm leave the same day, packed so devices and consumables arrive intact." ], [ "Support", "After delivery we stay on call for questions about the right device, bulk reorders and returns." ] ];
  const bar = $$("#steps li"), now = $("#pathNow"), copy = $$("#abjCopy > *:not(.abj-checks)"), checks = $$("#abjChecks li");
  let si = 0;
  const setStep = i => {
    if (i === si) return;
    const dir = i > si ? 1 : -1;
    si = i;
    const fill = () => {
      now.textContent = String(i + 1).padStart(2, "0");
      $("#abjTitle").textContent = STEPS[i][0];
      $("#abjText").textContent = STEPS[i][1];
    };
    if (!hasGsap || reduce) {
      fill();
      return;
    }
    gsap.timeline().to(copy, {
      y: -18 * dir,
      opacity: 0,
      filter: "blur(6px)",
      duration: .3,
      stagger: .03,
      ease: "power2.in"
    }).add(fill).fromTo(copy, {
      y: 24 * dir,
      opacity: 0,
      filter: "blur(6px)"
    }, {
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      duration: .8,
      stagger: .06,
      ease: "expo.out"
    });
  };
  const onJourney = (p, i) => {
    setStep(i);
    bar.forEach((li, j) => {
      li.classList.toggle("on", j === i);
      li.style.setProperty("--fill", Math.min(1, Math.max(0, p * 5 - j)).toFixed(3));
    });
    const c = p * 5 - 1;
    $("#abjChecks").classList.toggle("show", i === 1);
    checks.forEach((li, j) => li.classList.toggle("ok", c > .18 + j * .17));
  };
  window.AboutJourney ? AboutJourney($("#process"), $("#abjCanvas"), onJourney) : onJourney(0, 0);
  const cards = $$(".vcard");
  if (!reduce) cards.forEach((c, i) => {
    if (i === cards.length - 1) return;
    gsap.to(c, {
      scale: .93,
      ease: "none",
      scrollTrigger: {
        trigger: cards[i + 1],
        start: "top 85%",
        end: "top 20%",
        scrub: true
      }
    });
  });
  if (!reduce) cards.forEach(c => gsap.fromTo($("img", c), {
    scale: 1.25
  }, {
    scale: 1,
    ease: "none",
    scrollTrigger: {
      trigger: c,
      start: "top bottom",
      end: "top 20%",
      scrub: true
    }
  }));
  const sf = $("#sfloat"), sfi = $("#sfloatImg"), list = $(".serve-list");
  if (finePointer && !reduce) {
    const fx = gsap.quickTo(sf, "x", {
      duration: .7,
      ease: "power3"
    });
    const fy = gsap.quickTo(sf, "y", {
      duration: .7,
      ease: "power3"
    });
    window.addEventListener("pointermove", e => {
      fx(e.clientX);
      fy(e.clientY);
    }, {
      passive: true
    });
    $$(".srow").forEach(r => r.addEventListener("pointerenter", () => {
      if (!sfi.src.endsWith(r.dataset.img)) {
        sfi.src = r.dataset.img;
        gsap.fromTo(sfi, {
          scale: 1.25
        }, {
          scale: 1,
          duration: .9,
          ease: "expo.out"
        });
      }
      sf.classList.add("on");
      gsap.to(sf, {
        scale: 1,
        rotate: gsap.utils.random(-4, 4),
        duration: .6,
        ease: "expo.out"
      });
    }));
    list.addEventListener("pointerleave", () => {
      sf.classList.remove("on");
      gsap.to(sf, {
        scale: .8,
        duration: .5
      });
    });
  }
  if (!reduce) {
    gsap.set(".serve-list", {
      perspective: 1200
    });
    $$(".srow").forEach((row, i) => gsap.fromTo(row, {
      rotateX: -70,
      opacity: 0,
      transformOrigin: "50% 0%"
    }, {
      rotateX: 0,
      opacity: 1,
      ease: "expo.out",
      duration: 1.4,
      delay: i * .06,
      scrollTrigger: {
        trigger: row,
        start: "top 92%"
      }
    }));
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