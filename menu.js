/* Cinwicca · the same fixed menu on every older page (articles, samples, almanac, 2027 by Sign).
   One line in each page loads it, right after <body>. To change a name or link, change it here
   (and in i18n.js for the newer pages). */
(function () {
  const root = new URL('.', document.currentScript.src).href;
  // [file, English, Português, Español]
  const ITEMS = [
    ["2027-por-signo.html","2027 by Sign","2027 por Signo","2027 por Signo"],
    ["about.html","The Work","O Trabalho","El Trabajo"],
    ["readings.html","Offerings","Sessões","Sesiones"],
    ["samples.html","Samples","Modelos","Muestras"],
    ["voices.html","Voices","Vozes","Voces"],
    ["writing.html","Writing","Escritos","Escritura"],
    ["almanac/index.html","Almanac","Almanaque","Almanaque"],
    ["shop.html","Shop","Loja","Tienda"],
    ["begin.html","Begin","Começar","Comenzar"]
  ];
  const here = location.pathname.split('/').slice(-2).join('/');
  const now = /almanac\//.test(here) ? 'almanac/index.html' : /por-signo/.test(here) ? '2027-por-signo.html' : /almanaque-2027/.test(here) ? 'shop.html'
    : /privacidade/.test(here) ? '' : /samples\/|area-of-life|blueprint/.test(here) ? 'samples.html' : 'writing.html';
  const read = () => { try { return localStorage.getItem('sb_lang'); } catch (e) { return null; } };
  const ok = l => ['en', 'pt', 'es'].includes(l);
  let lang = ok(read()) ? read() : (navigator.language || 'en').slice(0, 2).toLowerCase(); if (!ok(lang)) lang = 'en';

  const font = document.createElement('link'); font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500&family=Inter:wght@400;600&display=swap'; document.head.append(font);
  const css = document.createElement('style');
  css.textContent = 'body>nav{display:none!important}body{padding-top:var(--cwm,72px)!important}html{scroll-padding-top:calc(var(--cwm,72px) + 16px)}' +
    'header.top{top:var(--cwm,72px)!important}header.top .home-link,header.top .lang-switch,.gate-top{display:none!important}.gate{top:var(--cwm,72px)!important}' +
    '@media(max-width:880px){table.bodies,table.keys-table{display:block;overflow-x:auto;max-width:100%}}' +
    '@media print{cinwicca-menu{display:none!important}body{padding-top:0!important}}';
  document.head.append(css);

  const host = document.createElement('cinwicca-menu'); host.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:200;display:block';
  const sh = host.attachShadow({ mode: 'open' });
  sh.innerHTML = `<style>
*{box-sizing:border-box;margin:0}
nav{display:flex;align-items:center;justify-content:space-between;padding:.55rem 2rem;background:#070b1e;border-bottom:1px solid rgba(212,177,90,.3);font:400 13.5px/1.7 Inter,system-ui,sans-serif}
a{color:#d6c7a2;text-decoration:none;white-space:nowrap}a:hover,.links a[aria-current]{color:#ecd49a}
.links a[aria-current]{text-decoration:underline;text-underline-offset:7px;text-decoration-color:rgba(212,177,90,.6)}
.brand{display:flex;align-items:center;gap:11px;font:500 15px Cinzel,Georgia,serif;letter-spacing:.22em;text-transform:uppercase;color:#d4b15a}
.seal{width:46px;height:46px;border-radius:50%;background:url('${root}cinwicca-emblema-full.png') 50% 43%/172% no-repeat;box-shadow:0 0 0 1px rgba(212,177,90,.42),0 0 18px rgba(212,177,90,.35)}
.right{display:flex;align-items:center;gap:22px}.links{display:flex;align-items:center;gap:20px}.links a{padding:8px 0}
.links a.begin{border:1px solid rgba(212,177,90,.42);padding:8px 17px;border-radius:2px;color:#ecd49a;text-decoration:none}
.lang{display:inline-flex;border:1px solid rgba(212,177,90,.3);border-radius:99px;overflow:hidden}
button{background:none;border:0;color:#a99878;font:600 11.5px Inter,system-ui,sans-serif;letter-spacing:.1em;padding:8px 13px;cursor:pointer}button+button{border-left:1px solid rgba(212,177,90,.2)}button[aria-pressed=true]{background:#d4b15a;color:#08090f}
a:focus-visible,button:focus-visible{outline:2px solid #d4b15a;outline-offset:2px}
@media(max-width:1180px){nav{flex-wrap:wrap;padding:.45rem 1.2rem 0}.right{display:contents}.links{order:3;width:calc(100% + 2.4rem);margin:.4rem -1.2rem 0;padding:0 1.2rem;justify-content:safe center;overflow-x:auto;scrollbar-width:none;border-top:1px solid rgba(212,177,90,.18)}.links::-webkit-scrollbar{display:none}.links a{flex:none;font-size:14px;padding:11px 0}.links a.begin{margin:5px 0;padding:6px 14px}}
@media(max-width:760px){.links{justify-content:flex-start;padding-right:3rem;-webkit-mask:linear-gradient(90deg,#000 88%,transparent);mask:linear-gradient(90deg,#000 88%,transparent)}}
@media(max-width:480px){.brand{font-size:13px;letter-spacing:.1em;gap:8px}.seal{width:36px;height:36px}}
</style><nav aria-label="Cinwicca"><a class="brand" href="${root}index.html"><span class="seal"></span>Cinwicca</a><div class="right"><div class="links">` +
    ITEMS.map(i => `<a href="${root + i[0]}"${i[0] === now ? ' aria-current="page"' : ''}${i[0] === 'begin.html' ? ' class="begin"' : ''}></a>`).join('') +
    `</div><div class="lang" role="group" aria-label="Language">${['en', 'pt', 'es'].map(l => `<button type="button" data-l="${l}">${l.toUpperCase()}</button>`).join('')}</div></div></nav>`;
  const links = sh.querySelector('.links');
  function paint() {
    links.querySelectorAll('a').forEach((a, n) => { a.textContent = ITEMS[n][{ en: 1, pt: 2, es: 3 }[lang]]; });
    sh.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
    const c = links.querySelector('[aria-current]'); if (c) links.scrollLeft = c.offsetLeft - links.offsetLeft - links.clientWidth / 2 + c.offsetWidth / 2;
  }
  // the page's own language buttons stay in place, hidden, and do the work
  const own = l => document.querySelector(`body>nav [data-lang="${l}"],body>nav [data-go="${l}"],header.top .lang-switch [data-lang="${l}"]`);
  const PAIR = { 'the-sleeping-phoenix.html': { es: 'el-fenix-dormido.html' }, 'el-fenix-dormido.html': { en: 'the-sleeping-phoenix.html' } };
  sh.querySelector('.lang').addEventListener('click', e => {
    const l = e.target.dataset.l; if (!l) return;
    lang = l; const b = own(l); if (b) b.click();
    try { localStorage.setItem('sb_lang', l); } catch (x) {}
    const twin = (PAIR[here.split('/').pop()] || {})[l]; if (twin) { location.href = root + twin; return; }
    paint();
  });
  document.body.prepend(host); paint();
  const size = () => document.documentElement.style.setProperty('--cwm', host.offsetHeight + 'px');
  size(); new ResizeObserver(size).observe(host);
  addEventListener('load', () => { const b = own(lang); if (b && ok(read()) && !b.classList.contains('active')) b.click(); paint(); });
})();
