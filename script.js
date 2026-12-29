const WHATSAPP_NUMBER = "529932471726";

/* ==========================================================
   Multiservicios PECO · CrisLet — comportamiento
   Todo el contenido es visible por defecto: JS solo lo mejora.
   ========================================================== */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var isDesktop = function () { return window.innerWidth >= 960; };

  /* ---------- WhatsApp (única fuente del número) ---------- */
  function waLink(texto) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(texto);
  }
  function wireWA(el, msg) {
    el.setAttribute("href", waLink(msg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  }
  if (!WHATSAPP_NUMBER) {
    root.classList.add("no-wa");
  } else {
    $$("[data-wa]").forEach(function (a) { wireWA(a, a.getAttribute("data-wa")); });
  }

  /* ---------- Cargador ---------- */
  var loader = $("#loader");
  var t0 = performance.now();
  var loaded = document.readyState === "complete";
  window.addEventListener("load", function () { loaded = true; });
  var minTime = reduce ? 500 : 1600, maxTime = reduce ? 700 : 1900;
  var loaderDone = false;
  var numEl = $("#loaderNum"), barEl = $("#loaderBar");
  function finishLoader() {
    if (loaderDone) return; loaderDone = true;
    if (numEl) numEl.textContent = "100";
    if (barEl) barEl.style.transform = "scaleX(1)";
    if (loader) loader.classList.add("out");
    root.classList.add("ready");
    setTimeout(function () { if (loader) loader.style.display = "none"; initWaBubble(); }, 800);
  }
  function loaderTick() {
    var el = performance.now() - t0;
    var p = clamp(el / minTime, 0, 1);
    var v = Math.round(p * 100);
    if (numEl) numEl.textContent = String(v).padStart(3, "0");
    if (barEl) barEl.style.transform = "scaleX(" + p + ")";
    if ((el >= minTime && loaded) || el >= maxTime) { finishLoader(); return; }
    requestAnimationFrame(loaderTick);
  }
  if (loader) requestAnimationFrame(loaderTick); else { root.classList.add("ready"); }

  /* ---------- Burbuja WhatsApp flotante ---------- */
  function initWaBubble() {
    var b = $("#waBubble");
    if (!b) return;
    setTimeout(function () {
      b.classList.add("show");
      setTimeout(function () { b.classList.remove("show"); }, 6000);
    }, 5000);
  }

  /* ---------- Encabezado, menú y progreso ---------- */
  var header = $("#header"), burger = $("#burger"), menu = $("#menu"), progress = $("#progress");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", function () { if (isDesktop()) setMenu(false); });

  /* Sección activa en el menú */
  var navLinks = $$("[data-nav]");
  if ("IntersectionObserver" in window) {
    var navIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.toggle("active", l.getAttribute("data-nav") === e.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (l) { var s = document.getElementById(l.getAttribute("data-nav")); if (s) navIO.observe(s); });
  }

  /* ---------- Revelado a prueba de fallos ---------- */
  var revealEls = $$("[data-reveal]");
  function reveal(el) { el.classList.add("is-in"); }
  if ("IntersectionObserver" in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); rio.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { rio.observe(el); });
  } else {
    revealEls.forEach(reveal);
  }
  function geoReveal() {
    var vh = window.innerHeight;
    revealEls.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) reveal(el);
    });
  }
  window.addEventListener("load", function () { setTimeout(geoReveal, 2000); });
  setTimeout(geoReveal, 2500);

  /* ---------- Contadores (anime.js si existe) ---------- */
  function runCount(el) {
    var to = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduce) { el.textContent = to; return; }
    if (typeof anime !== "undefined") {
      var o = { v: 0 };
      anime({ targets: o, v: to, round: 1, duration: 1800, easing: "easeOutExpo", update: function () { el.textContent = o.v; } });
    } else {
      var s = performance.now();
      (function step(n) {
        var p = clamp((n - s) / 1800, 0, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(s);
    }
  }
  $$("[data-count]").forEach(function (el) {
    var host = el.closest("[data-reveal]") || el;
    var done = false;
    function go() { if (!done) { done = true; runCount(el); } }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { go(); o.disconnect(); } }); }, { threshold: .4 }).observe(host);
    } else go();
  });

  /* ---------- Polvo de luz (canvas del hero) ---------- */
  (function dust() {
    var cv = $("#dust"); if (!cv || reduce) return;
    var ctx = cv.getContext("2d"), parts = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mouse = { x: -999, y: -999 }, visible = true, running = false;
    var cols = ["63,208,201", "255,255,255", "239,138,69"];
    function size() {
      var r = cv.parentNode.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(top) {
      return { x: Math.random() * w, y: top ? Math.random() * h : h + 10, r: 1 + Math.random() * 1.5, s: .15 + Math.random() * .45, a: .15 + Math.random() * .45, c: cols[(Math.random() * 3) | 0], ph: Math.random() * 6.28 };
    }
    function init() { size(); var n = window.innerWidth < 640 ? 36 : 70; parts = []; for (var i = 0; i < n; i++) parts.push(make(true)); }
    function frame(t) {
      if (!visible || document.hidden) { running = false; return; }
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.s; p.x += Math.sin(t / 1400 + p.ph) * .3;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { var d = Math.sqrt(d2) || 1, f = (120 - d) / 120; p.x += dx / d * f * 2.2; p.y += dy / d * f * 2.2; }
        if (p.y < -10) parts[i] = make(false);
        ctx.beginPath(); ctx.fillStyle = "rgba(" + p.c + "," + p.a + ")"; ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
    init();
    window.addEventListener("resize", init);
    cv.parentNode.parentNode.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(cv.parentNode.parentNode);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
    start();
  })();

  /* ---------- Hero: inclinación 3D, parallax ---------- */
  var hero = $("#inicio"), stage = $("#stage"), stageInner = $("#stageInner"), heroText = $("#heroText");
  var tilt = { rx: 0, ry: 0, trx: 0, try: 0, mx: 0, my: 0, tmx: 0, tmy: 0 };
  var swEls = $$(".sw", stage);
  if (fine && !reduce) {
    hero.addEventListener("pointermove", function (e) {
      var nx = (e.clientX / window.innerWidth - .5) * 2, ny = (e.clientY / window.innerHeight - .5) * 2;
      tilt.try = nx * 7; tilt.trx = -ny * 5; tilt.tmx = nx; tilt.tmy = ny;
    });
    hero.addEventListener("pointerleave", function () { tilt.try = tilt.trx = tilt.tmx = tilt.tmy = 0; });
  }
  var scrollTilt = 0, scrollOff = 0;
  function heroLoop() {
    tilt.rx = lerp(tilt.rx, tilt.trx + scrollTilt, .08);
    tilt.ry = lerp(tilt.ry, tilt.try, .08);
    tilt.mx = lerp(tilt.mx, tilt.tmx, .08); tilt.my = lerp(tilt.my, tilt.tmy, .08);
    stage.style.setProperty("--rx", tilt.rx.toFixed(2) + "deg");
    stage.style.setProperty("--ry", tilt.ry.toFixed(2) + "deg");
    swEls.forEach(function (el) {
      var d = parseFloat(el.getAttribute("data-depth")) || 0;
      el.style.setProperty("--px", (tilt.mx * d * 14).toFixed(1) + "px");
      el.style.setProperty("--py", (tilt.my * d * 10 - scrollOff * d * .1).toFixed(1) + "px");
    });
    requestAnimationFrame(heroLoop);
  }
  if (!reduce) requestAnimationFrame(heroLoop);

  /* ---------- Cinta: skew según velocidad de scroll ---------- */
  var mq1 = $("#mq1"), mq2 = $("#mq2"), skew = 0, lastY = window.scrollY, skewT = 0;
  function mqLoop() {
    var y = window.scrollY, v = clamp((y - lastY) * .35, -6, 6); lastY = y;
    skewT = lerp(skewT, v, .12);
    skew = skewT;
    if (mq1) mq1.style.setProperty("--skew", (-skew).toFixed(2) + "deg");
    if (mq2) mq2.style.setProperty("--skew", skew.toFixed(2) + "deg");
    requestAnimationFrame(mqLoop);
  }
  if (!reduce) requestAnimationFrame(mqLoop);

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  var mText = $("#manifestoText"), mWords = [];
  if (mText) {
    (function split(node, cls) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
            var s = document.createElement("span"); s.className = "w"; s.textContent = tok; frag.appendChild(s); mWords.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(mText);
  }
  var profile = $("#profilePath");
  function manifestoUpdate() {
    if (!mWords.length) return;
    var vh = window.innerHeight;
    if (reduce) { mWords.forEach(function (w) { w.style.opacity = 1; }); return; }
    mWords.forEach(function (w) {
      var r = w.getBoundingClientRect(), c = r.top + r.height / 2;
      var p = clamp((vh * .85 - c) / (vh * .4), 0, 1);
      w.style.opacity = (.14 + .86 * p).toFixed(3);
    });
    if (profile) {
      var m = mText.closest("section").getBoundingClientRect();
      var mp = clamp((vh * .8 - m.top) / (m.height * .9), 0, 1);
      profile.style.setProperty("--mp", mp.toFixed(3));
    }
  }

  /* ---------- Cristal que se abre ---------- */
  var expand = $("#cristal"), expandCard = $("#expandCard");
  function expandUpdate() {
    if (!expand || reduce) return;
    var r = expand.getBoundingClientRect();
    var p = clamp(-r.top / (r.height - window.innerHeight), 0, 1);
    expand.style.setProperty("--p", p.toFixed(4));
    expandCard.classList.toggle("show", p > .72);
  }
  if (reduce && expandCard) expandCard.classList.add("show");

  /* ---------- Servicios apilados ---------- */
  var svcs = $$(".svc");
  function stackUpdate() {
    svcs.forEach(function (c, i) {
      var next = svcs[i + 1];
      if (!next) { c.style.setProperty("--cover", 0); return; }
      var top = parseFloat(getComputedStyle(c).top) || 76;
      var dist = next.getBoundingClientRect().top - top;
      var cover = clamp(1 - (dist - 14) / (c.offsetHeight * .9), 0, 1);
      c.style.setProperty("--cover", cover.toFixed(3));
    });
  }

  /* ---------- Anillo 3D de trabajos ---------- */
  var ring3d = $("#ring3d"), ringEl = $("#ring"), cards3d = $$(".card3d"), ringCap = $("#ringCap"), ringCta = $("#ringCta");
  var capTexts = ["Puerta principal con panel color madera y cristales laterales", "Puerta con franjas de acero inoxidable y vidrios laterales", "Cancel de baño en cristal con herrajes negros", "Cancel corredizo con riel negro mate", "Puerta metálica en acabado negro mate, durante el pintado"];
  var ang = { auto: 0, drag: 0, vel: 0, target: null }, hovering = false, dragging = false, lastFront = -1, ringVisible = true;
  var lastT = performance.now();
  function frontIndex(a) { return ((Math.round(-a / 72) % 5) + 5) % 5; }
  function ringLoop(t) {
    var dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    if (ringVisible) {
      if (!reduce && !hovering && !dragging && ang.target === null) ang.auto += 6 * dt;
      if (!dragging) {
        if (ang.target !== null) {
          var diff = ang.target - ang.drag;
          ang.drag += diff * .1;
          if (Math.abs(diff) < .1) { ang.drag = ang.target; ang.target = null; }
        } else { ang.drag += ang.vel; ang.vel *= .95; if (Math.abs(ang.vel) < .01) ang.vel = 0; }
      }
      var a = ang.auto + ang.drag + window.scrollY * .04;
      ringEl.style.setProperty("--a", a.toFixed(2) + "deg");
      var f = frontIndex(a);
      if (f !== lastFront) {
        lastFront = f;
        cards3d.forEach(function (c, i) { c.classList.toggle("is-front", i === f); });
        ringCap.textContent = capTexts[f];
        if (WHATSAPP_NUMBER) wireWA(ringCta, "Hola, vi sus trabajos y quiero cotizar algo parecido a: " + capTexts[f] + ".");
      }
    }
    requestAnimationFrame(ringLoop);
  }
  if (ring3d) {
    requestAnimationFrame(ringLoop);
    ring3d.addEventListener("pointerenter", function () { if (fine) hovering = true; });
    ring3d.addEventListener("pointerleave", function () { hovering = false; });
    var startX = 0, lastX = 0;
    ring3d.addEventListener("pointerdown", function (e) { dragging = true; ang.target = null; startX = lastX = e.clientX; ang.vel = 0; ring3d.classList.add("drag"); try { ring3d.setPointerCapture(e.pointerId); } catch (_) {} });
    ring3d.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX;
      ang.drag += dx * .35; ang.vel = dx * .35;
    });
    function endDrag() { dragging = false; ring3d.classList.remove("drag"); }
    ring3d.addEventListener("pointerup", endDrag);
    ring3d.addEventListener("pointercancel", endDrag);
    function turn(dir) {
      var base = ang.target !== null ? ang.target : ang.drag;
      var cur = ang.auto + base + window.scrollY * .04;
      var snapped = Math.round(cur / 72) * 72 + dir * 72;
      ang.target = base + (snapped - cur);
      ang.vel = 0;
    }
    $("#ringPrev").addEventListener("click", function () { turn(1); });
    $("#ringNext").addEventListener("click", function () { turn(-1); });
    ring3d.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); turn(1); }
      if (e.key === "ArrowRight") { e.preventDefault(); turn(-1); }
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { ringVisible = es[0].isIntersecting; }, { rootMargin: "200px" }).observe(ring3d);
  }

  /* ---------- Proceso ---------- */
  var steps = $$(".step"), figs = $$(".pfig"), pnum = $("#pnum"), pbar = $("#pbar"), stepActive = -1;
  function setStep(i) {
    if (i === stepActive) return; stepActive = i;
    steps.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
    figs.forEach(function (f, k) { f.classList.toggle("is-on", k === i); });
    if (pnum) pnum.textContent = "0" + (i + 1);
    if (pbar) pbar.style.setProperty("--prog", ((i + 1) / steps.length).toFixed(2));
  }
  if (steps.length) {
    setStep(0);
    function stepsUpdate() {
      var mid = window.innerHeight * .5, best = 0, bd = 1e9;
      steps.forEach(function (s, i) {
        var r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      });
      setStep(best);
    }
    window.__stepsUpdate = stepsUpdate;
  }

  /* ---------- Bento: foco de luz que sigue al cursor ---------- */
  $$(".bx").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty("--mx", (e.clientX - r.left) + "px");
      b.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- Cobertura ---------- */
  var mapEl = $("#map"), covCta = $("#covCta"), mchips = $$("#mchips button"), nodes = $$(".node", mapEl), lines = $$(".map__lines path", mapEl);
  function selectMuni(name) {
    mapEl.classList.add("has-sel");
    nodes.forEach(function (n) { n.classList.toggle("on", n.getAttribute("data-m") === name); });
    lines.forEach(function (l) { l.classList.toggle("on", l.getAttribute("data-l") === name); });
    mchips.forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-m") === name); });
    covCta.textContent = "Escríbenos desde " + name;
    if (WHATSAPP_NUMBER) wireWA(covCta, "Hola, soy de " + name + ", Tabasco. Quiero cotizar un trabajo.");
  }
  function clearMuni() {
    mapEl.classList.remove("has-sel");
    nodes.concat(lines, mchips).forEach(function (n) { n.classList.remove("on"); });
    covCta.textContent = "Escríbenos desde tu municipio";
    if (WHATSAPP_NUMBER) wireWA(covCta, "Hola, soy de Tabasco y quiero cotizar un trabajo.");
  }
  nodes.concat(mchips).forEach(function (el) {
    var m = el.getAttribute("data-m");
    el.addEventListener("click", function () { selectMuni(m); });
    el.addEventListener("pointerenter", function () { if (fine) selectMuni(m); });
    el.addEventListener("focus", function () { selectMuni(m); });
    el.addEventListener("keydown", function (e) { if (el.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectMuni(m); } });
  });
  mapEl.addEventListener("pointerleave", function () { if (fine) clearMuni(); });
  $("#mchips").addEventListener("pointerleave", function () { if (fine) clearMuni(); });

  /* ---------- Formulario → WhatsApp ---------- */
  var form = $("#quoteForm"), okEl = $("#formOk");
  function setErr(id, msg) {
    var f = $("#" + id), e = $("#e-" + id.replace("f-", ""));
    if (e) e.textContent = msg || "";
    if (f) { f.parentNode.classList.toggle("invalid", !!msg); f.setAttribute("aria-invalid", msg ? "true" : "false"); }
  }
  ["f-nombre", "f-muni", "f-trabajo"].forEach(function (id) {
    var f = $("#" + id);
    f.addEventListener("input", function () { if (f.value.trim()) setErr(id, ""); });
    f.addEventListener("change", function () { if (f.value.trim()) setErr(id, ""); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nombre = $("#f-nombre").value.trim(), muni = $("#f-muni").value, trabajo = $("#f-trabajo").value;
    var medidas = $("#f-medidas").value.trim(), msg = $("#f-msg").value.trim(), ok = true;
    setErr("f-nombre", nombre ? "" : "Escribe tu nombre para saber cómo llamarte."); if (!nombre) ok = false;
    setErr("f-muni", muni ? "" : "Elige tu municipio."); if (!muni) ok = false;
    setErr("f-trabajo", trabajo ? "" : "Elige el tipo de trabajo."); if (!trabajo) ok = false;
    if (!ok) { var first = $(".invalid input, .invalid select", form); if (first) first.focus(); okEl.textContent = ""; return; }
    if (!WHATSAPP_NUMBER) return;
    var texto = "Hola, soy " + nombre + ". Quiero cotizar: " + trabajo + ". Municipio: " + muni + ". Medidas aproximadas: " + (medidas || "por definir") + ". Detalles: " + (msg || "te cuento por aquí") + ".";
    window.open(waLink(texto), "_blank", "noopener");
    okEl.textContent = "¡Listo! Se abrió WhatsApp con tu mensaje.";
  });

  /* ---------- Pie: palabra gigante que se llena + año ---------- */
  var fw = $("#footWord"); var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
  function footUpdate() {
    if (!fw) return;
    var r = fw.getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp((vh - r.top) / (vh * .6 + r.height * .3), 0, 1);
    fw.style.setProperty("--p", reduce ? 1 : p.toFixed(3));
  }

  /* ---------- Cursor halo + botones magnéticos ---------- */
  var halo = $("#halo");
  if (halo && fine && !reduce) {
    var hx = -100, hy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; });
    (function hl() { hx = lerp(hx, tx, .2); hy = lerp(hy, ty, .2); halo.style.transform = "translate(" + hx.toFixed(1) + "px," + hy.toFixed(1) + "px)"; requestAnimationFrame(hl); })();
    document.addEventListener("pointerover", function (e) { halo.classList.toggle("big", !!e.target.closest("a,button,summary,.node")); });
  }
  if (fine && !reduce) {
    $$(".magnetic").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) / r.width * 16, y = (e.clientY - (r.top + r.height / 2)) / r.height * 16;
        b.style.transform = "translate(" + clamp(x, -8, 8) + "px," + clamp(y, -8, 8) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- Bucle de scroll (rAF) ---------- */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 40 && !menu.classList.contains("open"));
    progress.style.setProperty("--prog", max > 0 ? (y / max).toFixed(4) : 0);
    // Hero: parallax y atenuación del texto
    var hh = hero.offsetHeight, hp = clamp(y / hh, 0, 1);
    scrollOff = y;
    if (!reduce) {
      stage.style.translate = "0 " + (y * -0.0).toFixed(1) + "px";
      stageInner.style.opacity = (1 - hp * .5).toFixed(2);
      heroText.style.opacity = (1 - hp * 1.1).toFixed(2);
      heroText.style.transform = "translateY(" + (y * .12).toFixed(1) + "px)";
      scrollTilt = isDesktop() ? 0 : (hp - .0) * 10;
    }
    manifestoUpdate(); expandUpdate(); stackUpdate(); footUpdate();
    if (window.__stepsUpdate) window.__stepsUpdate();
    geoReveal();
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req);
  onScroll();
  window.addEventListener("load", function () { onScroll(); setTimeout(onScroll, 300); });
})();
