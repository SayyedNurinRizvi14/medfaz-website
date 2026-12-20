MedPage.init = function() {
  const deptName = d => (DEPTS.find(x => x.id === d) || {}).name || "";
  const list = $("#qtList"), empty = $("#qtEmpty");
  const qb = window.QuoteBox ? QuoteBox($("#qtCanvas")) : null;
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const draw = () => {
    const rows = [ ...cart.entries() ].map(([id, q]) => ({
      p: products.find(x => x.id === id),
      q: q
    })).filter(r => r.p);
    list.innerHTML = rows.map(({p: p, q: q}) => `\n      <li class="qt-row" data-id="${p.id}">\n        <a class="qt-thumb" href="product.html?id=${encodeURIComponent(p.id)}"><img src="${IMG + p.img}" alt=""></a>\n        <div class="qt-what"><p class="mono">${deptName(p.dept)}</p><h3><a href="product.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3><p>${p.line || ""}</p></div>\n        <div class="pd-qty qt-qty" role="group" aria-label="Quantity of ${p.name}">\n          <button type="button" data-dec="${p.id}" aria-label="Fewer">&minus;</button>\n          <input type="number" min="1" max="9999" value="${q}" data-q="${p.id}" inputmode="numeric" aria-label="Quantity">\n          <button type="button" data-inc="${p.id}" aria-label="More">+</button>\n        </div>\n        <button type="button" class="qt-rm" data-rm="${p.id}" aria-label="Remove ${p.name}">${icon}</button>\n      </li>`).join("");
    empty.hidden = rows.length > 0;
    $("#qtLines").textContent = rows.length;
    $("#qtUnits").textContent = rows.reduce((n, r) => n + r.q, 0);
    $("#qtNext").classList.toggle("off", !rows.length);
    if (qb) qb.set(rows.map(r => ({
      id: r.p.id,
      img: IMG + r.p.img
    })));
    $("#qtBoxLabel").textContent = rows.length ? `${rows.length} product${rows.length === 1 ? "" : "s"} on your list` : "Checked by our team";
    const have = new Set(rows.map(r => r.p.id));
    const pick = [ "bp", "pulse-oximeter", "n95", "firstaid", "syringe", "thermo", "nitrile-gloves", "stethoscope" ].map(id => products.find(p => p.id === id)).filter(p => p && !have.has(p.id)).slice(0, 4);
    $("#qtSugg").innerHTML = pick.map(p => `\n      <button type="button" class="qt-s" data-add="${p.id}"><img src="${IMG + p.img}" alt=""><span><b>${p.name}</b><small>Add to list</small></span><i>+</i></button>`).join("");
    renderCart();
  };
  const change = (id, q) => {
    if (q <= 0) cart.delete(id); else cart.set(id, Math.min(9999, q));
    saveCart();
    draw();
  };
  list.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.inc) change(b.dataset.inc, cart.get(b.dataset.inc) + 1);
    if (b.dataset.dec) change(b.dataset.dec, Math.max(1, cart.get(b.dataset.dec) - 1));
    if (b.dataset.rm) {
      const row = b.closest(".qt-row");
      if (hasGsap && !reduce) gsap.to(row, {
        x: 40,
        opacity: 0,
        height: 0,
        paddingTop: 0,
        paddingBottom: 0,
        duration: .5,
        ease: "power2.in",
        onComplete: () => change(b.dataset.rm, 0)
      }); else change(b.dataset.rm, 0);
    }
  });
  list.addEventListener("change", e => {
    const i = e.target.closest("[data-q]");
    if (i) change(i.dataset.q, Math.max(1, parseInt(i.value, 10) || 1));
  });
  $("#qtSugg").addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    cart.set(b.dataset.add, (cart.get(b.dataset.add) || 0) + 1);
    saveCart();
    draw();
    say(`${products.find(p => p.id === b.dataset.add).name} added to your list.`);
  });
  $("#cartList").addEventListener("click", () => setTimeout(draw, 0));
  draw();
  const steps = $$("#qtSteps li");
  const mark = i => steps.forEach((li, j) => {
    li.classList.toggle("on", j === i);
    li.classList.toggle("done", j < i);
  });
  if (window.ScrollTrigger) ScrollTrigger.create({
    trigger: "#qtForm",
    start: "top 70%",
    onEnter: () => mark(1),
    onLeaveBack: () => mark(0)
  });
  const form = $("#qtForm");
  const rules = {
    org: v => v.trim().length > 1,
    name: v => v.trim().length > 1,
    phone: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")),
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    city: v => v.trim().length > 1,
    when: v => !!v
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
      if (el.closest(".fld").classList.contains("bad")) check(el);
    });
    el.addEventListener("change", () => {
      if (el.tagName === "SELECT") {
        el.closest(".fld").classList.add("has");
        check(el);
      }
    });
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!cart.size) {
      say("Add at least one product to your list first.");
      go("#qtList");
      return;
    }
    const bad = $$("[name]", form).filter(el => !check(el));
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
    mark(2);
    const btn = $("#qtSend");
    btn.disabled = true;
    go("#qt");
    $("#qtBoxLabel").textContent = "Sending your request…";
    if (qb) await qb.close();
    $("#qtBoxLabel").textContent = "Sent to our team";
    $("#qtDone").hidden = false;
    go("#qtDone");
    $(".qt-grid").classList.add("sent");
    if (hasGsap && !reduce) {
      const p = $("#qtDone path"), len = p.getTotalLength();
      gsap.fromTo(p, {
        strokeDasharray: len,
        strokeDashoffset: len
      }, {
        strokeDashoffset: 0,
        duration: 1.6,
        ease: "power2.inOut"
      });
      gsap.from("#qtDone > *", {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: .08,
        ease: "expo.out"
      });
    }
    say("Quote request received. We will reply within one working day.");
    btn.disabled = false;
  });
  $("#qtAgain").addEventListener("click", () => {
    cart.clear();
    saveCart();
    form.reset();
    $$(".fld", form).forEach(f => f.classList.remove("bad", "has"));
    $("#qtDone").hidden = true;
    $(".qt-grid").classList.remove("sent");
    if (qb) qb.open();
    mark(0);
    draw();
  });
  if (hasGsap && !reduce) {
    gsap.from(".qt-row", {
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: .06,
      ease: "expo.out",
      delay: .2
    });
    gsap.from(".qt-side", {
      y: 60,
      opacity: 0,
      duration: 1.4,
      ease: "expo.out",
      delay: .3
    });
  }
};