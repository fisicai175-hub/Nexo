// Nexo — catálogo com busca inteligente, filtros por categoria, ordenação e menu.
// Dados: js/produtos.js, js/ofertas.js, js/historico.js | funções: js/dados.js | busca: js/busca.js

const products = PRODUTOS;
const categories = [...new Set(products.map((product) => product.category))];
const state = { category: "Todos", query: "", sort: "relevancia" };

const productGrid = document.querySelector("#product-grid");
const filterRow = document.querySelector("#filter-row");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#product-search");
const searchStatus = document.querySelector("#search-status");
const insightBox = document.querySelector("#search-insight");
const sortSelect = document.querySelector("#sort-select");
const categoryButtons = document.querySelectorAll("[data-category]");
const exampleButtons = document.querySelectorAll("[data-example]");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");

const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

filterRow.innerHTML = ["Todos", ...categories]
  .map((name) => `<button class="filter-chip" data-filter="${name}">${name}</button>`)
  .join("");
const filterButtons = document.querySelectorAll("[data-filter]");

function renderProducts(items, busca) {
  if (items.length === 0) {
    const v = busca && busca.vazio;
    productGrid.innerHTML = `<div class="empty-state">${v
      ? `<strong>${esc(v.titulo)}</strong><span>${esc(v.texto)}</span>`
      : "Nenhum produto encontrado. Tente outra pesquisa ou categoria."}</div>`;
    return;
  }
  productGrid.innerHTML = items.map(({ product, match }) => {
    const preco = vitrinePreco(product.id).texto;
    const motivos = match && match.reasons.length
      ? `<ul class="match-list" aria-label="Por que apareceu">${match.reasons.slice(0, 3).map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : "";
    const lacunas = match && match.gaps.length
      ? `<p class="match-gaps">Sem dados cadastrados sobre: ${esc(match.gaps.join(", "))}.</p>` : "";
    return `
    <article class="product-card">
      <div class="product-art${product.image ? " has-image" : ""}">
        ${product.tag ? `<span class="product-tag">${esc(product.tag)}</span>` : ""}
        ${match && match.destaque ? '<span class="match-badge">MELHOR CORRESPONDÊNCIA</span>' : ""}
        ${product.image
          ? `<img src="${product.image}" alt="${esc(product.imageAlt || product.name)}" loading="lazy">`
          : `<span class="product-symbol" aria-hidden="true">${product.symbol}</span>`}
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}${product.subcategory ? ` · ${product.subcategory}` : ""}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        ${motivos}${lacunas}
        <div class="product-bottom">
          <span>${preco || "Preço em breve"}</span>
          <a href="produtos/${product.id}.html" aria-label="Ver detalhes de ${product.name}">Ver produto ↗</a>
        </div>
      </div>
    </article>`;
  }).join("");
}

function renderInsight(busca, total) {
  if (!busca) { insightBox.innerHTML = ""; searchStatus.textContent = ""; return; }
  const i = busca.intent, partes = [];
  if (i.categorias.length) partes.push(`Categoria: <strong>${esc(i.categorias.join(", "))}</strong>`);
  if (i.prioridades.length) partes.push(`Priorizando: <strong>${esc(i.prioridades.join(", "))}</strong>`);
  if (i.orcamento) partes.push(`Orçamento: até <strong>${brl(i.orcamento)}</strong>`);
  const resumo = partes.length ? partes.join(" · ") : `Resultados para <strong>“${esc(state.query.trim())}”</strong>`;
  const avisos = [];
  if (i.complexo) avisos.push("Ordem baseada nos dados cadastrados; não é nota de qualidade.");
  if (i.acimaDoOrcamento) avisos.push(`${i.acimaDoOrcamento} produto(s) ficaram de fora por estarem acima do orçamento.`);
  if (i.naoEncontrados.length) avisos.push(`Sem dados sobre: ${esc(i.naoEncontrados.join(", "))}.`);
  insightBox.innerHTML = `<div class="search-insight"><div><p>${resumo}</p>${avisos.length ? `<small>${avisos.join(" ")}</small>` : ""}</div><button type="button" class="insight-clear" id="insight-clear">Limpar busca ✕</button></div>`;
  document.querySelector("#insight-clear").addEventListener("click", clearSearch);
  searchStatus.innerHTML = total
    ? `${total} produto${total > 1 ? "s" : ""} encontrado${total > 1 ? "s" : ""} · <a href="#descobrir">ver resultados ↓</a>`
    : "Nenhum produto encontrado para essa busca.";
}

function setActiveFilter(category) {
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === category;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function update() {
  const query = state.query.trim();
  const busca = query ? NexoBusca.buscar(query, products) : null;
  let items = busca ? busca.resultados.map((r) => ({ product: r.product, match: r })) : products.map((product) => ({ product }));
  if (state.category !== "Todos") items = items.filter((item) => item.product.category === state.category);
  const ordem = (item) => vitrinePreco(item.product.id).ordem;
  if (state.sort === "menor") items.sort((a, b) => ordem(a) - ordem(b));
  if (state.sort === "maior") items.sort((a, b) => (ordem(b) === Infinity ? -1 : ordem(b)) - (ordem(a) === Infinity ? -1 : ordem(a)));
  if (state.sort === "nome") items.sort((a, b) => a.product.name.localeCompare(b.product.name, "pt-BR"));
  setActiveFilter(state.category);
  renderInsight(busca, items.length);
  renderProducts(items, busca);
}

function goToCatalog() {
  document.querySelector("#descobrir").scrollIntoView({ behavior: "smooth" });
}

function clearSearch() {
  state.query = "";
  searchInput.value = "";
  update();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => { state.category = button.dataset.filter; update(); });
});

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.category = categories.includes(button.dataset.category) ? button.dataset.category : "Todos";
    state.query = "";
    searchInput.value = "";
    update();
    goToCatalog();
  });
});

exampleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.example;
    state.query = button.dataset.example;
    state.category = "Todos";
    update();
    goToCatalog();
  });
});

searchInput.addEventListener("input", () => { state.query = searchInput.value; update(); });
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.category = "Todos";
  state.query = searchInput.value;
  update();
  goToCatalog();
});
sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; update(); });

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
  });
});

update();
