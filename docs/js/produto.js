// Nexo — página única de produto. Lê ?id=... e monta a página a partir de js/produtos.js.

const root = document.querySelector("#product-root");
const productId = new URLSearchParams(window.location.search).get("id");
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
          <p><a class="text-link" href="index.html#descobrir">Voltar ao catálogo ↗</a></p>
        </div>
      </div>
    </div>`;
}

function renderProduct(p) {
  const a = p.affiliate || {};
  const hasLink = Boolean(a.url);
  const priceText = a.price ? `${a.price}${a.updatedAt ? ` (atualizado em ${a.updatedAt})` : ""}` : "Consulte na loja";
  const buyButton = hasLink
    ? `<a class="button button-primary" href="${a.url}" target="_blank" rel="sponsored nofollow noopener">Ver oferta${a.store ? ` — ${a.store}` : ""} <span>↗</span></a>`
    : `<span class="button button-primary" aria-disabled="true">Link de afiliado em breve</span>`;
  const others = PRODUTOS.filter((item) => item.id !== p.id && item.category === p.category);
  const compareOthers = others.length
    ? others.map((item) => `<a class="compare-item" href="produto.html?id=${item.id}"><strong>${item.name}</strong><span>${item.subcategory || item.category}</span></a>`).join("")
    : `<div class="compare-item"><strong>Outras opções</strong><span>Produtos comparáveis serão adicionados futuramente</span></div>`;

  document.title = `${p.name} — Nexo`;
  document.querySelector("#meta-description").setAttribute("content", p.description);

  root.innerHTML = `
    <nav class="breadcrumbs" aria-label="Caminho de navegação">
      <a href="index.html">Início</a><span> / </span><a href="index.html#descobrir">Descobrir</a><span> / </span><span>${p.name}</span>
    </nav>
    <div class="product-page">
      <section class="product-overview">
        <div class="product-gallery${p.image ? " has-image" : ""}"${p.image ? "" : ` role="img" aria-label="Ilustração conceitual de ${p.name}"`}>
          ${p.image ? `<img src="${p.image}" alt="${p.imageAlt || p.name}">` : `<span class="gallery-symbol" aria-hidden="true">${p.symbol}</span>`}
          <span class="gallery-label">${p.image ? "FOTO ILUSTRATIVA DO ANÚNCIO" : p.demo === false ? "IMAGEM ILUSTRATIVA · FOTO EM BREVE" : "IMAGEM CONCEITUAL · PRODUTO FICTÍCIO"}</span>
        </div>
        <div class="product-summary">
          <span class="product-category">${p.category.toUpperCase()}${p.subcategory ? ` · ${p.subcategory.toUpperCase()}` : ""}</span>
          <h1>${p.name}</h1>
          <p class="product-lead">${p.lead || p.description}</p>
          ${p.demo === false ? "" : '<span class="demo-status">Produto e conteúdo demonstrativos</span>'}
          <div class="product-actions">
            ${buyButton}
            <a class="button button-secondary" href="index.html#descobrir">Voltar ao catálogo <span>↗</span></a>
          </div>
          <p class="affiliate-note">ⓘ O Nexo pode receber uma comissão por compras feitas pelos links desta página, sem custo adicional para você.</p>
          <div class="product-meta">
            <div><strong>Categoria</strong>${p.category}</div>
            <div><strong>Preço</strong>${priceText}</div>
            <div><strong>Disponibilidade</strong>${hasLink ? "Consulte na loja" : "Não integrada"}</div>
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

      <section class="detail-section" id="especificacoes">
        <div class="detail-heading">
          <div class="eyebrow">FICHA TÉCNICA</div>
          <h2>Especificações</h2>
        </div>
        <div class="spec-table" role="table" aria-label="Especificações de ${p.name}">
          ${p.specs.map((s) => `<div class="spec-row" role="row"><span role="cell">${s.label}</span><span role="cell">${s.value}</span></div>`).join("")}
        </div>
      </section>

      <section class="detail-section" id="avaliacoes">
        <div class="detail-heading">
          <div class="eyebrow">EXPERIÊNCIAS E OPINIÕES</div>
          <h2>Avaliações da comunidade</h2>
        </div>
        <div class="review-placeholder">
          <span class="review-icon">✳</span>
          <div><h3>As avaliações ainda não estão disponíveis</h3><p>Não exibimos notas ou depoimentos fictícios. Quando houver avaliações reais, elas aparecerão aqui.</p></div>
        </div>
      </section>

      <section class="detail-section" id="comparacao">
        <div class="detail-heading">
          <div class="eyebrow">ANÁLISE COMPARATIVA</div>
          <h2>Compare com outras opções</h2>
        </div>
        <div class="compare-preview">
          <div class="compare-item"><strong>${p.name}</strong><span>Produto desta página</span></div>
          ${compareOthers}
        </div>
      </section>

      <p class="product-disclaimer">${p.demo === false ? "Nota: preço e disponibilidade podem mudar a qualquer momento. Confirme os valores na loja antes de comprar." : `Nota: ${p.name} é um produto fictício criado para demonstrar a estrutura da página. Especificações, preços, avaliações, disponibilidade e links de compra não foram integrados.`}</p>
    </div>`;
}

if (product) renderProduct(product); else renderNotFound();
