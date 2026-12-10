/* =====================================================================
   SITE EXPRESS — camada de efeitos (fx.js)
   Depende (opcional): THREE r128, gsap 3 + ScrollTrigger, Lenis.
   Se alguma biblioteca não carregar, o site continua funcionando.
   ===================================================================== */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isMobile = window.innerWidth < 768;
  var hasGsap = typeof window.gsap !== 'undefined';
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  doc.classList.add('fx-js');

  /* ---------------- helpers ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------------- divisão de palavras ---------------- */
  function splitWords(el) {
    if (el.dataset.fxSplit) return;
    el.dataset.fxSplit = '1';
    var nodes = Array.prototype.slice.call(el.childNodes);
    el.innerHTML = '';
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'fx-w';
          var i = document.createElement('span'); i.className = 'fx-wi'; i.textContent = part;
          w.appendChild(i); el.appendChild(w);
        });
      } else {
        var w2 = document.createElement('span'); w2.className = 'fx-w';
        var i2 = document.createElement('span'); i2.className = 'fx-wi';
        i2.appendChild(n); w2.appendChild(i2); el.appendChild(w2);
      }
    });
  }

  var h1 = $('#inicio h1');
  if (h1) { h1.classList.add('fx-split'); }
  $$('main h2').forEach(function (h) { h.classList.add('fx-split'); });
  $$('.fx-split').forEach(splitWords);

  function revealSplit(el, delay) {
    var words = $$('.fx-wi', el);
    if (!hasGsap || reduce) { el.classList.add('fx-done'); return; }
    gsap.fromTo(words, { yPercent: 110, rotate: 4 }, {
      yPercent: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: 0.045, delay: delay || 0,
      onComplete: function () { el.classList.add('fx-done'); gsap.set(words, { clearProps: 'transform' }); }
    });
  }

  /* ---------------- preloader ---------------- */
  var loader = $('#fx-loader');
  var seen = false;
  try { seen = sessionStorage.getItem('fx_seen') === '1'; } catch (e) {}
  function startPage() {
    doc.classList.add('fx-loaded');
    if (h1) revealSplit(h1, 0.05);
    if (hasGsap && !reduce) {
      gsap.from('#inicio .lg\\:col-span-6 > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.15,
        clearProps: 'transform,opacity' });
    }
    var g = $('#fx-globe'); if (g) g.classList.add('is-on');
  }
  if (!loader || reduce || seen || !hasGsap) {
    if (loader) loader.remove();
    startPage();
  } else {
    try { sessionStorage.setItem('fx_seen', '1'); } catch (e) {}
    var cnt = $('.fx-load-count', loader), bar = $('.fx-load-bar i', loader), stat = $('.fx-load-status', loader);
    var steps = ['Carregando módulos', 'Compilando design', 'Otimizando velocidade', 'Publicando'];
    var o = { v: 0 };
    var tl = gsap.timeline({ onComplete: function () { loader.remove(); } });
    tl.to(o, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: function () {
        var v = Math.round(o.v);
        cnt.textContent = (v < 10 ? '00' : v < 100 ? '0' : '') + v;
        bar.style.transform = 'scaleX(' + (v / 100) + ')';
        stat.textContent = steps[Math.min(3, Math.floor(v / 26))];
      } })
      .to('.fx-load-inner', { opacity: 0, y: -20, duration: 0.4, ease: 'power2.in' }, '+=0.1')
      .add(startPage, '-=0.05')
      .to('#fx-loader .fx-panel.top', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '<')
      .to('#fx-loader .fx-panel.bot', { yPercent: 100, duration: 1, ease: 'expo.inOut' }, '<');
  }

  /* ---------------- rolagem suave (Lenis) ---------------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    if (hasGsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) { if (lenis) { e.preventDefault(); lenis.scrollTo(0); } return; }
    var t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, { offset: -84, duration: 1.4 });
    else window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 84, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* modal de plano: trava a rolagem suave enquanto estiver aberto */
  var pm = $('#plan-modal');
  if (pm) {
    pm.setAttribute('data-lenis-prevent', '');
    if (lenis) new MutationObserver(function () {
      if (pm.classList.contains('hidden')) lenis.start(); else lenis.stop();
    }).observe(pm, { attributes: true, attributeFilter: ['class'] });
  }
  /* comparativo / FAQ mudam a altura da página: recalcula os gatilhos */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#toggle-comparison-btn, .faq-item, [data-filter]') && window.ScrollTrigger) {
      setTimeout(function () { ScrollTrigger.refresh(); }, 450);
    }
  });

  /* ---------------- barra de progresso + header + HUD ---------------- */
  var prog = $('#fx-progress'), header = $('#site-header'), hud = $('#fx-hud'), buybar = $('#fx-buybar');
  var lastY = window.scrollY, vel = 0;
  var sections = [
    ['inicio', 'Início'], ['metodo', 'Método'], ['solucoes', 'Soluções'], ['projetos', 'Projetos'],
    ['tecnologia', 'Tecnologia'], ['compromissos', 'Compromissos'], ['duvidas', 'Dúvidas'], ['orcamento', 'Orçamento']
  ].map(function (s) { return [document.getElementById(s[0]), s[1]]; }).filter(function (s) { return s[0]; });
  var hudNum = hud && $('b', hud), hudName = hud && $('em', hud);
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    vel = y - lastY;
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (header) {
      var menuOpen = $('#mobile-menu') && !$('#mobile-menu').classList.contains('hidden');
      if (y > 200 && vel > 2 && !menuOpen) header.classList.add('fx-hide');
      else if (vel < -2 || y < 200) header.classList.remove('fx-hide');
    }
    if (hud) {
      var idx = 0;
      sections.forEach(function (s, i) { if (s[0].getBoundingClientRect().top < window.innerHeight * 0.45) idx = i; });
      var n = ('0' + (idx + 1)).slice(-2);
      if (hudNum.textContent !== n) { hudNum.textContent = n; hudName.textContent = sections[idx][1]; }
    }
    if (buybar) {
      var hero = document.getElementById('inicio'), pl = document.getElementById('solucoes'), oc = document.getElementById('orcamento');
      var pastHero = hero && hero.getBoundingClientRect().bottom < 0;
      var inPlans = pl && pl.getBoundingClientRect().top < innerHeight && pl.getBoundingClientRect().bottom > 0;
      var inForm = oc && oc.getBoundingClientRect().top < innerHeight;
      var show = pastHero && !inPlans && !inForm;
      buybar.style.transform = show ? 'translateY(0)' : '';
      doc.classList.toggle('fx-bar-on', !!show);
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- títulos ao rolar ---------------- */
  $$('main h2.fx-split').forEach(function (h) {
    if (!hasGsap || !window.ScrollTrigger || reduce) { h.classList.add('fx-done'); return; }
    ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () { revealSplit(h, 0); } });
  });

  /* ---------------- contadores ---------------- */
  $$('main section:nth-of-type(3) .font-display').forEach(function (el) {
    var m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || !hasGsap || !window.ScrollTrigger || reduce) return;
    var end = +m[1], suf = m[2], o = { v: 0 };
    el.textContent = '0' + suf;
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () {
      gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v) + suf; } });
    } });
  });

  /* ---------------- parallax ---------------- */
  if (hasGsap && window.ScrollTrigger && !reduce) {
    $$('.fx-bignum').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -30 }, { yPercent: -70, ease: 'none',
        scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    var wm = $$('.fx-wordmark span');
    if (wm.length) {
      gsap.fromTo(wm, { yPercent: 105 }, { yPercent: 0, ease: 'expo.out', duration: 1.2, stagger: 0.04,
        scrollTrigger: { trigger: '.fx-wordmark', start: 'top 95%', once: true } });
    }
    gsap.to('#inicio > .relative', { yPercent: 12, opacity: 0.35, ease: 'none',
      scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------------- marquee guiado pela rolagem ---------------- */
  var rows = $$('.fx-mrow');
  if (rows.length) {
    rows.forEach(function (r) { var t = $('.fx-mtrack', r); if (t) r.appendChild(t.cloneNode(true)); });
    var mx = [0, 0], boost = 0, skew = 0;
    (function tick() {
      boost = lerp(boost, Math.min(Math.abs(vel) * 0.25, 9), 0.08);
      skew = lerp(skew, Math.max(-8, Math.min(8, vel * 0.35)), 0.1);
      vel *= 0.9;
      rows.forEach(function (r, i) {
        var w = r.firstElementChild.offsetWidth || 1;
        var dir = i % 2 ? 1 : -1;
        mx[i] += dir * ((reduce ? 0.15 : 0.6) + boost);
        if (mx[i] <= -w) mx[i] += w; if (mx[i] > 0) mx[i] -= w;
        r.style.transform = 'translate3d(' + mx[i] + 'px,0,0) skewX(' + (reduce ? 0 : -skew) + 'deg)';
      });
      requestAnimationFrame(tick);
    })();
  }

  /* ---------------- cursor ---------------- */
  if (finePointer && !reduce) {
    var dot = document.createElement('div'); dot.className = 'fx-cursor';
    var ring = document.createElement('div'); ring.className = 'fx-cursor-ring'; ring.innerHTML = '<span></span>';
    document.body.appendChild(dot); document.body.appendChild(ring);
    doc.classList.add('fx-has-cursor');
    var cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    addEventListener('mousemove', function (e) { cx = e.clientX; cy = e.clientY; dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; }, { passive: true });
    (function loop() { rx = lerp(rx, cx, 0.16); ry = lerp(ry, cy, 0.16); ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', function (e) {
      var lab = e.target.closest('[data-cursor]');
      var hov = e.target.closest('a, button, [role="tab"], .faq-item');
      ring.classList.toggle('is-label', !!lab);
      ring.querySelector('span').textContent = lab ? lab.getAttribute('data-cursor') : '';
      ring.classList.toggle('is-hover', !lab && !!hov);
    });
    document.addEventListener('mouseleave', function () { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener('mouseenter', function () { dot.style.opacity = ring.style.opacity = 1; });
  }

  /* ---------------- botões magnéticos ---------------- */
  $$('a[href="#orcamento"].bg-gradient-to-r, #inicio a[href="#metodo"]').forEach(function (b) {
    b.classList.add('fx-mag');
    if (!finePointer || reduce) return;
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) * 0.3, y = (e.clientY - r.top - r.height / 2) * 0.4;
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    b.addEventListener('mouseleave', function () {
      b.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; b.style.transform = '';
      setTimeout(function () { b.style.transition = ''; }, 600);
    });
  });

  /* ---------------- texto embaralhado no menu ---------------- */
  var GLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*';
  $$('header nav a').forEach(function (a) {
    var orig = a.textContent, run = 0;
    a.addEventListener('mouseenter', function () {
      var id = ++run, f = 0;
      (function step() {
        if (id !== run) return;
        a.textContent = orig.split('').map(function (c, i) {
          if (c === ' ' || i < f / 2) return c;
          return GLY[(Math.random() * GLY.length) | 0];
        }).join('');
        if (f++ < orig.length * 2) requestAnimationFrame(step); else a.textContent = orig;
      })();
    });
  });

  /* ---------------- cards: spotlight + tilt 3D ---------------- */
  var cards = $$('main .reveal.rounded-2xl, main .fx-card, #tecnologia .group, .faq-item, #demo-screen');
  cards.forEach(function (c) {
    if (c.closest('form')) return;
    c.classList.add('fx-spot');
    var canTilt = finePointer && !reduce && c.offsetWidth < 720 && !c.classList.contains('faq-item') && c.id !== 'demo-screen';
    if (canTilt) c.classList.add('fx-tilt');
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (px * 100) + '%'); c.style.setProperty('--my', (py * 100) + '%');
      if (canTilt) c.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 7) + 'deg) rotateY(' + ((px - 0.5) * 9) + 'deg) translateZ(0)';
    });
    if (canTilt) c.addEventListener('mouseleave', function () {
      c.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1)'; c.style.transform = '';
      setTimeout(function () { c.style.transition = ''; }, 700);
    });
  });
  $$('#projetos a, #projetos article, #projetos [class*="cursor-pointer"]').forEach(function (p) { p.setAttribute('data-cursor', 'Ver'); });

  /* ---------------- mockup do hero em 3D (segue o mouse) ---------------- */
  var mock = $('#demo-screen') && $('#demo-screen').parentNode;
  if (mock && finePointer && !reduce) {
    var stage = mock.parentNode; stage.classList.add('fx-tilt-stage'); mock.classList.add('fx-tilt-3d');
    var tx = 0, ty = 0, ax = 0, ay = 0;
    addEventListener('mousemove', function (e) { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); }, { passive: true });
    (function m() {
      ax = lerp(ax, tx, 0.06); ay = lerp(ay, ty, 0.06);
      if (window.scrollY < innerHeight * 1.2) mock.style.transform = 'rotateY(' + (ax * -10 - 4) + 'deg) rotateX(' + (ay * 8 + 2) + 'deg)';
      requestAnimationFrame(m);
    })();
  }

  /* ---------------- GLOBO 3D (Three.js) ---------------- */
  var canvas = $('#fx-globe');
  if (canvas && window.THREE && window.FX_LAND) {
    try { initGlobe(canvas); } catch (err) { canvas.remove(); }
  } else if (canvas) { canvas.remove(); }

  function initGlobe(cv) {
    var T = window.THREE, hero = $('#inicio');
    var renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 2));
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.z = 6.2;
    var world = new T.Group(), globe = new T.Group();
    world.add(globe); scene.add(world);
    var R = 1.6;

    function ll(lat, lon, r) {
      var phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
      return new T.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
    }

    // esfera escura (esconde pontos de trás)
    globe.add(new T.Mesh(new T.SphereGeometry(R * 0.985, 64, 64), new T.MeshBasicMaterial({ color: 0x0d0e11 })));

    // pontos dos continentes
    var land = window.FX_LAND.split(';'), pos = new Float32Array(land.length * 3), rnd = new Float32Array(land.length);
    var landV = [];
    land.forEach(function (s, i) {
      var p = s.split(','), v = ll(+p[0], +p[1], R);
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; rnd[i] = Math.random(); landV.push(v);
    });
    var pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    pg.setAttribute('rnd', new T.BufferAttribute(rnd, 1));
    var pmat = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uSize: { value: (isMobile ? 3.6 : 4.4) * renderer.getPixelRatio() } },
      vertexShader: 'attribute float rnd; uniform float uTime; uniform float uSize; varying float vA;' +
        'void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0);' +
        ' float tw = 0.55+0.45*sin(uTime*1.6+rnd*40.0);' +
        ' vec3 n = normalize(normalMatrix*position); vA = smoothstep(-0.15,0.6,n.z)*tw;' +
        ' gl_PointSize = uSize*(0.75+rnd*0.5); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard;' +
        ' vec3 c = mix(vec3(1.0,0.42,0.0), vec3(1.0,0.72,0.42), vA); gl_FragColor = vec4(c, vA*smoothstep(0.5,0.1,d)); }'
    });
    globe.add(new T.Points(pg, pmat));

    // grade de latitude/longitude
    var gridMat = new T.LineBasicMaterial({ color: 0xff6a00, transparent: true, opacity: 0.08 });
    for (var la = -60; la <= 60; la += 30) {
      var gp = []; for (var lo = -180; lo <= 180; lo += 4) gp.push(ll(la, lo, R * 1.002));
      globe.add(new T.Line(new T.BufferGeometry().setFromPoints(gp), gridMat));
    }
    for (var lo2 = -180; lo2 < 180; lo2 += 30) {
      var gp2 = []; for (var la2 = -90; la2 <= 90; la2 += 4) gp2.push(ll(la2, lo2, R * 1.002));
      globe.add(new T.Line(new T.BufferGeometry().setFromPoints(gp2), gridMat));
    }

    // atmosfera (brilho na borda)
    var atm = new T.Mesh(new T.SphereGeometry(R * 1.16, 64, 64), new T.ShaderMaterial({
      transparent: true, side: T.BackSide, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vN; void main(){ float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0,0.0,1.0))), 4.0); gl_FragColor = vec4(1.0,0.42,0.0,1.0)*i*0.55; }'
    }));
    world.add(atm);

    // arcos de conexão saindo do Brasil (São Paulo) para o mundo
    var hub = [-23.5, -46.6], dests = [[40.7, -74], [51.5, -0.1], [38.7, -9.1], [35.7, 139.7], [-33.9, 151.2], [25.2, 55.3],
      [19.4, -99.1], [-34.6, -58.4], [48.9, 2.35], [1.35, 103.8], [-33.9, 18.4], [37.8, -122.4], [-12.0, -77.0], [52.5, 13.4]];
    var arcs = [];
    var arcMat = function () {
      return new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { uP: { value: 0 } },
        vertexShader: 'attribute float t; varying float vT; void main(){ vT=t; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: 'uniform float uP; varying float vT; void main(){ float head = smoothstep(uP-0.35, uP, vT)*step(vT,uP);' +
          ' float trail = 0.12*step(vT,uP); float a = max(head, trail); gl_FragColor = vec4(1.0,0.55+0.3*head,0.15, a); }' });
    };
    dests.forEach(function (d, i) {
      var a = ll(hub[0], hub[1], R), b = ll(d[0], d[1], R);
      var mid = a.clone().add(b).multiplyScalar(0.5), dist = a.distanceTo(b);
      mid.normalize().multiplyScalar(R + dist * 0.42);
      var curve = new T.QuadraticBezierCurve3(a, mid, b), pts = curve.getPoints(80);
      var g = new T.BufferGeometry().setFromPoints(pts), tt = new Float32Array(81);
      for (var k = 0; k <= 80; k++) tt[k] = k / 80;
      g.setAttribute('t', new T.BufferAttribute(tt, 1));
      var mat = arcMat(), line = new T.Line(g, mat);
      globe.add(line);
      var ping = new T.Mesh(new T.RingGeometry(0.02, 0.035, 32), new T.MeshBasicMaterial({ color: 0xff9436, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      ping.position.copy(b.clone().multiplyScalar(1.003)); ping.lookAt(b.clone().multiplyScalar(2));
      globe.add(ping);
      arcs.push({ mat: mat, ping: ping, off: i * 0.53, speed: 0.22 + (i % 4) * 0.04 });
    });
    // farol em São Paulo
    var hubM = new T.Mesh(new T.SphereGeometry(0.03, 16, 16), new T.MeshBasicMaterial({ color: 0xffffff }));
    hubM.position.copy(ll(hub[0], hub[1], R * 1.01)); globe.add(hubM);
    var hubRing = new T.Mesh(new T.RingGeometry(0.05, 0.065, 48), new T.MeshBasicMaterial({ color: 0xff6a00, transparent: true, side: T.DoubleSide, depthWrite: false }));
    hubRing.position.copy(ll(hub[0], hub[1], R * 1.005)); hubRing.lookAt(ll(hub[0], hub[1], R * 3)); globe.add(hubRing);

    // satélites (anel de partículas em órbita)
    var orbN = isMobile ? 260 : 600, op = new Float32Array(orbN * 3);
    for (var o = 0; o < orbN; o++) {
      var ang = Math.random() * Math.PI * 2, rr = R * (1.45 + Math.random() * 0.55);
      op[o * 3] = Math.cos(ang) * rr; op[o * 3 + 1] = (Math.random() - 0.5) * 0.08; op[o * 3 + 2] = Math.sin(ang) * rr;
    }
    var og = new T.BufferGeometry(); og.setAttribute('position', new T.BufferAttribute(op, 3));
    var orbit = new T.Points(og, new T.PointsMaterial({ color: 0xff8c2e, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false }));
    orbit.rotation.x = 0.35; orbit.rotation.z = -0.25; world.add(orbit);

    globe.rotation.y = 2.25; globe.rotation.x = 0.32; // começa mostrando as Américas

    var baseY = 0.15, mouse = { x: 0, y: 0 }, sm = { x: 0, y: 0 }, visible = true, scrollP = 0;
    addEventListener('mousemove', function (e) { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);

    function layout() {
      var w = hero.clientWidth, h = hero.clientHeight;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      if (w >= 1024) { world.position.set(1.95 * cam.aspect / 1.6, 0.15, 0); world.scale.setScalar(1.2); }
      else { world.position.set(0, -1.05, -1.2); world.scale.setScalar(0.62); }
      baseY = world.position.y;
    }
    layout(); addEventListener('resize', layout);

    var clock = new T.Clock();
    (function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      var t = clock.getElapsedTime();
      scrollP = Math.min(1, window.scrollY / (hero.clientHeight || 1));
      sm.x = lerp(sm.x, mouse.x, 0.04); sm.y = lerp(sm.y, mouse.y, 0.04);
      globe.rotation.y += reduce ? 0.0006 : 0.0022 + scrollP * 0.01;
      world.rotation.x = sm.y * 0.25; world.rotation.y = sm.x * 0.35;
      orbit.rotation.y = -t * 0.05;
      pmat.uniforms.uTime.value = t;
      arcs.forEach(function (a) {
        var p = ((t * a.speed + a.off) % 1.6);
        a.mat.uniforms.uP.value = Math.min(p, 1.0) * 1.35;
        var land = Math.max(0, p - 1.0) / 0.6;
        a.ping.material.opacity = p > 1.0 ? (1 - land) : 0;
        var s = 1 + land * 3; a.ping.scale.set(s, s, s);
        if (p > 1.45) a.mat.uniforms.uP.value = 0;
      });
      var hp = (t % 2) / 2; hubRing.scale.setScalar(1 + hp * 2.4); hubRing.material.opacity = 1 - hp;
      world.position.y += (baseY - scrollP * 0.8 - world.position.y) * 0.1;
      renderer.render(scene, cam);
    })();
  }
})();
