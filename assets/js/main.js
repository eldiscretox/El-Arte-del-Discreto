/* =========================================================
   CONFIGURACIÓN · edita solo este bloque
   ========================================================= */
const CONFIG = {
  // Enlace de pago de Hotmart (todos los botones de compra lo usan)
  HOTMART_URL: "https://pay.hotmart.com/V108858449S?bid=1796758220068",

  // Fin de la oferta de lanzamiento (hora de Madrid en invierno = +01:00).
  // Cuando llega esta fecha, la página cambia sola a 19 € y deja de ofrecer el cuaderno.
  // Recuerda cambiar también el precio y el bonus en Hotmart.
  OFFER_END: "2026-12-15T20:33:00+01:00",

  // Vídeos de fondo (portada y cierre). Si falla o no carga, se ve la imagen fija.
  // Pon "" en un vídeo para quitarlo y usar solo la imagen.
  HERO_VIDEO: "assets/video/hero.mp4",
  HERO_VIDEO_MOBILE: "assets/video/hero-mobile.mp4",
  FINALE_VIDEO: "assets/video/vela.mp4",
  FINALE_VIDEO_MOBILE: "assets/video/vela-mobile.mp4",

  // Mostrar la intro «Callado no es tonto» al entrar (una vez por visita)
  INTRO: true
};

/* ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  /* ---- enlaces de compra ---- */
  $$("[data-buy]").forEach(a => { a.href = CONFIG.HOTMART_URL; a.rel = "noopener"; });

  /* ---- cuenta atrás y estado de la oferta ---- */
  const end = new Date(CONFIG.OFFER_END).getTime();
  const pad = n => String(n).padStart(2, "0");
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const compact = $$('[data-countdown="compact"]');
  const words = $$('[data-countdown="words"]');
  let last = {};
  function tick() {
    const left = end - Date.now();
    if (!(left > 0)) { document.body.classList.add("expired"); return false; }
    const t = Math.floor(left / 1000);
    const v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
    for (const k in cd) {
      if (!cd[k]) continue;
      const txt = pad(v[k]);
      if (last[k] !== txt) {
        cd[k].textContent = txt;
        if (!reduce && last[k] !== undefined) { cd[k].classList.remove("tick"); void cd[k].offsetWidth; cd[k].classList.add("tick"); }
      }
    }
    last = Object.fromEntries(Object.keys(v).map(k => [k, pad(v[k])]));
    const c = (v.d ? v.d + "d " : "") + pad(v.h) + ":" + pad(v.m) + ":" + pad(v.s);
    compact.forEach(el => el.textContent = c);
    const w = v.d >= 1 ? (v.d + (v.d === 1 ? " día" : " días") + " más") : (v.h >= 1 ? v.h + (v.h === 1 ? " hora" : " horas") + " más" : "unos minutos más");
    words.forEach(el => el.textContent = w);
    return true;
  }
  if (tick()) { const iv = setInterval(() => { if (!tick()) clearInterval(iv); }, 1000); }

  /* ---- intro ---- */
  const veil = $("#veil");
  let introShown = false;
  try { introShown = sessionStorage.getItem("discreto-intro") === "1"; } catch (e) {}
  if (!CONFIG.INTRO || introShown || reduce) {
    document.documentElement.classList.add("no-veil");
    startHero();
  } else {
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => veil.classList.add("on"));
    const close = () => {
      if (veil.classList.contains("gone")) return;
      veil.classList.add("gone");
      document.body.style.overflow = "";
      try { sessionStorage.setItem("discreto-intro", "1"); } catch (e) {}
      startHero();
    };
    setTimeout(close, 3300);
    veil.addEventListener("click", close);
    window.addEventListener("keydown", close, { once: true });
  }

  function startHero() {
    setTimeout(() => $$(".hero .reveal").forEach((el, i) => setTimeout(() => el.classList.add("in"), i * 180)), 150);
  }

  /* ---- vídeos de fondo (la imagen queda debajo como respaldo) ---- */
  const saveData = navigator.connection && navigator.connection.saveData;
  const small = window.matchMedia("(max-width: 900px)").matches;
  function addVideo(box, src, srcMobile, poster) {
    const file = (small && srcMobile) ? srcMobile : src;
    if (!box || !file || reduce || saveData) return;
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    if (poster) v.poster = poster;
    v.className = "bg-video";
    v.src = file;
    box.appendChild(v);
    v.addEventListener("playing", () => box.classList.add("video-on"), { once: true });
    v.addEventListener("error", () => v.remove(), { once: true });
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    // pausar cuando no se ve, para ahorrar batería
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { const q = v.play(); if (q && q.catch) q.catch(() => {}); } else v.pause(); }).observe(box);
  }
  addVideo($(".hero-media"), CONFIG.HERO_VIDEO, CONFIG.HERO_VIDEO_MOBILE, "assets/img/hero-video-poster.webp");
  // el vídeo del cierre se carga solo cuando el lector se acerca
  const fin = $(".finale-bg");
  if (fin) {
    const fio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { addVideo(fin, CONFIG.FINALE_VIDEO, CONFIG.FINALE_VIDEO_MOBILE, "assets/img/vela-poster.webp"); fio.disconnect(); } }, { rootMargin: "600px 0px" });
    fio.observe(fin);
  }

  /* ---- apariciones al hacer scroll ---- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .reveal-img, [data-part]").forEach(el => { if (!el.closest(".hero")) io.observe(el); });
  // frases tachadas, una detrás de otra
  const phr = $$(".phrases li");
  const pio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { phr.forEach((li, i) => setTimeout(() => li.classList.add("in"), i * 650)); pio.disconnect(); }
  }), { threshold: 0.4 });
  if (phr.length) pio.observe(phr[0].parentElement);

  /* ---- linterna en la portada ---- */
  const dark = $(".hero-dark");
  const hero = $("#hero");
  if (dark && !reduce) {
    let tx = 62, ty = 58, x = 62, y = 58, t0 = performance.now(), user = false;
    if (fine) hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect(); user = true;
      tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
    });
    (function loop(now) {
      if (!user) { const k = (now - t0) / 1000; const m = innerWidth < 900; tx = (m ? 56 : 62) + Math.sin(k * .35) * 12; ty = (m ? 30 : 55) + Math.cos(k * .27) * 10; }
      x += (tx - x) * .07; y += (ty - y) * .07;
      dark.style.setProperty("--mx", x + "%"); dark.style.setProperty("--my", y + "%");
      requestAnimationFrame(loop);
    })(t0);
  }

  /* ---- parallax de las partes ---- */
  const parts = $$(".part");
  if (!reduce && parts.length) {
    let ticking = false;
    const upd = () => {
      const vh = innerHeight;
      parts.forEach(p => {
        const r = p.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const prog = (r.top + r.height / 2 - vh / 2) / vh;
        p.firstElementChild.style.transform = `translate3d(0,${prog * -9}%,0) scale(1.02)`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---- inclinación 3D de libros y objetos ---- */
  if (fine && !reduce) $$("[data-tilt]").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${px * 14}deg) rotateX(${-py * 10}deg) translateZ(0)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  /* ---- botón fijo en móvil ---- */
  const sticky = $("#sticky"), offer = $("#oferta");
  let pastHero = false, inOffer = false;
  const sUpd = () => sticky.classList.toggle("show", pastHero && !inOffer);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sUpd(); }, { threshold: 0.1 }).observe(hero);
  new IntersectionObserver(([e]) => { inOffer = e.isIntersecting; sUpd(); }, { threshold: 0.15 }).observe(offer);

  /* ---- brasas doradas ---- */
  const cv = $("#embers");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d");
    let W, H, dpr = Math.min(devicePixelRatio || 1, 2), P = [];
    const N = innerWidth < 700 ? 26 : 55;
    const rs = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
    rs(); addEventListener("resize", rs);
    const mk = (init) => ({ x: Math.random() * W, y: init ? Math.random() * H : H + 20, r: (Math.random() * 1.6 + .4) * dpr,
      vy: (Math.random() * .35 + .12) * dpr, vx: (Math.random() - .5) * .15 * dpr, a: Math.random() * .5 + .15, ph: Math.random() * 6.28 });
    for (let i = 0; i < N; i++) P.push(mk(true));
    let run = true;
    document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) requestAnimationFrame(draw); });
    function draw(t) {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.vy; p.x += p.vx + Math.sin(t / 1400 + p.ph) * .18 * dpr;
        if (p.y < -20) Object.assign(p, mk(false));
        const fl = p.a * (.65 + .35 * Math.sin(t / 380 + p.ph));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(240,200,90,${fl})`); g.addColorStop(1, "rgba(201,162,39,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
