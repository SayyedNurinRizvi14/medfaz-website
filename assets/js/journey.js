window.MedJourney = function() {
  const slides = $$(".hero .slide");
  if (!slides.length) return;
  const railItems = $$("#rail li");
  let current = 0;
  function showSlide(n) {
    if (n === current) return;
    const out = slides[current], inn = slides[n];
    const dir = n > current ? 1 : -1;
    current = n;
    railItems.forEach((li, i) => li.classList.toggle("is-on", i === n));
    if (reduce || !hasGsap) {
      slides.forEach((s, i) => s.classList.toggle("is-on", i === n));
      return;
    }
    const parts = ".lni, .slide-desc, .slide-cta, .eyebrow, .facts, .ct-quick";
    gsap.killTweensOf([ out, inn, ...$$(parts, out), ...$$(parts, inn) ]);
    gsap.to($$(".lni", out), {
      yPercent: -110 * dir,
      duration: .6,
      stagger: .05,
      ease: "power3.in"
    });
    gsap.to($$(".slide-desc, .slide-cta, .eyebrow, .facts, .ct-quick", out), {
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
    gsap.fromTo($$(".slide-desc, .slide-cta, .eyebrow, .facts, .ct-quick", inn), {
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
  if (!hasGsap) return;
  if (!reduce) {
    gsap.timeline({
      defaults: {
        ease: "expo.out"
      }
    }).from(slides[0].querySelectorAll(".lni"), {
      yPercent: 110,
      duration: 1.6,
      stagger: .1
    }, .3).from(slides[0].querySelectorAll(".eyebrow, .slide-desc, .slide-cta, .ct-quick"), {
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
      if (window.MedHero) window.MedHero.progress = s.progress;
      const f = s.progress * 3;
      showSlide(f < .5 ? 0 : f < 1.45 ? 1 : f < 2.55 ? 2 : 3);
    }
  });
};