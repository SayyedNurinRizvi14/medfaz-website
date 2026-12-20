window.RealStage = function(wrap, clip, cls) {
  if (!wrap) return null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const v = document.createElement("video");
  v.muted = true;
  v.loop = true;
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  v.setAttribute("aria-hidden", "true");
  v.preload = "metadata";
  v.poster = "assets/images/" + clip + "-poster.webp";
  v.className = "rs-video" + (cls ? " " + cls : "");
  wrap.classList.add("rs-wrap");
  wrap.appendChild(v);
  const start = () => {
    if (!v.src) v.src = "assets/images/" + clip + ".mp4";
    if (!reduce) v.play().catch(() => {});
  };
  new IntersectionObserver(es => {
    if (es[0].isIntersecting) start(); else v.pause();
  }, {
    rootMargin: "200px"
  }).observe(wrap);
  return v;
};

window.CartStage = function(wrap, opts) {
  opts = opts || {};
  const v = window.RealStage(wrap, opts.ring ? "real-delivery" : "real-warehouse");
  if (!v) return null;
  return {
    set: () => {},
    step: () => {},
    send: () => {
      wrap.classList.add("rs-sent");
    }
  };
};