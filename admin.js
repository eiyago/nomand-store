/* Nomand Store — cantinho secreto (admin).
   Abre com 5 toques rápidos no "©" do rodapé, ou com #admin no fim do endereço.
   As alterações são gravadas no repositório do GitHub com uma chave de acesso (token)
   que fica salva SOMENTE neste aparelho. Sem a chave, nada pode ser publicado. */
(() => {
const REPO = { owner: 'eiyago', repo: 'nomand-store', branch: 'main' };
const TK = 'nomand_gh_token';
const N = window.NOMAND, CATS = N.CATS;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const token = () => { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } };

let data = JSON.parse(JSON.stringify(N.catalog));   // cópia de trabalho
const pending = new Map();                           // caminho -> base64 (fotos novas)
let dirty = false, aq = '', acat = '', apage = 60;

const el = document.createElement('div');
el.id = 'adm';
el.innerHTML = `
<div class="adm-top"><div class="wrap">
  <h2>Cantinho secreto</h2>
  <div class="adm-tabs">
    <button class="tab on" data-p="add">Adicionar</button>
    <button class="tab" data-p="list">Produtos</button>
    <button class="tab" data-p="cov">Capas</button>
    <button class="tab" data-p="met">Métricas</button>
    <button class="tab" data-p="cfg">Configurar</button>
  </div>
  <button class="btn btn-ghost" id="aClose" style="min-height:40px;padding:0 16px">Fechar</button>
</div></div>
<div class="adm-body"><div class="wrap">
  <div class="box" id="needKey" hidden>
    <h3>Conectar a chave de acesso</h3>
    <p class="hint">Para publicar alterações, cole a chave do GitHub deste site. Ela fica salva só neste aparelho. Veja como criar em “Configurar”.</p>
    <form class="form" id="keyForm" style="max-width:560px"><label>Chave de acesso (token)<input id="keyIn" type="password" autocomplete="off" placeholder="github_pat_…"></label><button class="btn btn-gold">Conectar</button></form>
  </div>

  <div class="pane on" data-pane="add">
    <div class="box">
      <h3>Novo produto</h3>
      <p class="hint">Tire ou escolha a foto, selecione a categoria e salve. Depois toque em “Publicar” para ir ao ar.</p>
      <form class="form" id="addForm">
        <div class="fgrid">
          <label class="drop" id="drop"><span>Toque para tirar ou escolher a foto<br><small style="color:var(--dim)">JPG, PNG ou HEIC — reduzimos automaticamente</small></span><input type="file" accept="image/*" id="photo"></label>
          <div style="display:grid;gap:16px;align-content:start">
            <label>Categoria<select name="c" id="fCat" required>${CATS.map(c => `<option value="${c.id}">${c.t}</option>`).join('')}</select></label>
            <label>Subcategoria<input name="s" id="fSub" list="subList" placeholder="Ex.: iPhone, Tênis, Árabes"><datalist id="subList"></datalist></label>
            <label>Marca<input name="b" required id="fBrand" list="brandList" placeholder="Ex.: Apple, Lattafa, Fendi"><datalist id="brandList"></datalist></label>
            <label>Nome do produto<input name="n" required placeholder="Ex.: iPhone 18 Pro 256GB · Silver"></label>
          </div>
        </div>
        <label>Descrição (opcional)<textarea name="d" placeholder="Detalhes que aparecem na página do produto: material, cores, capacidade, notas olfativas…"></textarea></label>
        <label class="chk"><input type="checkbox" name="e"> Importação sob encomenda (prazo de entrega maior)</label>
        <button class="btn btn-gold" type="submit">Adicionar à vitrine</button>
      </form>
    </div>
  </div>

  <div class="pane" data-pane="list">
    <div class="box">
      <h3>Produtos <span id="aCount" style="color:var(--muted);font-size:18px"></span></h3>
      <p class="hint">Troque a categoria pelo seletor, marque “Encomenda” nos itens importados sob encomenda ou remova com ×.</p>
      <div class="tools" style="margin-bottom:16px">
        <label class="search"><input id="aQ" type="search" placeholder="Buscar marca ou nome"></label>
        <select id="aCat" class="chip" style="padding:12px 14px;background:var(--bg)"><option value="">Todas as categorias</option>${CATS.map(c => `<option value="${c.id}">${c.t}</option>`).join('')}</select>
      </div>
      <div class="alist" id="aList"></div>
      <div class="pager"><button class="btn btn-ghost" id="aMore">Mostrar mais</button></div>
    </div>
  </div>

  <div class="pane" data-pane="cov">
    <div class="box">
      <h3>Fotos das categorias</h3>
      <p class="hint">Toque numa capa para trocar a foto (fotos verticais ficam melhores).</p>
      <div class="covers" id="covers"></div>
    </div>
  </div>

  <div class="pane" data-pane="met">
    <div class="box">
      <h3>Desempenho da vitrine</h3>
      <p class="hint">Números registrados neste aparelho. Para dados de todos os visitantes, instale Google Analytics 4 ou Meta Pixel.</p>
      <div class="kpis" id="kpis"></div>
      <table class="tbl"><thead><tr><th>Produto mais consultado</th><th class="r">Cliques</th></tr></thead><tbody id="tProd"></tbody></table>
    </div>
  </div>

  <div class="pane" data-pane="cfg">
    <div class="box">
      <h3>WhatsApp da loja</h3>
      <p class="hint">Número com código do país e DDD, só dígitos. Ex.: 5511999998888</p>
      <form class="form" id="waForm" style="max-width:420px"><label>Número principal (todos os botões)<input id="waIn" inputmode="numeric" placeholder="5511999998888"></label><label>Segundo número (opcional)<input id="waIn2" inputmode="numeric" placeholder="5511999998888"></label><button class="btn btn-ghost">Salvar número</button></form>
    </div>
    <div class="box">
      <h3>Chave de acesso</h3>
      <p class="hint" id="keyState"></p>
      <ol class="steps-adm">
        <li>Abra <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a> (conta ${REPO.owner}).</li>
        <li>Nome: “Nomand admin”. Validade: a que preferir.</li>
        <li>Repository access → <b>Only select repositories</b> → <code>${REPO.repo}</code>.</li>
        <li>Permissions → Repository → <b>Contents: Read and write</b>.</li>
        <li>Gere a chave, copie e cole aqui no cantinho secreto.</li>
      </ol>
      <button class="btn btn-ghost" id="keyForget">Esquecer chave neste aparelho</button>
    </div>
  </div>
</div></div>
<div class="dirty" id="dirty"><span id="dirtyTxt">Alterações não publicadas</span><button class="btn btn-gold" id="publish" style="min-height:42px">Publicar</button></div>
<div class="toast" id="toast"></div>`;
document.body.appendChild(el);

const toast = (m, err) => { const t = $('#toast'); t.textContent = m; t.className = 'toast on' + (err ? ' err' : ''); clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', 3800); };
const mark = () => { dirty = true; $('#dirty').classList.add('on'); $('#dirtyTxt').textContent = `Alterações não publicadas${pending.size ? ` · ${pending.size} foto(s)` : ''}`; };
function keyUI() {
  const has = !!token();
  $('#needKey').hidden = has;
  $('#keyState').textContent = has ? 'Chave conectada neste aparelho.' : 'Nenhuma chave conectada neste aparelho.';
}

/* abas */
el.addEventListener('click', e => {
  const t = e.target.closest('.adm-tabs .tab'); if (!t) return;
  $$('.adm-tabs .tab', el).forEach(x => x.classList.toggle('on', x === t));
  $$('.pane', el).forEach(p => p.classList.toggle('on', p.dataset.pane === t.dataset.p));
  if (t.dataset.p === 'list') renderList();
  if (t.dataset.p === 'cov') renderCovers();
  if (t.dataset.p === 'met') renderMetrics();
});
$('#aClose').addEventListener('click', () => {
  if (dirty && !confirm('Há alterações não publicadas. Fechar mesmo assim? (elas continuam aqui até recarregar a página)')) return;
  el.classList.remove('open'); document.body.style.overflow = '';
  if (location.hash === '#admin') history.replaceState(null, '', location.pathname);
});

/* imagem → JPEG reduzido (base64) */
function shrink(file, max = 1100) {
  return new Promise((ok, bad) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      ok(c.toDataURL('image/jpeg', .85));
    };
    img.onerror = () => bad(new Error('Não consegui ler essa imagem.'));
    img.src = URL.createObjectURL(file);
  });
}

/* adicionar */
let photo = null;
function fillLists() {
  const c = $('#fCat').value;
  const subs = [...new Set(data.products.filter(p => p.c === c && p.s).map(p => p.s))].sort();
  $('#subList').innerHTML = subs.map(s => `<option value="${esc(s)}">`).join('');
  const brands = [...new Set(data.products.filter(p => p.c === c).map(p => p.b))].sort();
  $('#brandList').innerHTML = brands.map(s => `<option value="${esc(s)}">`).join('');
}
$('#fCat').addEventListener('change', fillLists);
$('#photo').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { photo = await shrink(f); const d = $('#drop'); d.querySelector('img')?.remove(); const i = new Image(); i.src = photo; d.prepend(i); }
  catch (err) { toast(err.message, true); }
});
$('#addForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!photo) { toast('Escolha a foto do produto.', true); return; }
  const f = new FormData(e.target);
  const id = 'u' + Date.now().toString(36);
  const path = `img/u/${id}.jpg`;
  pending.set(path, photo.split(',')[1]);
  data.products.unshift({ i: id, c: f.get('c'), s: (f.get('s') || '').trim(), b: f.get('b').trim(), n: f.get('n').trim(), m: path, ...(f.get('d')?.trim() ? { d: f.get('d').trim() } : {}), ...(f.get('e') ? { e: 1 } : {}), _new: true, _preview: photo });
  e.target.reset(); $('#drop').querySelector('img')?.remove(); photo = null; fillLists();
  mark(); toast('Produto adicionado. Toque em “Publicar” para ir ao ar.');
  preview();
});

/* lista */
function renderList() {
  let items = data.products;
  if (acat) items = items.filter(p => p.c === acat);
  if (aq) { const t = norm(aq).split(/\s+/); items = items.filter(p => { const h = norm(p.b + ' ' + p.n + ' ' + p.s); return t.every(w => h.includes(w)); }); }
  $('#aCount').textContent = `(${items.length.toLocaleString('pt-BR')})`;
  $('#aList').innerHTML = items.slice(0, apage).map(p => `<div class="arow ${p._new ? 'new' : ''}" data-id="${esc(p.i)}">
    <img src="${esc(p._preview || p.m)}" alt="" loading="lazy">
    <div><b>${esc(p.b)}</b><span>${esc(p.n)}</span>${p.s ? `<span style="color:var(--dim)"> · ${esc(p.s)}</span>` : ''}</div>
    <div class="acol"><select aria-label="Categoria">${CATS.map(c => `<option value="${c.id}" ${c.id === p.c ? 'selected' : ''}>${c.t}</option>`).join('')}</select><label class="chk sm"><input type="checkbox" class="enc" ${p.e ? 'checked' : ''}> Encomenda</label></div>
    <button class="del" aria-label="Remover">×</button></div>`).join('');
  $('#aMore').parentElement.hidden = apage >= items.length;
}
let at; $('#aQ').addEventListener('input', e => { clearTimeout(at); at = setTimeout(() => { aq = e.target.value.trim(); apage = 60; renderList(); }, 200); });
$('#aCat').addEventListener('change', e => { acat = e.target.value; apage = 60; renderList(); });
$('#aMore').addEventListener('click', () => { apage += 120; renderList(); });
$('#aList').addEventListener('change', e => {
  const row = e.target.closest('.arow'); const p = data.products.find(x => x.i === row.dataset.id);
  if (!p) return;
  if (e.target.classList.contains('enc')) { if (e.target.checked) p.e = 1; else delete p.e; mark(); preview(); toast(e.target.checked ? 'Marcado como sob encomenda.' : 'Marcado como pronta entrega.'); return; }
  p.c = e.target.value; mark(); preview(); toast('Categoria alterada.');
});
$('#aList').addEventListener('click', e => {
  if (!e.target.closest('.del')) return;
  const row = e.target.closest('.arow'); const idx = data.products.findIndex(x => x.i === row.dataset.id);
  if (idx < 0 || !confirm(`Remover “${data.products[idx].b} — ${data.products[idx].n}” da vitrine?`)) return;
  const [p] = data.products.splice(idx, 1);
  if (pending.has(p.m)) pending.delete(p.m);
  row.remove(); mark(); preview();
});

/* capas */
function renderCovers() {
  const cov = data.covers || {};
  $('#covers').innerHTML = CATS.map(c => `<div class="cov"><img src="${esc(cov['_' + c.id] || cov[c.id] || 'img/cat/' + c.id + '.jpg')}" alt="">
    <label>${c.t}<small>Trocar</small><input type="file" accept="image/*" data-c="${c.id}"></label></div>`).join('');
}
$('#covers').addEventListener('change', async e => {
  const c = e.target.dataset.c, f = e.target.files[0]; if (!f) return;
  try {
    const d = await shrink(f, 1400);
    const path = `img/cat/${c}-${Date.now().toString(36)}.jpg`;
    pending.set(path, d.split(',')[1]);
    data.covers = data.covers || {}; data.covers[c] = path; data.covers['_' + c] = d;
    renderCovers(); mark(); preview(); toast('Capa trocada. Publique para ir ao ar.');
  } catch (err) { toast(err.message, true); }
});

/* métricas */
function renderMetrics() {
  const m = N.metrics();
  const conv = m.views ? (m.wa / m.views * 100).toFixed(1) + '%' : '—';
  $('#kpis').innerHTML = [[m.views, 'Visitas'], [m.wa, 'Cliques no WhatsApp'], [conv, 'Taxa de contato'], [m.req.length, 'Pedidos especiais']].map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
  const top = Object.entries(m.prod).sort((a, b) => b[1] - a[1]).slice(0, 15);
  $('#tProd').innerHTML = top.length ? top.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="r">${v}</td></tr>`).join('') : '<tr><td colspan="2" style="color:var(--dim)">Nenhum clique registrado ainda.</td></tr>';
}

/* configurações */
$('#waIn').value = (data.settings || {}).whatsapp || '';
$('#waIn2').value = (data.settings || {}).whatsapp2 || '';
$('#waForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#waIn').value.replace(/\D/g, '');
  if (v.length < 10) { toast('Número incompleto. Use DDI + DDD + número.', true); return; }
  data.settings = data.settings || {}; data.settings.whatsapp = v; data.settings.whatsapp2 = $('#waIn2').value.replace(/\D/g, ''); mark(); preview(); toast('Número salvo. Publique para ir ao ar.');
});
$('#keyForm').addEventListener('submit', async e => {
  e.preventDefault();
  const k = $('#keyIn').value.trim(); if (!k) return;
  try {
    const r = await gh('', {}, k);
    if (!r.permissions || !r.permissions.push) throw new Error('Essa chave não tem permissão de escrita no repositório.');
    localStorage.setItem(TK, k); $('#keyIn').value = ''; keyUI(); toast('Chave conectada.');
  } catch (err) { toast('Chave recusada: ' + err.message, true); }
});
$('#keyForget').addEventListener('click', () => { try { localStorage.removeItem(TK); } catch (e) {} keyUI(); toast('Chave removida deste aparelho.'); });

/* prévia na própria página */
function clean() {
  const out = JSON.parse(JSON.stringify(data));
  out.products.forEach(p => { delete p._new; delete p._preview; });
  Object.keys(out.covers || {}).forEach(k => { if (k[0] === '_') delete out.covers[k]; });
  out.updated = new Date().toISOString();
  return out;
}
function preview() {
  const live = JSON.parse(JSON.stringify(data));
  live.products.forEach(p => { if (p._preview) p.m = p._preview; });
  Object.keys(live.covers || {}).forEach(k => { if (k[0] === '_') live.covers[k.slice(1)] = live.covers[k]; });
  N.catalog = live; N.render();
}

/* GitHub */
async function gh(path, opt = {}, k = token()) {
  const r = await fetch(`https://api.github.com/repos/${REPO.owner}/${REPO.repo}${path}`, {
    ...opt, headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + k, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? {'Content-Type': 'application/json'} : {}) },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || ('erro ' + r.status));
  return j;
}
const b64utf8 = s => btoa(unescape(encodeURIComponent(s)));
$('#publish').addEventListener('click', async () => {
  if (!token()) { keyUI(); $('#needKey').scrollIntoView({behavior: 'smooth'}); toast('Conecte a chave de acesso primeiro.', true); return; }
  const btn = $('#publish'); btn.disabled = true; btn.textContent = 'Publicando…';
  try {
    const ref = await gh(`/git/ref/heads/${REPO.branch}`);
    const head = await gh(`/git/commits/${ref.object.sha}`);
    const tree = [];
    for (const [path, b64] of pending) {
      const blob = await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: b64, encoding: 'base64' }) });
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const json = JSON.stringify(clean());
    const cb = await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: b64utf8(json), encoding: 'base64' }) });
    tree.push({ path: 'catalog.json', mode: '100644', type: 'blob', sha: cb.sha });
    const t = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: head.tree.sha, tree }) });
    const c = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message: 'Vitrine atualizada pelo cantinho secreto', tree: t.sha, parents: [ref.object.sha] }) });
    await gh(`/git/refs/heads/${REPO.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) });
    pending.clear(); dirty = false; $('#dirty').classList.remove('on');
    data.products.forEach(p => { delete p._new; });
    toast('Publicado! O site atualiza para todos em 1 a 2 minutos.');
  } catch (err) {
    toast('Não publicou: ' + err.message, true);
  } finally { btn.disabled = false; btn.textContent = 'Publicar'; }
});
window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

window.NOMAND_ADMIN = { open() { el.classList.add('open'); document.body.style.overflow = 'hidden'; keyUI(); fillLists(); } };
window.NOMAND_ADMIN.open();
})();
