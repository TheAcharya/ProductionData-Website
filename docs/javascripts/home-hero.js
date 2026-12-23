/* The Acharya Technology — app hero page animation.
   Space starfield with soft nebula and light tech sparkles.
   Runs only when #zensical-hero-canvas exists; always animates, ignoring prefers-reduced-motion.
   Follows the site colour scheme (slate / default). */
(function () {
  var ACCENT = "100, 207, 126"; /* #64cf7e */
  var FAR = 160;
  var MID = 70;
  var NEAR = 28;
  var SPARKS = 18;

  var PALETTE = {
    slate: {
      bg: "#07080d",
      star: "220, 228, 255",
      starGlow: "180, 200, 255",
      nebulaDeep: "30, 80, 50",
      nebulaSoft: "80, 180, 110",
      starAlpha: 1,
      nebulaAlpha: 0.65
    },
    default: {
      bg: "#eef0f8",
      star: "40, 90, 55",
      starGlow: "100, 207, 126",
      nebulaDeep: "160, 210, 175",
      nebulaSoft: "120, 190, 140",
      starAlpha: 0.85,
      nebulaAlpha: 0.6
    }
  };

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function schemeKey() {
    var raw = document.body.getAttribute("data-md-color-scheme") || "slate";
    return raw === "default" ? "default" : "slate";
  }

  function start(canvas, visual) {
    var ctx = canvas.getContext("2d");
    var reduce = false; /* always animate; set to true for a still starfield */
    var w = 0;
    var h = 0;
    var dpr = 1;
    var cx = 0;
    var cy = 0;
    var logoR = 80;
    var far = [];
    var mid = [];
    var near = [];
    var sparks = [];
    var raf = 0;
    var t = 0;
    var palette = PALETTE[schemeKey()];

    function syncPalette() {
      palette = PALETTE[schemeKey()];
    }

    function origin() {
      if (visual) {
        var vr = visual.getBoundingClientRect();
        var cr = canvas.getBoundingClientRect();
        cx = vr.left - cr.left + vr.width / 2;
        cy = vr.top - cr.top + vr.height / 2;
        logoR = Math.max(vr.width, vr.height) * 0.52;
      } else {
        cx = w * 0.68;
        cy = h * 0.45;
        logoR = Math.min(w, h) * 0.14;
      }
    }

    function makeStar(layer) {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        size: layer === "far" ? rand(0.4, 1.1) : layer === "mid" ? rand(0.7, 1.6) : rand(1.0, 2.2),
        alpha: layer === "far" ? rand(0.15, 0.45) : layer === "mid" ? rand(0.25, 0.65) : rand(0.35, 0.85),
        twinkle: rand(0.008, 0.025),
        phase: rand(0, Math.PI * 2),
        driftX: layer === "far" ? rand(-0.03, 0.03) : layer === "mid" ? rand(-0.08, 0.08) : rand(-0.14, 0.14),
        driftY: layer === "far" ? rand(-0.02, 0.02) : layer === "mid" ? rand(-0.05, 0.05) : rand(-0.09, 0.09)
      };
    }

    function makeSpark() {
      var angle = rand(0, Math.PI * 2);
      return {
        angle: angle,
        dist: logoR * rand(1.3, 3.6),
        speed: rand(0.0015, 0.0045) * (Math.random() < 0.5 ? 1 : -1),
        size: rand(1.2, 2.4),
        alpha: rand(0.35, 0.75),
        life: rand(0, 1),
        pulse: rand(0.015, 0.03)
      };
    }

    function seed() {
      far = [];
      mid = [];
      near = [];
      sparks = [];
      for (var i = 0; i < FAR; i++) far.push(makeStar("far"));
      for (var j = 0; j < MID; j++) mid.push(makeStar("mid"));
      for (var k = 0; k < NEAR; k++) near.push(makeStar("near"));
      for (var s = 0; s < SPARKS; s++) sparks.push(makeSpark());
    }

    function size() {
      /* Size from the hero, not the canvas bitmap. Every current engine can
         shrink a canvas to its width/height ratio when the CSS height is a
         percentage, which leaves a hard edge. Pixel width and height are
         definite, so that ratio cannot shrink the field. */
      var hero = canvas.parentElement || canvas;
      var r = hero.getBoundingClientRect();
      var vv = window.visualViewport;
      var nextW = Math.max(1, Math.ceil(r.width || 0));
      var nextH = Math.max(1, Math.ceil(r.height || 0));
      if (vv) {
        var vw = Math.ceil(vv.width || 0);
        var vh = Math.ceil(vv.height || 0);
        if (vw > nextW + 1) nextW = vw;
        if (vh > nextH + 1) nextH = vh;
      }
      var nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW === w && nextH === h && nextDpr === dpr && canvas.width > 1) return;
      w = nextW;
      h = nextH;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      origin();
      seed();
      syncPalette();
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, w, h);
    }

    function wrap(star) {
      if (star.x < -4) star.x = w + 4;
      if (star.x > w + 4) star.x = -4;
      if (star.y < -4) star.y = h + 4;
      if (star.y > h + 4) star.y = -4;
    }

    function drawNebula() {
      var na = palette.nebulaAlpha;
      var g1 = ctx.createRadialGradient(cx, cy, logoR * 0.3, cx, cy, logoR * 4.2);
      g1.addColorStop(0, "rgba(" + ACCENT + ", " + 0.18 * na + ")");
      g1.addColorStop(0.35, "rgba(" + ACCENT + ", " + 0.07 * na + ")");
      g1.addColorStop(0.7, "rgba(" + palette.nebulaDeep + ", " + 0.05 * na + ")");
      g1.addColorStop(1, "rgba(" + hexToRgb(palette.bg) + ", 0)");
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(cx, cy, logoR * 4.2, 0, Math.PI * 2);
      ctx.fill();

      var ox = cx - logoR * 0.9;
      var oy = cy + logoR * 0.5;
      var g2 = ctx.createRadialGradient(ox, oy, 0, ox, oy, logoR * 2.4);
      g2.addColorStop(0, "rgba(" + palette.nebulaSoft + ", " + 0.08 * na + ")");
      g2.addColorStop(1, "rgba(" + hexToRgb(palette.bg) + ", 0)");
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(ox, oy, logoR * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    function hexToRgb(hex) {
      var h = hex.replace("#", "");
      return (
        parseInt(h.slice(0, 2), 16) +
        ", " +
        parseInt(h.slice(2, 4), 16) +
        ", " +
        parseInt(h.slice(4, 6), 16)
      );
    }

    function drawStars(list, techBias) {
      var sa = palette.starAlpha;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        s.x += s.driftX;
        s.y += s.driftY;
        s.phase += s.twinkle;
        wrap(s);

        var twinkle = 0.55 + 0.45 * Math.sin(s.phase);
        var alpha = s.alpha * twinkle * sa;
        var size = s.size;
        var isTech = techBias && i % 7 === 0;

        ctx.beginPath();
        if (isTech) {
          ctx.fillStyle = "rgba(" + ACCENT + ", " + alpha + ")";
          ctx.shadowColor = "rgba(" + ACCENT + ", " + Math.min(0.9, alpha) + ")";
          ctx.shadowBlur = 8;
        } else {
          ctx.fillStyle = "rgba(" + palette.star + ", " + alpha + ")";
          ctx.shadowColor = "rgba(" + palette.starGlow + ", " + alpha * 0.5 + ")";
          ctx.shadowBlur = 3;
        }
        ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
        ctx.fill();

        if (techBias && isTech && alpha > 0.5) {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(" + ACCENT + ", " + alpha * 0.45 + ")";
          ctx.lineWidth = 0.7;
          var arm = size * 3.2;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
    }

    function drawSparks() {
      for (var i = 0; i < sparks.length; i++) {
        var sp = sparks[i];
        sp.angle += sp.speed;
        sp.life += sp.pulse;
        var breathe = 0.7 + 0.3 * Math.sin(sp.life);
        var dist = sp.dist + Math.sin(sp.life * 0.7) * logoR * 0.12;
        var x = cx + Math.cos(sp.angle) * dist;
        var y = cy + Math.sin(sp.angle) * dist;

        ctx.beginPath();
        ctx.fillStyle = "rgba(" + ACCENT + ", " + sp.alpha * breathe * palette.starAlpha + ")";
        ctx.shadowColor = "rgba(" + ACCENT + ", 0.8)";
        ctx.shadowBlur = 12;
        ctx.arc(x, y, sp.size * breathe, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    function drawLogoGlow() {
      var g = ctx.createRadialGradient(cx, cy, logoR * 0.4, cx, cy, logoR * 1.6);
      g.addColorStop(0, "rgba(" + ACCENT + ", " + 0.14 * palette.nebulaAlpha + ")");
      g.addColorStop(0.6, "rgba(" + ACCENT + ", " + 0.05 * palette.nebulaAlpha + ")");
      g.addColorStop(1, "rgba(" + ACCENT + ", 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, logoR * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    function render(animated) {
      syncPalette();
      ctx.fillStyle = palette.bg;
      ctx.shadowBlur = 0;
      ctx.fillRect(0, 0, w, h);

      drawNebula();
      drawStars(far, false);
      drawStars(mid, false);
      drawStars(near, true);
      if (animated) {
        drawSparks();
      } else {
        for (var i = 0; i < sparks.length; i++) {
          var sp = sparks[i];
          var x = cx + Math.cos(sp.angle) * sp.dist;
          var y = cy + Math.sin(sp.angle) * sp.dist;
          ctx.beginPath();
          ctx.fillStyle = "rgba(" + ACCENT + ", " + sp.alpha * palette.starAlpha + ")";
          ctx.shadowColor = "rgba(" + ACCENT + ", 0.7)";
          ctx.shadowBlur = 10;
          ctx.arc(x, y, sp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }
      drawLogoGlow();
    }

    function frame() {
      if (!document.body.contains(canvas)) {
        cancelAnimationFrame(raf);
        return;
      }
      t += 1;
      origin();
      render(true);
      raf = requestAnimationFrame(frame);
    }

    size();
    if (reduce) {
      render(false);
    } else {
      frame();
    }

    function onResize() {
      if (!document.body.contains(canvas)) return;
      size();
      if (reduce) render(false);
    }

    window.addEventListener("resize", onResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", onResize);
    }

    if (window.ResizeObserver && canvas.parentElement) {
      var ro = new ResizeObserver(function () {
        if (!document.body.contains(canvas)) return;
        size();
        if (reduce) render(false);
      });
      ro.observe(canvas.parentElement);
    }

    /* Palette toggle updates data-md-color-scheme on <body> */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        syncPalette();
        if (reduce) render(false);
      });
      mo.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-md-color-scheme"]
      });
    }
  }


  /* Visible search control — prefer the search field/form, then the header search label */
  function searchAnchor() {
    var candidates = [
      document.querySelector(".md-search__form"),
      document.querySelector('.md-header [data-md-component="search"]'),
      document.querySelector(".md-header .md-search"),
      document.querySelector('.md-header label[for="__search"]')
    ];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el) continue;
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
    return null;
  }

  /* Align logo left edge with the start of the header search field on desktop */
  function alignVisualToSearch(visual) {
    if (!visual) return;
    var narrow = window.matchMedia("(max-width: 64em)").matches;
    if (narrow) {
      visual.style.left = "50%";
      visual.style.right = "auto";
      visual.style.transform = "translate(-50%, -50%)";
      visual.classList.add("is-placed");
      return;
    }
    var anchor = searchAnchor();
    if (!anchor) {
      visual.classList.add("is-placed");
      return;
    }
    var left = anchor.getBoundingClientRect().left;
    var width = visual.getBoundingClientRect().width;
    var maxLeft = Math.max(16, window.innerWidth - width - 16);
    left = Math.min(Math.max(16, left), maxLeft);
    visual.style.left = left + "px";
    visual.style.right = "auto";
    visual.style.transform = "translateY(-50%)";
    visual.classList.add("is-placed");
  }

  function init() {
    var canvas = document.getElementById("zensical-hero-canvas");
    if (!canvas || canvas.dataset.rpReady) return;
    canvas.dataset.rpReady = "1";
    var visual = document.querySelector(".zensical-hero__visual");
    alignVisualToSearch(visual);
    window.addEventListener("resize", function () {
      alignVisualToSearch(visual);
    });
    start(canvas, visual);
  }


  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
