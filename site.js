// ── COSMOS CANVAS ──
const canvas = document.getElementById('cosmos');
const ctx = canvas.getContext('2d');
let W, H, stars = [];
function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

for (let i = 0; i < 180; i++) {
  stars.push({
    x: Math.random(), y: Math.random(),
    r: Math.random() * 1.2 + 0.2,
    o: Math.random() * 0.6 + 0.15,
    speed: Math.random() * 0.0003 + 0.0001,
    phase: Math.random() * Math.PI * 2,
    gold: Math.random() > 0.85
  });
}
let t = 0;
function drawCosmos() {
  ctx.clearRect(0, 0, W, H);
  const grad = ctx.createRadialGradient(W*0.3, H*0.2, 0, W*0.5, H*0.5, W*0.8);
  grad.addColorStop(0, 'rgba(31,42,90,0.18)');
  grad.addColorStop(0.5, 'rgba(13,16,32,0.08)');
  grad.addColorStop(1, 'rgba(8,9,15,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  stars.forEach(s => {
    const pulse = Math.sin(t * s.speed * 1000 + s.phase) * 0.3 + 0.7;
    ctx.beginPath();
    ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.gold
      ? `rgba(212,177,90,${s.o * pulse})`
      : `rgba(220,210,200,${s.o * pulse})`;
    ctx.fill();
  });
  if (window.__sparks) window.__sparks(performance.now());
  t += 0.016;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(drawCosmos);
}
drawCosmos();

// ── SCROLL REVEAL ──
const observer = new IntersectionObserver(
  entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  }),
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 3) * 0.1}s`;
  observer.observe(el);
});

// ── FORM SUBMIT ──
function getDict() { return (window.__i18n && window.__i18n[window.__lang]) || {}; }
function stripHtml(s) { const d = document.createElement('div'); d.innerHTML = s || ''; return d.textContent || ''; }

// Encode form data the way Netlify Forms expects (application/x-www-form-urlencoded)
function encodeFormData(data) {
  return Object.keys(data)
    .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(data[k]))
    .join('&');
}

// Post to Netlify Forms in the background. Falls back to a mailto if the
// site is opened locally (file://) or the network post fails, so nothing is ever lost.
function postToNetlify(formName, data, mailtoSubject, mailtoBody, onDone) {
  const payload = Object.assign({ 'form-name': formName }, data);
  const isLive = location.protocol === 'http:' || location.protocol === 'https:';
  if (!isLive) {
    // Opened from a file — Netlify isn't there; use the e-mail fallback.
    window.location.href = `mailto:cinwicca@gmail.com?subject=${encodeURIComponent(mailtoSubject)}&body=${encodeURIComponent(mailtoBody)}`;
    onDone();
    return;
  }
  fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: encodeFormData(payload)
  })
    .then(() => onDone())
    .catch(() => {
      window.location.href = `mailto:cinwicca@gmail.com?subject=${encodeURIComponent(mailtoSubject)}&body=${encodeURIComponent(mailtoBody)}`;
      onDone();
    });
}

// ── MAIN SOUL-PATH FORM ──
const soulFormEl = document.getElementById('soulForm');
if (soulFormEl) {
  soulFormEl.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const name = document.getElementById('name').value;
    const dob = document.getElementById('dob').value;
    const service = document.querySelector('input[name="service"]:checked');
    const format = document.querySelector('input[name="format"]:checked');
    const L = getDict();

    if (!email || !name || !dob) {
      alert(L['alert.required'] || 'Please fill in your name, email and date of birth to continue.');
      return;
    }
    if (!service) {
      alert(L['alert.service'] || 'Please select a service offering.');
      return;
    }
    if (!format) {
      alert(L['alert.format'] || 'Please choose a format.');
      return;
    }

    const k = service.dataset.key;
    const svcName = stripHtml(L['svc.' + k + '.name'] || k);
    const isFollow = k === 'follow';
    const fmtName = stripHtml(L[isFollow ? 'fmt.live' : (format.value === 'written' ? 'fmt.written' : 'fmt.session')] || format.value);
    const svcPrice = stripHtml(L[isFollow ? 'price.follow' : ('price.' + k + (format.value === 'written' ? (window.__xmas ? '.x' : '.w') : '.s'))] || '') + ((window.__xmas && !isFollow && format.value === 'written') ? ' (Christmas −40%)' : '');
    const isGift = document.getElementById('isGift') && document.getElementById('isGift').checked;
    const giftFor = isGift ? document.getElementById('giftFor').value : '';
    const giftFrom = isGift ? document.getElementById('giftFrom').value : '';
    const serviceLabel = `${svcName} · ${fmtName} – ${svcPrice}`;

    const data = {
      email: email,
      name: name,
      'data-consent': 'yes · ' + new Date().toISOString(),
      dob: dob,
      pob: document.getElementById('pob').value,
      tob: document.getElementById('tob').value,
      service: serviceLabel,
      lifeNow: document.getElementById('lifeNow').value,
      priorKnowledge: document.getElementById('priorKnowledge').value,
      expectations: document.getElementById('expectations').value,
      freeSpace: document.getElementById('freeSpace').value,
      needSupport: document.getElementById('needSupport').value,
      'is-gift': isGift ? 'yes' : 'no',
      'gift-for': giftFor,
      'gift-from': giftFrom
    };

    const mailBody =
`SOUL PATH REQUEST
=================
Name: ${data.name}
Email: ${data.email}
Date of Birth: ${data.dob}
Place of Birth: ${data.pob}
Time of Birth: ${data.tob}

Service Requested: ${data.service}
Gift: ${isGift ? 'YES — for ' + giftFor + ', from ' + giftFrom : 'no'}

WHERE I AM IN MY LIFE:
${data.lifeNow}

PRIOR KNOWLEDGE (HD / Astrology / Numerology):
${data.priorKnowledge}

EXPECTATIONS & FOCUS AREA:
${data.expectations}

FREE SPACE:
${data.freeSpace}

SLIDING SCALE / SUPPORT:
${data.needSupport}
`;

    postToNetlify('soul-path', data, `Soul Path Request — ${serviceLabel} — ${name}`, mailBody, function () {
      document.getElementById('soulForm').style.display = 'none';
      document.getElementById('formSuccess').classList.add('visible');
      window.scrollTo({ top: document.getElementById('formSuccess').offsetTop - 100, behavior: 'smooth' });
    });
  });
}

// ── GIFT TOGGLE + gift-card thumbnails preselect the reading ──
(function () {
  const box = document.getElementById('giftBox'), cb = document.getElementById('isGift');
  if (cb) cb.addEventListener('change', function () { box.classList.toggle('open', cb.checked); });
  document.querySelectorAll('[data-gift-key]').forEach(function (a) {
    a.addEventListener('click', function () {
      const r = document.querySelector('input[name="service"][data-key="' + a.dataset.giftKey + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change')); }
      const w = document.getElementById('fmtW'); if (w) w.checked = true;
      if (cb) { cb.checked = true; box.classList.add('open'); }
    });
  });
})();

// ── FORMAT PRICES (follow the chosen reading and language) ──
function updateFormat() {
  const sel = document.querySelector('input[name="service"]:checked');
  const wItem = document.getElementById('fmtWItem');
  const wP = document.getElementById('fmtWPrice'), sP = document.getElementById('fmtSPrice'), sN = document.getElementById('fmtSName');
  if (!wP) return;
  const L = getDict();
  const k = sel ? sel.dataset.key : null;
  if (k === 'follow') {
    wItem.classList.add('fmt-hidden');
    document.getElementById('fmtW').checked = false;
    document.getElementById('fmtS').checked = true;
    sN.setAttribute('data-i18n', 'fmt.live'); sN.innerHTML = L['fmt.live'] || '';
    sP.setAttribute('data-i18n', 'price.follow'); sP.innerHTML = L['price.follow'] || '';
    wP.removeAttribute('data-i18n'); wP.innerHTML = '';
    return;
  }
  wItem.classList.remove('fmt-hidden');
  sN.setAttribute('data-i18n', 'fmt.session'); sN.innerHTML = L['fmt.session'] || '';
  if (k) {
    const wk = 'price.' + k + (window.__xmas ? '.x' : '.w');
    wP.setAttribute('data-i18n', wk); wP.innerHTML = L[wk] || '';
    sP.setAttribute('data-i18n', 'price.' + k + '.s'); sP.innerHTML = L['price.' + k + '.s'] || '';
  } else {
    wP.removeAttribute('data-i18n'); sP.removeAttribute('data-i18n'); wP.innerHTML = ''; sP.innerHTML = '';
  }
}
document.querySelectorAll('input[name="service"]').forEach(function (r) { r.addEventListener('change', updateFormat); });
document.addEventListener('DOMContentLoaded', function () {
  updateFormat();
  document.querySelectorAll('.lang-switch button').forEach(function (b) {
    b.addEventListener('click', function () { setTimeout(updateFormat, 0); });
  });
});

// ── GIFT / CARTA DAS EMOÇÕES ──

// o PDF acompanha o idioma escolhido
function updateGiftDownload() {
  const a = document.getElementById('giftDownload');
  if (!a) return;
  const l = (window.__lang === 'pt' || window.__lang === 'en' || window.__lang === 'es') ? window.__lang : 'en';
  a.setAttribute('href', 'carta-das-emocoes-crianca-' + l + '.pdf');
}
document.addEventListener('DOMContentLoaded', function () {
  updateGiftDownload();
  document.querySelectorAll('.lang-switch button').forEach(function (b) {
    b.addEventListener('click', function () { setTimeout(updateGiftDownload, 0); });
  });
});

const giftFormEl = document.getElementById('giftForm');
if (giftFormEl) {
  giftFormEl.addEventListener('submit', function (e) {
    e.preventDefault();
    const gEmail = document.getElementById('giftEmail').value;
    const gConsent = document.getElementById('giftConsent').checked;
    const L = getDict();

    if (!gEmail) {
      alert(L['alert.gift'] || 'Please add your email to receive the Card.');
      return;
    }

    const data = { email: gEmail, 'newsletter-consent': gConsent ? 'yes' : 'no' };

    const mailBody =
`CARTA DAS EMOÇÕES — DOWNLOAD

E-mail: ${gEmail}
Newsletter consent: ${gConsent ? 'yes' : 'no'}`;

    postToNetlify('baralho', data, 'Carta das Emoções — download', mailBody, function () {
      giftFormEl.style.display = 'none';
      const up = document.querySelector('.gift-upsell');
      if (up) up.style.display = 'none';
      document.getElementById('giftSuccess').classList.add('visible');
    });
  });
}

// ── SHARE / TESTIMONIAL FORM ──
const shareFormEl = document.getElementById('share');
if (shareFormEl) {
  shareFormEl.addEventListener('submit', function (e) {
    e.preventDefault();
    const sName = document.getElementById('shareName').value;
    const sEmail = document.getElementById('shareEmail').value;
    const sWords = document.getElementById('shareWords').value;
    const sPerm = document.getElementById('sharePermission').checked;
    const L = getDict();

    if (!sName || !sWords) {
      alert(L['alert.share'] || 'Please add your name and your words.');
      return;
    }

    const data = {
      name: sName,
      email: sEmail || '(not provided)',
      'permission-to-publish': sPerm ? 'yes' : 'no',
      words: sWords
    };

    const mailBody =
`A REFLECTION FROM A SOUL
========================
Name: ${sName}
Email: ${sEmail || '(not provided)'}
Permission to publish: ${sPerm ? 'YES' : 'NO'}

WORDS:
${sWords}
`;

    postToNetlify('reflection', data, `A reflection from ${sName}`, mailBody, function () {
      shareFormEl.innerHTML = '<div style="text-align:center; padding:1rem 0;"><div style="font-size:2rem; color:var(--gold); margin-bottom:0.8rem;">✦</div><p style="font-family:\'Cormorant Garamond\',serif; font-style:italic; font-size:1.2rem; color:var(--gold-lt);">' + (L['share.thanks'] || 'Thank you for your words. They are received with gratitude.') + '</p></div>';
    });
  });
}

// ── MENU: on narrow screens the row of links slides; bring the current page into view ──
document.addEventListener('DOMContentLoaded', function () {
  const m = document.getElementById('menu'), c = m && m.querySelector('[aria-current]');
  if (c) m.scrollLeft = c.offsetLeft - m.offsetLeft - m.clientWidth / 2 + c.offsetWidth / 2;
});

// ── WRITING: each visitor sees the pieces that exist in their language ──
(function () {
  const show = () => document.querySelectorAll('[data-langs]').forEach(c => {
    c.hidden = c.dataset.langs !== 'all' && c.dataset.langs !== window.__lang;
  });
  document.addEventListener('DOMContentLoaded', show);
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();

// ── begin.html?reading=soul&gift=1 arrives with the reading already chosen ──
document.addEventListener('DOMContentLoaded', function () {
  if (!document.getElementById('soulForm')) return;
  const q = new URLSearchParams(location.search), gift = q.get('gift') === '1';
  const r = Array.from(document.querySelectorAll('input[name="service"]')).find(x => x.dataset.key === q.get('reading'));
  if (r) { r.checked = true; r.dispatchEvent(new Event('change')); }
  if (gift) {
    const w = document.getElementById('fmtW'), cb = document.getElementById('isGift');
    if (w) w.checked = true;
    if (cb) { cb.checked = true; cb.dispatchEvent(new Event('change')); }
  }
});

// ── CHRISTMAS POP-UP ──
// Appears after NATAL_ESPERA seconds, until 6 January; once closed it rests NATAL_DESCANSO days.
// The monthly letter never appears in the same visit as this one.
window.__visita = (function () { try { const v = Number(sessionStorage.getItem('cin_visita')) || Date.now(); sessionStorage.setItem('cin_visita', v); return v; } catch (e) { return Date.now(); } })();
let natalNestaPagina = false;
window.__natalVisto = function () { try { return natalNestaPagina || !!sessionStorage.getItem('cin_natal_visita'); } catch (e) { return natalNestaPagina; } };
(function () {
  const NATAL_ESPERA = 6, NATAL_DESCANSO = 5, box = document.getElementById('xm');
  if (!box || !box.showModal || !window.__xmas || document.getElementById('soulForm')) return;
  let last = 0; try { last = Number(localStorage.getItem('cin_natal')) || 0; } catch (e) {}
  if (Date.now() - last < NATAL_DESCANSO * 864e5) return;
  box.querySelectorAll('[data-xm-close]').forEach(b => b.addEventListener('click', () => box.close()));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  const r = setInterval(function () {
    const a = document.activeElement;
    if (document.hidden || Date.now() - window.__visita < NATAL_ESPERA * 1000 || document.querySelector('dialog[open]') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
    clearInterval(r);
    natalNestaPagina = true;
    try { sessionStorage.setItem('cin_natal_visita', '1'); localStorage.setItem('cin_natal', String(Date.now())); } catch (e) {}
    box.showModal();
  }, 500);
})();

// ── GOLD SPARKS: four-point stars that open and close, and now and then a falling star ──
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const N = innerWidth < 700 ? 14 : 30, sp = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 8, p: Math.random() * 6.28, v: .35 + Math.random() * .6 }));
  let fall = null, next = performance.now() + 5000;
  function star(x, y, r, a) { const k = r * .13; ctx.globalAlpha = a; ctx.fillStyle = '#ffe9b4'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? k : r; ctx.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } ctx.fill(); ctx.globalAlpha = a * .22; ctx.beginPath(); ctx.arc(x, y, r * .8, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1; }
  window.__sparks = function (now) {
    for (const s of sp) { const a = Math.max(0, Math.sin(now / 1000 * s.v + s.p)); if (a > .05) star(s.x * W, s.y * H, s.r * (.5 + a / 2), a * .9); }
    if (!fall && now > next) fall = { x: W * (.3 + Math.random() * .6), y: H * Math.random() * .35, t: now };
    if (fall) { const u = (now - fall.t) / 1100; if (u > 1) { fall = null; next = now + 9000 + Math.random() * 9000; } else { const x = fall.x - u * W * .28, y = fall.y + u * H * .26, g = ctx.createLinearGradient(x, y, x + 150, y - 75); g.addColorStop(0, 'rgba(255,240,205,' + Math.sin(u * 3.14) + ')'); g.addColorStop(1, 'rgba(255,240,205,0)'); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 150, y - 75); ctx.stroke(); } }
  };
})();


/* Carta mensal: aparece uma vez, sem pressa. Depois de fechada, descansa 60 dias. */
(function(){
  const ESPERA=25, DESCANSO=60, box=document.getElementById('nl'), f=document.getElementById('nlForm'), ok=document.getElementById('nlOk');
  if(!box||!box.showModal) return;
  const get=()=>{try{return localStorage.getItem('cin_carta')||''}catch(e){return ''}}, set=v=>{try{localStorage.setItem('cin_carta',v)}catch(e){}};
  const texto=()=>{const t=new Date(),n=new Date(t.getFullYear(),t.getMonth()+(t.getDate()>=18?1:0),1),v=n.getFullYear()===2027&&getDict()['nl.m'+(n.getMonth()+1)];
    document.getElementById('nlTaste').hidden=!v;document.getElementById('nlM').textContent=v||'';document.getElementById('nlLang').value=window.__lang||'en'};
  let visto=false;
  const abrir=()=>{if(box.open)return;visto=true;texto();f.hidden=false;ok.hidden=true;box.showModal()};
  const fechar=()=>box.close();
  box.addEventListener('close',()=>{if(get()!=='sim')set(String(Date.now()))});
  box.querySelectorAll('[data-nl-close]').forEach(b=>b.onclick=fechar);
  box.addEventListener('click',e=>{if(e.target===box)fechar()});
  document.querySelectorAll('[data-nl-open]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();abrir()}));
  f.addEventListener('submit',e=>{e.preventDefault();const b=f.querySelector('.nl-go');b.disabled=true;document.getElementById('nlErr').hidden=true;
    fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(f)).toString()})
    .then(r=>{if(!r.ok)throw 0;set('sim');f.hidden=true;ok.hidden=false;ok.querySelector('h2').focus()}).catch(()=>{document.getElementById('nlErr').hidden=false}).finally(()=>{b.disabled=false})});
  const s=get(), livre=s!=='sim'&&(!s||Date.now()-Number(s)>DESCANSO*864e5);
  if(!livre) return;
  const inicio=window.__visita;
  const tentar=()=>{if(visto||window.__natalVisto()){clearInterval(r);return}
    const a=document.activeElement, escreve=a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName), noForm=!!document.getElementById('soulForm')||!!document.querySelector('dialog[open]');
    if(Date.now()-inicio>ESPERA*1000&&!escreve&&!noForm&&!document.hidden){clearInterval(r);abrir()}};
  const r=setInterval(tentar,1000);
})();
