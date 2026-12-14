// Nexo — página única de produto. Lê ?id=... e monta a página com produtos, ofertas e histórico.

const root = document.querySelector("#product-root");
const emPaginaEstatica = /\/produtos\/[^/]+\.html$/.test(window.location.pathname);
const BASE = emPaginaEstatica ? "../" : "";
const slugNaUrl = emPaginaEstatica ? window.location.pathname.split("/").pop().replace(/\.html$/, "") : null;
const productId = slugNaUrl || new URLSearchParams(window.location.search).get("id");
const product = PRODUTOS.find((item) => item.id === productId);

function listOrPlaceholder(items, placeholder) {
  if (!items || items.length === 0) return `<p>${placeholder}</p>`;
  return `<ul class="check-list">${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
}

function renderNotFound() {
  document.title = "Produto não encontrado — Nexo";
  root.innerHTML = `
    <div class="product-page">
      <div class="review-placeholder">
        <span class="review-icon">⌕</span>
        <div>
          <h3>Produto não encontrado</h3>
          <p>O endereço pode estar incorreto ou o produto ainda não foi cadastrado.</p>
          <p><a class="text-link" href="${BASE}index.html#descobrir">Voltar ao catálogo ↗</a></p>
        </div>
      </div>
    </div>`;
}

function botaoOferta(oferta, principal) {
  const loja = LOJAS[oferta.store] ? LOJAS[oferta.store].name : "loja";
  const classe = principal ? "button button-primary" : "button button-secondary";
  if (!oferta.url) return `<span class="${classe}" aria-disabled="true">Link em breve</span>`;
  const rel = oferta.affiliate ? "sponsored nofollow noopener" : "nofollow noopener";
  return `<a class="${classe}" href="${oferta.url}" target="_blank" rel="${rel}">Ver oferta — ${loja} <span>↗</span></a>`;
}

function renderOfertas(ofertas) {
  if (!ofertas.length) return `<div class="review-placeholder"><span class="review-icon">◇</span><div><h3>Nenhuma oferta cadastrada</h3><p>Este produto ainda não tem loja vinculada.</p></div></div>`;
  return `<div class="offer-list">${ofertas.map((oferta) => {
    const loja = LOJAS[oferta.store] ? LOJAS[oferta.store].name : "Loja";
    const reg = ultimoRegistro(historicoDoProduto(product.id).filter((r) => r.offerId === oferta.id));
    return `<div class="offer-card">
      <div><strong>${loja}</strong>
        <span>${reg ? `${precoTexto(reg)} · conferido em ${dataBR(reg.date)}` : "Preço ainda não registrado"}</span>
        ${oferta.note ? `<small>${oferta.note}</small>` : ""}
      </div>
      ${botaoOferta(oferta, false)}
    </div>`;
  }).join("")}</div>`;
}

function renderHistorico(dias) {
  const box = document.querySelector("#historico-box");
  const registros = historicoDoProduto(product.id, dias);
  const resumo = resumoPrecos(registros);
  document.querySelectorAll("[data-period]").forEach((b) => {
    const ativo = (b.dataset.period || null) === (dias ? String(dias) : "");
    b.classList.toggle("selected", ativo);
    b.setAttribute("aria-pressed", String(ativo));
  });
  if (!resumo) { box.innerHTML = "<p>Nenhum registro de preço neste período.</p>"; return; }

  let variacaoHtml = "—";
  if (resumo.variacao !== null) {
    const v = resumo.variacao;
    const texto = `${v > 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")}%`;
    variacaoHtml = `<span class="${v < 0 ? "down" : v > 0 ? "up" : ""}">${texto}</span>`;
  }
  const grafico = registros.length >= 2
    ? graficoSVG(registros)
    : `<p class="chart-note">Histórico em construção: ${registros.length} registro desde ${dataBR(registros[0].date)}. O gráfico aparece a partir de 2 registros. O Nexo não preenche datas passadas sem dados reais.</p>`;
  const linhas = [...registros].reverse().map((r) => {
    const loja = (OFERTAS.find((o) => o.id === r.offerId) || {}).store;
    return `<div class="spec-row"><span>${dataBR(r.date)}</span><span>${precoTexto(r)} · ${LOJAS[loja] ? LOJAS[loja].name : ""} · ${r.source}</span></div>`;
  }).join("");

  box.innerHTML = `
    <div class="price-stats">
      <div class="stat"><strong>Menor registrado</strong><span>${brl(resumo.menor)}</span></div>
      <div class="stat"><strong>Maior registrado</strong><span>${brl(resumo.maior)}</span></div>
      <div class="stat"><strong>Variação</strong><span>${variacaoHtml}</span></div>
      <div class="stat"><strong>Registros</strong><span>${resumo.quantidade}</span></div>
    </div>
    ${grafico}
    <div class="spec-table" role="table" aria-label="Registros de preço">${linhas}</div>`;
}

function renderProduct(p) {
  const ofertas = ofertasDoProduto(p.id);
  const principal = ofertas.find((o) => o.url) || ofertas[0];
  const ultimo = ultimoRegistro(historicoDoProduto(p.id));
  const temAfiliado = ofertas.some((o) => o.affiliate && o.url);
  const outros = PRODUTOS.filter((item) => item.id !== p.id && item.category === p.category);
  const comparar = outros.length
    ? outros.map((item) => `<a class="compare-item" href="${BASE}produtos/${item.id}.html"><strong>${item.name}</strong><span>${item.subcategory || item.category}</span></a>`).join("")
    : `<div class="compare-item"><strong>Outras opções</strong><span>Produtos comparáveis serão adicionados futuramente</span></div>`;

  document.title = `${p.name} — Nexo`;
  const metaDescricao = document.querySelector('meta[name="description"]');
  if (metaDescricao) metaDescricao.setAttribute("content", p.description);

  root.innerHTML = `
    <nav class="breadcrumbs" aria-label="Caminho de navegação">
      <a href="${BASE}index.html">Início</a><span> / </span><a href="${BASE}index.html#descobrir">Descobrir</a><span> / </span><span>${p.name}</span>
    </nav>
    <div class="product-page">
      <section class="product-overview">
        <div class="product-gallery${p.image ? " has-image" : ""}"${p.image ? "" : ` role="img" aria-label="Ilustração conceitual de ${p.name}"`}>
          ${p.image ? `<img src="${emPaginaEstatica ? "../" : ""}${p.image}" alt="${p.imageAlt || p.name}">` : `<span class="gallery-symbol" aria-hidden="true">${p.symbol}</span>`}
          <span class="gallery-label">${p.image ? "FOTO ILUSTRATIVA DO ANÚNCIO" : "IMAGEM ILUSTRATIVA · FOTO EM BREVE"}</span>
        </div>
        <div class="product-summary">
          <span class="product-category">${p.category.toUpperCase()}${p.subcategory ? ` · ${p.subcategory.toUpperCase()}` : ""}</span>
          <h1>${p.name}</h1>
          <p class="product-lead">${p.lead || p.description}</p>
          <div class="product-actions">
            ${principal ? botaoOferta(principal, true) : '<span class="button button-primary" aria-disabled="true">Oferta em breve</span>'}
            <a class="button button-secondary" href="${BASE}index.html#descobrir">Voltar ao catálogo <span>↗</span></a>
          </div>
          ${temAfiliado ? '<p class="affiliate-note">ⓘ O Nexo pode receber uma comissão por compras feitas pelos links de afiliado desta página, sem custo adicional para você.</p>' : ""}
          <div class="product-meta">
            <div><strong>Categoria</strong>${p.category}</div>
            <div><strong>Último preço registrado</strong>${ultimo ? `${precoTexto(ultimo)} (${dataBR(ultimo.date)})` : "Ainda não registrado"}</div>
            <div><strong>Lojas</strong>${ofertas.length ? ofertas.map((o) => (LOJAS[o.store] || {}).name).join(", ") : "Nenhuma"}</div>
          </div>
        </div>
      </section>

      <section class="detail-section" id="visao-geral">
        <div class="detail-heading">
          <div class="eyebrow">VISÃO GERAL</div>
          <h2>Vantagens e limitações</h2>
          <p>Os pontos que mais ajudam a decidir, com base em especificações e testes confiáveis.</p>
        </div>
        <div class="detail-grid detail-grid-two">
          <article class="detail-card"><span class="detail-icon">⌁</span><h3>Vantagens</h3>${listOrPlaceholder(p.pros, "Espaço reservado para benefícios sustentados por especificações e testes confiáveis.")}</article>
          <article class="detail-card"><span class="detail-icon">◇</span><h3>Limitações</h3>${listOrPlaceholder(p.cons, "Espaço para registrar concessões, restrições e pontos que merecem atenção.")}</article>
        </div>
      </section>

      <section class="detail-section" id="onde-comprar">
        <div class="detail-heading"><div class="eyebrow">OFERTAS</div><h2>Onde comprar</h2></div>
        ${renderOfertas(ofertas)}
      </section>

      <section class="detail-section" id="historico">
        <div class="detail-heading">
          <div class="eyebrow">MONITORAMENTO</div>
          <h2>Histórico de preços</h2>
          <p>Somente preços realmente conferidos. Os valores podem mudar a qualquer momento.</p>
        </div>
        <div class="period-row" role="group" aria-label="Período">
          <button class="filter-chip" data-period="30">30 dias</button>
          <button class="filter-chip" data-period="90">90 dias</button>
          <button class="filter-chip selected" data-period="">Tudo</button>
        </div>
        <div id="historico-box"></div>
      </section>

      <section class="detail-section" id="especificacoes">
        <div class="detail-heading"><div class="eyebrow">FICHA TÉCNICA</div><h2>Especificações</h2></div>
        <div class="spec-table" role="table" aria-label="Especificações de ${p.name}">
          ${p.specs.map((s) => `<div class="spec-row" role="row"><span role="cell">${s.label}</span><span role="cell">${s.value}</span></div>`).join("")}
        </div>
      </section>

      <section class="detail-section" id="avaliacoes">
        <div class="detail-heading"><div class="eyebrow">EXPERIÊNCIAS E OPINIÕES</div><h2>Avaliações da comunidade</h2></div>
        <div class="review-placeholder">
          <span class="review-icon">✳</span>
          <div><h3>As avaliações ainda não estão disponíveis</h3><p>Não exibimos notas ou depoimentos fictícios. Quando houver avaliações reais, elas aparecerão aqui.</p></div>
        </div>
      </section>

      <section class="detail-section" id="comparacao">
        <div class="detail-heading"><div class="eyebrow">ANÁLISE COMPARATIVA</div><h2>Compare com outras opções</h2></div>
        <div class="compare-preview">
          <div class="compare-item"><strong>${p.name}</strong><span>Produto desta página</span></div>
          ${comparar}
        </div>
      </section>

      <p class="product-disclaimer">Nota: preço e disponibilidade podem mudar a qualquer momento. Confirme os valores na loja antes de comprar.</p>
    </div>`;

  document.querySelectorAll("[data-period]").forEach((b) =>
    b.addEventListener("click", () => renderHistorico(b.dataset.period ? Number(b.dataset.period) : null)));
  renderHistorico(null);
}

if (product) renderProduct(product); else renderNotFound();
