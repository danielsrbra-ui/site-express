/* Medição do Site Express 7: Google Analytics, Google Ads, pixel da Meta e contagem de visitas da Cloudflare.
   Regras: nada carrega com os códigos vazios; Google e Meta só depois do "Aceitar" do visitante;
   a contagem da Cloudflare não usa cookies e por isso não espera o "Aceitar";
   só sai o NOME do evento, nunca nome, CPF, CNPJ, telefone ou respostas;
   nunca carrega em link de contrato pronto (#c=...), porque esse endereço leva os dados do cliente. */
(function () {
  'use strict';
  var C = window.SITE_EXPRESS || {}, R = C.conversoes || {};
  var ADS = /^AW-\d+$/.test(String(C.googleAds || '').trim()) ? C.googleAds.trim() : '';
  var GA = /^G-[A-Z0-9]+$/.test(String(C.analytics || '').trim()) ? C.analytics.trim() : '';
  var VISITAS = /^[a-f0-9]{32}$/.test(String(C.cloudflare || '').trim()) ? C.cloudflare.trim() : '';
  var PIXEL = /^\d+$/.test(String(C.pixelMeta || '').trim()) ? String(C.pixelMeta).trim() : '';
  var CHAVE = 'siteexpress_cookies', GOOGLE = { planos: 'viu_planos', whatsapp: 'contato_whatsapp', briefing: 'briefing_enviado', contrato: 'contrato_enviado' }, META = { planos: 'ViewContent', whatsapp: 'Contact', briefing: 'Lead', contrato: 'SubmitApplication' };
  var pagina = location.pathname.split('/').pop() || 'index.html';
  function le(g, k) { try { return window[g].getItem(k) || ''; } catch (e) { return ''; } }
  function grava(g, k, v) { try { window[g].setItem(k, v); } catch (e) {} }

  // clique de anúncio do Google: guardado só nesta visita
  var m = location.search.match(/[?&](gclid|gbraid|wbraid)=([\w-]{1,300})(?=&|$)/);
  if (m) grava('sessionStorage', 'se7_google', m[1] + '=' + m[2]);
  function google() { return m ? m[1] + '=' + m[2] : le('sessionStorage', 'se7_google'); }

  // campanha do link (utm_...): só as cinco etiquetas conhecidas, guardadas só nesta visita
  var utm = (location.search.match(/utm_(source|medium|campaign|content|term)=[\w.%+-]{1,100}(?=&|$)/g) || []).join('&');
  if (utm) grava('sessionStorage', 'se7_campanha', utm); else utm = le('sessionStorage', 'se7_campanha');
  function endereco() { var q = [google(), utm].filter(Boolean).join('&'); return location.origin + location.pathname + (q ? '?' + q : ''); }

  function contratoPronto() { return location.hash.indexOf('#c=') === 0; }
  function teste() { return /[?&]teste=1/.test(location.search); }
  var ligado = false, viu = false, TITULO = { 'index.html': 'Início', 'briefing.html': 'Briefing', 'contrato.html': 'Contrato' };
  function script(u) { var s = document.createElement('script'); s.async = true; s.src = u; document.head.appendChild(s); }
  function liga() {
    if (ligado || contratoPronto() || teste() || pagina === 'privacidade.html') return;
    ligado = true;
    // a visita automática do Google usa o endereço real da página: antes de carregar, ficam nele só os parâmetros conhecidos do site.
    // Quem aceitou em outra página recebe de volta o clique do anúncio, para a tag do Google achar.
    var g = google(), q = location.search.slice(1).split('&').filter(function (x) { return /^(plano=[a-z]{1,20}|de=briefing|enviado=1|previa=depoimentos|(gclid|gbraid|wbraid)=[\w-]{1,300}|utm_(source|medium|campaign|content|term)=[\w.%+-]{1,100})$/i.test(x); });
    if (g && !m) q.push(g);
    try { history.replaceState(history.state, '', location.pathname + (q.length ? '?' + q.join('&') : '') + location.hash); } catch (e) {}
    if (GA || ADS) {
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      // título e endereço fixos nos eventos: nada do que o cliente preencheu pode ir junto
      var fixo = { page_title: TITULO[pagina] || 'Site Express 7', page_location: endereco() };
      window.gtag('set', fixo);
      if (GA) window.gtag('config', GA, fixo);
      if (ADS) window.gtag('config', ADS, { allow_enhanced_conversions: false, page_title: fixo.page_title, page_location: fixo.page_location });
      script('https://www.googletagmanager.com/gtag/js?id=' + (GA || ADS));
    }
    if (PIXEL) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      n.disablePushState = true;
      n('set', 'autoConfig', false, PIXEL); // não ler botões nem campos da página
      n('init', PIXEL); n('track', 'PageView');
      script('https://connect.facebook.net/en_US/fbevents.js');
    }
    if (viu) evento('planos');
  }

  function evento(nome) {
    if (!ligado || contratoPronto() || !META[nome]) return;
    if (nome !== 'whatsapp') { if (le('sessionStorage', 'se7_' + nome)) return; grava('sessionStorage', 'se7_' + nome, '1'); }
    var r = String(R[nome] || '').trim();
    if (GA) window.gtag('event', GOOGLE[nome], { send_to: GA });
    if (ADS && /^[\w-]+$/.test(r)) window.gtag('event', 'conversion', { send_to: ADS + '/' + r });
    if (PIXEL) window.fbq('track', META[nome]);
  }

  // aviso de cookies: só existe quando há código preenchido
  function aviso() {
    if (document.getElementById('se7-cookies')) return;
    var d = document.createElement('div'); d.id = 'se7-cookies'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.style.cssText = 'position:fixed;z-index:60;left:12px;right:12px;bottom:' + (document.querySelector('button.fixed[data-zap]') ? 88 : 12) + 'px;max-width:520px;padding:16px 18px;border-radius:16px;background:#17191d;border:1px solid #3a3e46;color:#eef0f3;font:15px/1.5 Inter,system-ui,sans-serif;box-shadow:0 14px 40px #000a';
    var p = document.createElement('p'); p.style.cssText = 'margin:0 0 12px';
    p.textContent = 'Com o seu ok, usamos cookies do Google e da Meta para medir as visitas e mostrar nossos anúncios a quem já passou por aqui. O site funciona igual se você recusar. ';
    var a = document.createElement('a'); a.href = 'privacidade.html'; a.textContent = 'Aviso de privacidade'; a.style.cssText = 'color:inherit;text-decoration:underline'; p.appendChild(a); d.appendChild(p);
    var l = document.createElement('div'); l.style.cssText = 'display:flex;gap:10px';
    [['Recusar', 'nao'], ['Aceitar', 'sim']].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.dataset.cookies = x[1];
      b.style.cssText = 'flex:1;min-height:44px;border-radius:12px;border:1px solid #8b909a;background:transparent;color:inherit;font:600 15px Inter,system-ui,sans-serif;cursor:pointer';
      b.onclick = function () { grava('localStorage', CHAVE, x[1]); d.remove(); if (x[1] === 'sim') liga(); }; l.appendChild(b);
    });
    d.appendChild(l); document.body.appendChild(d);
  }

  function apagaCookies() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim(); if (!/^(_gcl|_fbp|_fbc|_ga)/.test(n)) return;
      ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(function (h) { document.cookie = n + '=;path=/;max-age=0' + (h ? ';domain=' + h : ''); });
    });
  }

  window.SE7_MEDIR = {
    evento: evento,
    origem: function (msg) { return google() ? msg + '\n\nVim pelo Google.' : msg; },
    google: function () { return !!google(); },
    mudar: function () { try { localStorage.removeItem(CHAVE); } catch (e) {} apagaCookies(); if (GA || ADS || PIXEL) aviso(); return !!(GA || ADS || PIXEL); }
  };

  // contrato: conta o toque no botão que abre o WhatsApp com o aceite
  document.addEventListener('click', function (e) { if (pagina === 'contrato.html' && e.target.closest && e.target.closest('#enviar')) evento('contrato'); });

  // aceite direto (Instagram e Facebook): a página do contrato avisa quando o aceite deu certo, sem dados
  document.addEventListener('contrato-aceito', function () { evento('contrato'); });

  // chegou a ver os planos: serve para o público de remarketing
  var pl = document.getElementById('planos');
  if (pl && window.IntersectionObserver) new IntersectionObserver(function (l, o) { if (l.some(function (x) { return x.isIntersecting; })) { o.disconnect(); viu = true; evento('planos'); } }, { rootMargin: '-40% 0px -40% 0px' }).observe(pl);

  // contagem de visitas sem cookies; nunca no link de contrato pronto
  if (VISITAS && !contratoPronto() && !teste()) {
    var v = document.createElement('script'); v.type = 'module'; v.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    v.setAttribute('data-cf-beacon', JSON.stringify({ token: VISITAS })); document.head.appendChild(v);
  }

  if ((GA || ADS || PIXEL) && !contratoPronto() && !teste()) {
    var e = le('localStorage', CHAVE);
    if (e === 'sim') liga(); else if (e !== 'nao' && pagina !== 'privacidade.html') aviso();
  }
  if (pagina === 'briefing.html' && /[?&]enviado=1/.test(location.search)) evento('briefing');
})();
