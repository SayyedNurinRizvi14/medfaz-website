window.PrivacyField = function(wrap, section, onChapter) {
  if (!wrap || !section) return null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const v = document.createElement("video");
  v.className = "pv-vid";
  v.muted = true;
  v.loop = true;
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  v.setAttribute("aria-hidden", "true");
  v.preload = "auto";
  v.poster = "assets/images/real-consult-poster.webp";
  v.src = "assets/images/real-consult.mp4";
  wrap.appendChild(v);
  if (!reduce) v.play().catch(() => {});
  let p = 0, chap = -1;
  const loop = () => {
    requestAnimationFrame(loop);
    const r = section.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const tp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
    p = reduce ? tp : p + (tp - p) * .08;
    section.style.setProperty("--p", p.toFixed(4));
    const c = p < .16 ? 0 : p < .44 ? 1 : p < .72 ? 2 : 3;
    if (c !== chap) {
      chap = c;
      onChapter && onChapter(c);
    }
  };
  requestAnimationFrame(loop);
  return {};
};