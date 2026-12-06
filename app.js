/* Nomand Store — vitrine. O catálogo vem de catalog.json (editável pelo cantinho secreto). */
const CATS = [
  {id:'homem', t:'Homem', d:'Alfaiataria, tênis e essenciais das grandes maisons: Boss, Hugo, Ralph Lauren, Zegna, Golden Goose, Veja e mais.'},
  {id:'mulher', t:'Mulher', d:'Calçados, vestidos, acessórios e beleza das maisons mais desejadas.'},
  {id:'bolsas', t:'Bolsas', d:'A Maison das Bolsas: Valentino, Fendi, Bottega Veneta, Dolce & Gabbana, Marc Jacobs, JW Pei e mais.'},
  {id:'crianca', t:'Criança', d:'Do enxoval à moda praia: Ralph Lauren Kids, Boss Kids, Hugo Kids, Vilebrequin e Veja Kids.'},
  {id:'eletronicos', t:'Eletrônicos', d:'iPhone, Apple Watch, iPad, MacBook, drones e games. Confira modelos, cores e capacidades sob consulta.'},
  {id:'perfumaria', t:'Perfumaria', d:'Nicho árabe — Lattafa, Rasasi, Afnan, Maison Alhambra — e importados de Creed, Xerjoff, Tom Ford, MFK, Byredo e mais.'},
];
const PAGE = 24;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

window.NOMAND = { catalog: { settings: {}, covers: {}, products: [] }, CATS, render: () => {} };
const S = () => window.NOMAND.catalog;
const waNumber = () => (S().settings.whatsapp || '').replace(/\D/g, '');
const waLink = text => 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(text);

/* números de contato: principal e segundo atendimento */
const fmtTel = n => n.startsWith('55') && n.length === 13 ? `+55 ${n.slice(2, 4)} ${n.slice(4, 9)}-${n.slice(9)}` : n.startsWith('595') ? `+595 ${n.slice(3, 6)} ${n.slice(6)}` : '+' + n;
function fillContacts(st, text) {
  const n1 = (st.whatsapp || '').replace(/\D/g, ''), n2 = (st.whatsapp2 || '').replace(/\D/g, '');
  document.querySelectorAll('.n1').forEach(e => e.textContent = n1 ? fmtTel(n1) : '');
  document.querySelectorAll('.n2').forEach(e => e.textContent = n2 ? fmtTel(n2) : '');
  document.querySelectorAll('.wa2').forEach(a => { a.hidden = !n2; a.href = 'https://wa.me/' + n2 + '?text=' + encodeURIComponent(text || 'Olá, Nomand Store!'); });
}

/* --- métricas locais --- */
const KEY = 'nomand_metrics_v1';
const M = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {views:0, wa:0, prod:{}, req:[], src:{}}; } catch (e) { return {views:0, wa:0, prod:{}, req:[], src:{}}; } };
function track(kind, data = {}) {
  try {
    const m = M();
    if (kind === 'view') m.views++;
    if (kind === 'wa') { m.wa++; m.src[data.src || 'outro'] = (m.src[data.src || 'outro'] || 0) + 1; if (data.product) m.prod[data.product] = (m.prod[data.product] || 0) + 1; }
    if (kind === 'req') { m.req.unshift({q: data.q, at: new Date().toISOString()}); m.req = m.req.slice(0, 50); }
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch (e) {}
  if (window.gtag) gtag('event', kind === 'wa' ? 'generate_lead' : kind, data);
  if (window.fbq && kind === 'wa') fbq('track', 'Contact', data);
}
window.NOMAND.metrics = M; window.NOMAND.metricsKey = KEY;

function openWa(text, src, product) {
  track('wa', {src, product});
  location.href = waLink(text);
}
// todos os links de WhatsApp: href real (funciona em iPhone/Android) + registro do clique
document.addEventListener('click', e => {
  const el = e.target.closest('[data-wa],[data-p]');
  if (!el) return;
  if (el.dataset.p) { track('wa', {src: 'produto', product: el.dataset.p}); return; }
  e.preventDefault();
  openWa(el.dataset.wa, el.dataset.src);
});

/* --- catálogo --- */
let idx = null; // índice por categoria + texto de busca, montado uma vez
const hay = new WeakMap();
const byCat = id => { if (!idx) { idx = {}; S().products.forEach(p => (idx[p.c] ||= []).push(p)); } return idx[id] || []; };
const text = p => { let h = hay.get(p); if (h === undefined) hay.set(p, h = norm(p.b + ' ' + p.n + ' ' + p.s)); return h; };
const card = (p, cls = '') => {
  const label = p.b + ' — ' + p.n;
  return `<article class="card ${cls}">
    <a class="pl" href="produto.html?id=${encodeURIComponent(p.i)}">
      <div class="ph">${p.e ? '<span class="tag enc">Sob encomenda</span>' : p.s ? `<span class="tag">${esc(p.s)}</span>` : ''}<img src="${esc(p.m)}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy" decoding="async"></div>
      <span class="b">${esc(p.b)}</span>
      <h4>${esc(p.n)}</h4>
    </a>
    <div class="meta">
      <a class="cta" data-p="${esc(label)}" href="${waLink(`Olá, Nomand Store! Tenho interesse em: ${label}. Poderia me passar disponibilidade e orçamento?`)}">Consultar<span class="lg"> disponibilidade</span> ${arrow}</a>
    </div>
  </article>`;
};

function renderStatic() {
  fillContacts(S().settings || {});
  const nav = CATS.map(c => `<li><a href="#vitrine" data-go="${c.id}">${c.t}</a></li>`).join('');
  $('#menu').innerHTML = nav;
  $('#footCats').innerHTML = '<li class="eyebrow" style="margin-bottom:6px">Vitrine</li>' + nav;
  $('#tabs').innerHTML = CATS.map(c => `<button class="tab" role="tab" data-tab="${c.id}">${c.t}</button>`).join('');
  $('#reqCat').innerHTML = CATS.map(c => `<option>${c.t}</option>`).join('') + '<option>Outro</option>';
  const cov = S().covers || {};
  $('#unis').innerHTML = CATS.map((c, i) => `<a class="uni" href="#vitrine" data-go="${c.id}">
      <img src="${esc(cov[c.id] || 'img/cat/' + c.id + '.webp')}" alt="" loading="lazy" decoding="async">
      <h3>${c.t}</h3><small>${byCat(c.id).length.toLocaleString('pt-BR')} peças · mais sob consulta</small></a>`).join('');
  $('#maisonBg').style.backgroundImage = `url("${cov.bolsas || 'img/cat/bolsas.webp'}")`;
  const bags = byCat('bolsas');
  const feat = bags.filter(p => /valentino|fendi|bottega|dolce|marc jacobs|versace|prada|gucci|saint laurent|jw pei/i.test(p.b));
  $('#rail').innerHTML = (feat.length >= 6 ? feat : bags).slice(0, 12).map(p => card(p, 'in')).join('');
}

let cur = 'homem', sub = '', q = '', shown = PAGE;

function list() {
  let items = byCat(cur);
  if (sub) items = items.filter(p => p.s === sub);
  if (q) { const t = norm(q).split(/\s+/); items = items.filter(p => { const h = text(p); return t.every(w => h.includes(w)); }); }
  return items;
}
function pager(items) {
  $('#count').textContent = items.length ? `${Math.min(shown, items.length).toLocaleString('pt-BR')} de ${items.length.toLocaleString('pt-BR')} peças` : '';
  $('#moreItems').parentElement.hidden = shown >= items.length;
}
/* ao trocar de categoria no meio da lista, volta ao começo dela */
const toTop = () => { const v = $('#vitrine'); if (v.getBoundingClientRect().top < 70) v.scrollIntoView(); };
function render(keep) {
  const c = CATS.find(x => x.id === cur);
  if (!keep) shown = PAGE;
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === cur));
  $$('.menu a').forEach(a => a.classList.toggle('on', a.dataset.go === cur));
  $('#vTitle').textContent = c.t;
  $('#vDesc').textContent = c.d;
  const all = byCat(cur);
  const counts = {};
  all.forEach(p => { if (p.s) counts[p.s] = (counts[p.s] || 0) + 1; });
  const subs = Object.keys(counts); // ordem de aparição no catálogo (curadoria primeiro)
  $('#subs').innerHTML = subs.length > 1 ? [`<button class="chip ${!sub ? 'on' : ''}" data-sub="">Todos</button>`, ...subs.map(s => `<button class="chip ${sub === s ? 'on' : ''}" data-sub="${esc(s)}">${esc(s)} <span style="opacity:.55">${counts[s]}</span></button>`)].join('') : '';
  const items = list();
  $('#grid').innerHTML = items.length ? items.slice(0, shown).map(p => card(p)).join('') : `<p class="empty">Nada encontrado aqui — mas provavelmente temos. <a href="#" data-wa="Olá, Nomand Store! Procuro: ${esc(q)}" data-src="busca-vazia" style="color:var(--gold-2);text-decoration:underline">Peça pelo WhatsApp</a>.</p>`;
  pager(items);
  $('#moreBtn').dataset.wa = `Olá, Nomand Store! Procuro um produto de ${c.t} que não encontrei no site: `;
}
/* ao abrir um produto, guarda o ponto da vitrine para o botão Voltar */
const BACK = 'nomand_back';
document.addEventListener('click', e => {
  const a = e.target.closest('.card .pl'); if (!a) return;
  const id = new URL(a.href).searchParams.get('id'), p = S().products.find(x => x.i === id);
  try { sessionStorage.setItem(BACK, JSON.stringify({cur, sub, q, shown, y: scrollY})); if (p && !p._new) sessionStorage.setItem('nomand_p', JSON.stringify({p, s: S().settings})); } catch (err) {}
});
/* não deixa #seção no endereço: senão, ao reabrir, o site começaria no meio */
addEventListener('hashchange', () => { if (location.hash && location.hash !== '#admin') history.replaceState(null, '', location.pathname); });

window.NOMAND.render = () => { idx = null; renderStatic(); render(true); };

$('#tabs').addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) { cur = t.dataset.tab; sub = ''; q = ''; $('#q').value = ''; render(); toTop(); } });
$('#subs').addEventListener('click', e => { const t = e.target.closest('[data-sub]'); if (t) { const x = $('#subs').scrollLeft; sub = t.dataset.sub; render(); $('#subs').scrollLeft = x; toTop(); } });
let qt; $('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { q = e.target.value.trim(); render(); }, 60); });
$('#moreItems').addEventListener('click', () => { // só acrescenta os novos, sem refazer a lista
  const items = list(), from = shown; shown += PAGE * 2;
  $('#grid').insertAdjacentHTML('beforeend', items.slice(from, shown).map(p => card(p)).join('')); pager(items);
});
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (!g) return;
  cur = g.dataset.go; sub = ''; q = ''; $('#q').value = ''; render();
  $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
});

$('#ask').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#askIn').value.trim();
  if (!v) { $('#askIn').focus(); return; }
  track('req', {q: v});
  openWa(`Olá, Nomand Store! Estou procurando: ${v}. Vocês conseguem um orçamento?`, 'hero-busca');
});
$('#quick').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { $('#askIn').value = c.textContent; $('#askIn').focus(); } });
$('#reqForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const v = `${f.get('produto')}${f.get('det') ? ' (' + f.get('det') + ')' : ''}`;
  track('req', {q: v});
  openWa(`Olá, Nomand Store!${f.get('nome') ? ' Sou ' + f.get('nome') + '.' : ''} Pedido especial — ${f.get('cat')}: ${v}. Aguardo orçamento.`, 'pedido-especial');
});
$('#burger').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); });

/* --- cantinho secreto: 5 toques rápidos no © do rodapé (ou endereço terminado em #admin) --- */
let taps = [];
function openAdmin() {
  if (window.NOMAND_ADMIN) return window.NOMAND_ADMIN.open();
  const s = document.createElement('script'); s.src = 'admin.js?v=' + Date.now(); document.body.appendChild(s);
}
$('#secret').addEventListener('click', () => {
  const now = Date.now(); taps = taps.filter(t => now - t < 2500); taps.push(now);
  if (taps.length >= 5) { taps = []; openAdmin(); }
});

$('#yr').textContent = new Date().getFullYear();
(window.NM_CAT || fetch('catalog.json').then(r => r.json())).then(data => {
  window.NOMAND.catalog = data;
  const E = window.NM_ENTRY || {}, qs = new URLSearchParams(E.search || '');
  let back = null;
  try { back = E.back ? JSON.parse(sessionStorage.getItem(BACK)) : null; sessionStorage.removeItem(BACK); } catch (e) {}
  if (back) { ({cur, sub, q, shown} = back); $('#q').value = q; }
  else if (CATS.some(c => c.id === qs.get('c'))) { cur = qs.get('c'); sub = qs.get('s') || ''; q = qs.get('q') || ''; $('#q').value = q; }
  renderStatic(); render(!!back);
  const target = !back && E.inside && /^#[a-z]+$/.test(E.hash || '') ? $(E.hash) : null;
  if (back) scrollTo({top: back.y, behavior: 'instant'});
  else if (target) target.scrollIntoView({behavior: 'instant'});
  if (location.hash === '#admin') openAdmin();
}).catch(() => { $('#grid').innerHTML = '<p class="empty">Não foi possível carregar a vitrine. Atualize a página.</p>'; });
track('view');
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
