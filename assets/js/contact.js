MedPage.init = function() {
  if (hasGsap && !reduce) {
    gsap.fromTo(".ct-form", {
      rotateX: 18,
      y: 120,
      opacity: 0,
      transformPerspective: 1400,
      transformOrigin: "50% 100%"
    }, {
      rotateX: 0,
      y: 0,
      opacity: 1,
      duration: 1.6,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".ct-form",
        start: "top 90%"
      }
    });
    gsap.from(".desk", {
      y: 80,
      opacity: 0,
      rotateY: -12,
      transformPerspective: 1200,
      duration: 1.4,
      stagger: .1,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".desk-grid",
        start: "top 85%"
      }
    });
    gsap.fromTo(".visit-card", {
      clipPath: "inset(10% 8% 10% 8% round 60px)"
    }, {
      clipPath: "inset(0% 0% 0% 0% round 34px)",
      ease: "none",
      scrollTrigger: {
        trigger: ".ct-visit",
        start: "top 90%",
        end: "top 30%",
        scrub: true
      }
    });
    gsap.from(".faq", {
      y: 40,
      opacity: 0,
      duration: 1.1,
      stagger: .07,
      ease: "expo.out",
      scrollTrigger: {
        trigger: ".faq-list",
        start: "top 85%"
      }
    });
  }
  const form = $("#ctForm");
  const rules = {
    name: v => v.trim().length > 1,
    phone: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")),
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    type: v => !!v,
    message: v => v.trim().length > 4
  };
  const check = el => {
    const r = rules[el.name];
    if (!r) return true;
    const ok = r(el.value);
    el.closest(".fld").classList.toggle("bad", !ok);
    el.setAttribute("aria-invalid", !ok);
    return ok;
  };
  $$("input, select, textarea", form).forEach(el => {
    el.addEventListener("blur", () => {
      if (el.value) check(el);
    });
    el.addEventListener("input", () => {
      if (el.closest(".fld") && el.closest(".fld").classList.contains("bad")) check(el);
    });
    el.addEventListener("change", () => {
      if (el.tagName === "SELECT") {
        el.closest(".fld").classList.add("has");
        check(el);
      }
    });
  });
  const hints = {
    quote: "Products, quantities and delivery city",
    product: "Which product and how you will use it",
    order: "Your order or invoice number and the issue",
    partner: "Your company, products and certifications"
  };
  const msgLabel = $('label[for="fMsg"]');
  $$('input[name="topic"]', form).forEach(r => r.addEventListener("change", () => {
    msgLabel.textContent = hints[r.value];
  }));
  const done = $("#ctDone");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fields = $$("[name]", form).filter(el => rules[el.name]);
    const bad = fields.filter(el => !check(el));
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
    const showDone = () => {
      form.classList.add("sent");
      if (hasGsap && !reduce) {
        const p = $("path", done), len = p.getTotalLength();
        gsap.fromTo(p, {
          strokeDasharray: len,
          strokeDashoffset: len
        }, {
          strokeDashoffset: 0,
          duration: 1.6,
          ease: "power2.inOut"
        });
        gsap.from($$("h3, p, button", done), {
          y: 24,
          opacity: 0,
          duration: 1,
          stagger: .08,
          ease: "expo.out",
          delay: .4
        });
      }
      say("Message received. We will reply within one working day.");
    };
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    const go = () => {
      btn.disabled = false;
      showDone();
    };
    if (window.MedSendFX) MedSendFX(form.getBoundingClientRect(), {
      name: $("#fName").value,
      message: $("#fMsg").value
    }, go); else go();
  });
  $("#ctAgain").addEventListener("click", () => {
    form.reset();
    form.classList.remove("sent");
    $$(".fld", form).forEach(f => f.classList.remove("bad", "has"));
    msgLabel.textContent = hints.quote;
  });
  $$(".faq").forEach(d => {
    const s = $("summary", d), a = $(".faq-a", d);
    s.addEventListener("click", e => {
      e.preventDefault();
      const open = !d.open;
      $$(".faq").forEach(o => {
        if (o !== d && o.open) {
          const oa = $(".faq-a", o);
          if (hasGsap) gsap.to(oa, {
            height: 0,
            duration: .5,
            ease: "expo.out",
            onComplete: () => {
              o.open = false;
              oa.style.height = "";
            }
          }); else o.open = false;
        }
      });
      if (open) {
        d.open = true;
        if (hasGsap) gsap.fromTo(a, {
          height: 0
        }, {
          height: "auto",
          duration: .7,
          ease: "expo.out"
        });
      } else if (hasGsap) gsap.to(a, {
        height: 0,
        duration: .5,
        ease: "expo.out",
        onComplete: () => {
          d.open = false;
          a.style.height = "";
        }
      }); else d.open = false;
    });
  });
  const read = $("#clockRead");
  const tick = () => {
    read.textContent = (new Date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit"
    }) + " in India";
  };
  tick();
  setInterval(tick, 15e3);
  const el = $("#openNow");
  const now = new Date((new Date).toLocaleString("en-US", {
    timeZone: "Asia/Kolkata"
  }));
  const mins = now.getHours() * 60 + now.getMinutes(), day = now.getDay();
  const open = day !== 0 && mins >= 570 && mins < 1110;
  el.textContent = open ? "Open now. Call or write to us." : "Closed now. Write to us and we will reply next working day.";
  el.parentElement.classList.toggle("closed", !open);
};