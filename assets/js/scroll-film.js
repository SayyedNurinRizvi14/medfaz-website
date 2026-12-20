window.ScrollFilm = function(section, video, onChapter, cuts) {
  const cl = x => Math.max(0, Math.min(1, x));
  const CUTS = cuts || [ .25, .5, .75 ];
  let cur = 0, ready = video.readyState >= 1, chapter = 0, unlocked = false, running = false;
  video.addEventListener("loadedmetadata", () => {
    ready = true;
  });
  video.pause();
  if (/^http/.test(location.protocol) && window.fetch) {
    const src = video.currentSrc || (video.querySelector("source") || {}).src;
    if (src) fetch(src).then(r => r.ok ? r.blob() : null).then(bl => {
      if (bl) {
        video.src = URL.createObjectURL(bl);
        video.load();
      }
    }).catch(() => {});
  }
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    const pr = video.play();
    if (pr && pr.then) pr.then(() => video.pause()).catch(() => {});
  };
  window.addEventListener("touchstart", unlock, {
    passive: true,
    once: true
  });
  window.addEventListener("pointerdown", unlock, {
    passive: true,
    once: true
  });
  const progress = () => {
    const r = section.getBoundingClientRect(), span = section.offsetHeight - window.innerHeight;
    return span > 0 ? cl(-r.top / span) : 0;
  };
  const tick = () => {
    if (!running) return;
    const p = progress();
    cur += (p - cur) * .14;
    if (Math.abs(p - cur) < 4e-4) cur = p;
    section.style.setProperty("--p", cur.toFixed(4));
    if (ready && video.duration) {
      const target = cur * (video.duration - .06);
      if (!video.seeking && Math.abs(video.currentTime - target) > .012) video.currentTime = Math.max(0, target);
    }
    let c = 0;
    for (let i = 0; i < CUTS.length; i++) if (p >= CUTS[i]) c = i + 1;
    if (c !== chapter) {
      chapter = c;
      onChapter(c);
    }
    requestAnimationFrame(tick);
  };
  const start = () => {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) start(); else running = false;
    });
  }).observe(section); else start();
};