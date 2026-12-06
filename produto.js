/* Nomand Store — página de produto (produto.html?id=...). Dados: catalog.json + d/<shard>.json */
const CATS = [
  {id:'homem', t:'Homem'}, {id:'mulher', t:'Mulher'}, {id:'bolsas', t:'Bolsas'},
  {id:'crianca', t:'Criança'}, {id:'eletronicos', t:'Eletrônicos'}, {id:'perfumaria', t:'Perfumaria'},
];
const IG = 'https://www.instagram.com/nomad_store_envios/';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const id = new URLSearchParams(location.search).get('id') || '';
let settings = {}, size = '';
const waNumber = () => (settings.whatsapp || '').replace(/\D/g, '');
const waLink = text => 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(text);
const pageUrl = () => location.origin + location.pathname + '?id=' + encodeURIComponent(id);

/* números de contato: principal e segundo atendimento */
const fmtTel = n => n.startsWith('55') && n.length === 13 ? `+55 ${n.slice(2, 4)} ${n.slice(4, 9)}-${n.slice(9)}` : n.startsWith('595') ? `+595 ${n.slice(3, 6)} ${n.slice(6)}` : '+' + n;
function fillContacts(st, text) {
  const n1 = (st.whatsapp || '').replace(/\D/g, ''), n2 = (st.whatsapp2 || '').replace(/\D/g, '');
  document.querySelectorAll('.n1').forEach(e => e.textContent = n1 ? fmtTel(n1) : '');
  document.querySelectorAll('.n2').forEach(e => e.textContent = n2 ? fmtTel(n2) : '');
  document.querySelectorAll('.wa2').forEach(a => { a.hidden = !n2; a.href = 'https://wa.me/' + n2 + '?text=' + encodeURIComponent(text || 'Olá, Nomand Store!'); });
}

/* métricas (mesmas chaves da vitrine) */
const KEY = 'nomand_metrics_v1';
function track(kind, data = {}) {
  try {
    const m = JSON.parse(localStorage.getItem(KEY)) || {views:0, wa:0, prod:{}, req:[], src:{}};
    if (kind === 'wa') { m.wa++; m.src[data.src || 'outro'] = (m.src[data.src || 'outro'] || 0) + 1; if (data.product) m.prod[data.product] = (m.prod[data.product] || 0) + 1; }
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch (e) {}
  if (window.gtag) gtag('event', kind === 'wa' ? 'generate_lead' : kind, data);
  if (window.fbq && kind === 'wa') fbq('track', 'Contact', data);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-wa],[data-p]');
  if (!el) return;
  if (el.dataset.p) { track('wa', {src: el.dataset.src || 'produto', product: el.dataset.p}); return; }
  e.preventDefault(); track('wa', {src: el.dataset.src}); location.href = waLink(el.dataset.wa);
});

/* menu */
const nav = CATS.map(c => `<li><a href="index.html?c=${c.id}#vitrine">${c.t}</a></li>`).join('');
$('#menu').innerHTML = nav;
$('#footCats').innerHTML = '<li class="eyebrow" style="margin-bottom:6px">Vitrine</li>' + nav;
$('#burger').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); });
$('#yr').textContent = new Date().getFullYear();

const GENERIC = {
  perfumaria: 'Fragrância original, selecionada pela curadoria Nomand Store. Consulte volumes, concentrações e disponibilidade pelo WhatsApp.',
  eletronicos: 'Confirme modelo, cor, capacidade e garantia diretamente com a nossa equipe.',
  bolsas: 'Peça original, selecionada pela curadoria Nomand Store. Consulte cores, tamanhos e disponibilidade pelo WhatsApp.',
};
const genericDesc = p => GENERIC[p.c] || `Peça original ${p.b}, selecionada pela curadoria Nomand Store. Consulte cores, tamanhos e disponibilidade pelo WhatsApp.`;

function card(p) {
  const label = p.b + ' — ' + p.n;
  return `<article class="card">
    <a class="pl" href="produto.html?id=${encodeURIComponent(p.i)}">
      <div class="ph">${p.e ? '<span class="tag enc">Sob encomenda</span>' : p.s ? `<span class="tag">${esc(p.s)}</span>` : ''}<img src="${esc(p.m)}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy" decoding="async"></div>
      <span class="b">${esc(p.b)}</span><h4>${esc(p.n)}</h4>
    </a>
    <a class="cta" data-p="${esc(label)}" data-src="relacionados" href="${waLink(`Olá, Nomand Store! Tenho interesse em: ${label}. Poderia me passar disponibilidade e orçamento?`)}">Consultar ${arrow}</a>
  </article>`;
}

function gallery(imgs, alt) {
  const main = $('#galMain');
  main.innerHTML = imgs.map((src, k) => `<figure class="gal-slide"><img src="${esc(src)}" alt="${esc(alt)}${imgs.length > 1 ? ` — foto ${k + 1}` : ''}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></figure>`).join('');
  const many = imgs.length > 1;
  $('#galThumbs').innerHTML = many ? imgs.map((src, k) => `<button type="button" data-k="${k}" aria-label="Foto ${k + 1}" ${k ? '' : 'aria-current="true"'}><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('') : '';
  $('#gPrev').hidden = $('#gNext').hidden = $('#gCount').hidden = !many;
  const go = k => main.scrollTo({left: k * main.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  const cur = () => Math.round(main.scrollLeft / Math.max(1, main.clientWidth));
  const sync = () => {
    const k = cur();
    $('#gCount').textContent = `${k + 1} / ${imgs.length}`;
    document.querySelectorAll('#galThumbs button').forEach((b, i) => b.toggleAttribute('aria-current', i === k));
  };
  sync();
  main.onscroll = () => requestAnimationFrame(sync);
  $('#galThumbs').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.k); };
  $('#gPrev').onclick = () => go(Math.max(0, cur() - 1));
  $('#gNext').onclick = () => go(Math.min(imgs.length - 1, cur() + 1));
  main.onkeydown = e => { if (e.key === 'ArrowRight') { e.preventDefault(); $('#gNext').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); $('#gPrev').click(); } };
}

function waText(p) {
  const color = (p._facts || []).find(f => f[0] === 'Cor');
  return `Olá, Nomand Store! Tenho interesse em: ${p.b} — ${p.n}` +
    (color ? ` (cor ${color[1]})` : '') + (size ? `, tamanho ${size}` : '') +
    `.\nVi no site: ${pageUrl()}\nPoderia me passar disponibilidade, prazo de entrega e orçamento?`;
}
function setWa(p) { const a = $('#pWa'); a.href = waLink(waText(p)); a.dataset.p = p.b + ' — ' + p.n; a.dataset.src = 'pagina-produto'; $('#waFloat').href = a.href; $('#waFloat').dataset.p = a.dataset.p; $('#pWa2').href = 'https://wa.me/' + (settings.whatsapp2 || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(waText(p)); }

function notFound() {
  $('#pdp').removeAttribute('aria-busy');
  $('#pName').textContent = 'Peça não encontrada';
  $('#pSub').textContent = 'Ela pode ter saído da vitrine — mas provavelmente conseguimos para você.';
  $('#pWa').href = '#'; $('#pWa').dataset.wa = 'Olá, Nomand Store! Procuro uma peça que vi no site: '; $('#pWa').dataset.src = 'pdp-404';
  document.querySelector('.gal').hidden = true;
}

/* 1) nome e foto na hora (dados do cartão clicado); 2) detalhes; 3) confere com o catálogo e monta os relacionados */
const catOf = p => CATS.find(x => x.id === p.c) || {t: ''};
function head(p) {
  const c = CATS.find(x => x.id === p.c) || {t: ''};
  document.title = `${p.b} ${p.n} · Nomand Store`;
  $('#crumbs').innerHTML = `<a href="index.html">Início</a><span>/</span><a href="index.html?c=${p.c}#vitrine">${esc(c.t)}</a>${p.s && p.s !== c.t ? `<span>/</span><a href="index.html?c=${p.c}&s=${encodeURIComponent(p.s)}#vitrine">${esc(p.s)}</a>` : ''}`;
  $('#pBrand').textContent = p.b; $('#pBrand').href = `index.html?c=${p.c}&q=${encodeURIComponent(p.b)}#vitrine`;
  $('#pName').textContent = p.n;
  $('#pSub').textContent = [c.t, p.s !== c.t ? p.s : ''].filter(Boolean).join(' · ') + ' · Sob consulta';
}
function body(p, d) {
  size = '';
  const imgs = (d.g && d.g.length ? d.g : [p.m]).filter(Boolean);
  if (!imgs.includes(p.m) && p.m && !(d.g && d.g.length)) imgs.unshift(p.m);
  gallery(imgs, p.b + ' ' + p.n);


  // tamanhos (vão na mensagem)
  const facts = (d.f || []).slice();
  const zi = facts.findIndex(f => /^Tamanhos/.test(f[0]));
  if (zi >= 0) {
    const sizes = facts[zi][1].split(' · ').filter(Boolean);
    facts.splice(zi, 1);
    if (sizes.length) {
      $('#pSizes').hidden = false;
      $('#sizeChips').innerHTML = sizes.map(z => `<button type="button" class="chip" aria-pressed="false">${esc(z)}</button>`).join('');
      $('#sizeChips').onclick = e => {
        const b = e.target.closest('.chip'); if (!b) return;
        const on = b.getAttribute('aria-pressed') !== 'true';
        document.querySelectorAll('#sizeChips .chip').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', String(on)); size = on ? b.textContent : ''; setWa(p);
      };
    }
  }
  p._facts = facts;
  setWa(p);

  $('#pShip').innerHTML = p.e
    ? `<b>Importação sob encomenda</b><span>Esta peça é trazida especialmente para você, com prazo de entrega um pouco maior. Confirmamos o prazo exato no atendimento.</span>`
    : `<b>Pronta entrega ou sob encomenda</b><span>Alguns produtos são importados sob encomenda, com prazo de entrega um pouco maior. Confirmamos disponibilidade e prazo antes de qualquer compromisso.</span>`;
  $('#pShip').classList.toggle('enc', !!p.e);

  const desc = p.d || d.d || genericDesc(p);
  $('#pDesc').innerHTML = desc.split(/\n+/).map(t => `<p>${esc(t)}</p>`).join('');
  $('#pFacts').innerHTML = facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#pFacts').hidden = !facts.length;
  $('#pdp').removeAttribute('aria-busy');

}
function related(cat, p) {
  const c = catOf(p);
  // relacionados: mesma subcategoria, depois mesma marca/categoria
  const same = cat.products.filter(x => x.i !== p.i && x.c === p.c);
  const pool = [...same.filter(x => x.s === p.s && x.b === p.b), ...same.filter(x => x.s === p.s && x.b !== p.b), ...same.filter(x => x.s !== p.s)];
  const rel = [...new Map(pool.slice(0, 40).map(x => [x.i, x])).values()].sort(() => Math.random() - .5).slice(0, 8);
  if (rel.length) {
    $('#relWrap').hidden = false;
    $('#relTitle').textContent = p.s ? `Mais em ${p.s}` : `Mais em ${c.t}`;
    $('#relAll').href = `index.html?c=${p.c}${p.s ? '&s=' + encodeURIComponent(p.s) : ''}#vitrine`;
    $('#relAll').textContent = `Ver tudo em ${p.s || c.t}`;
    $('#related').innerHTML = rel.map(card).join('');
  }
}
let shownP = '', first = null;
const bare = p => JSON.stringify(p, (k, v) => k[0] === '_' ? undefined : v);
function show(p) {
  shownP = bare(p) + JSON.stringify(settings);
  fillContacts(settings); head(p);
  if (!first) gallery(first = [p.m], p.b + ' ' + p.n);
  return window.NM_DET.then(det => {
    if (shownP !== bare(p) + JSON.stringify(settings)) return;
    const d = det[id] || {}, g = (d.g || [])[0];
    body(p, {...d, g: g && g !== p.m ? [p.m] : d.g}); // texto e botão já; foto grande entra quando estiver pronta
    if (g && g !== p.m) { const im = new Image(); im.src = g; im.decode().catch(() => {}).then(() => gallery(d.g, p.b + ' ' + p.n)); }
  });
}
try { const c = JSON.parse(sessionStorage.getItem('nomand_p')); if (c && c.p.i === id) { settings = c.s || {}; show(c.p); } } catch (e) {}
window.NM_CAT.then(cat => {
  const p = cat.products.find(x => x.i === id);
  if (!p) return notFound();
  settings = cat.settings || {};
  if (shownP !== bare(p) + JSON.stringify(settings)) show(p);
  related(cat, p);
  document.addEventListener('click', e => {
    const a = e.target.closest('.card .pl'); if (!a) return;
    const n = cat.products.find(x => x.i === new URL(a.href).searchParams.get('id'));
    try { sessionStorage.setItem('nomand_p', JSON.stringify({p: n, s: settings})); } catch (err) {}
  });
}).catch(() => { if (!shownP) notFound(); });
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* no celular, o botão redondo some enquanto o botão principal está na tela */
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => document.getElementById('waFloat').classList.toggle('off', e.isIntersecting)).observe(document.getElementById('pWa'));
