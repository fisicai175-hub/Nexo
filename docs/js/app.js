// Nexo — catálogo: pesquisa, filtros por categoria, ordenação e menu.
// Dados em js/produtos.js, js/ofertas.js, js/historico.js; funções em js/dados.js.

const products = PRODUTOS;
const categories = [...new Set(products.map((product) => product.category))];
const state = { category: "Todos", query: "", sort: "relevancia" };

const productGrid = document.querySelector("#product-grid");
const filterRow = document.querySelector("#filter-row");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#product-search");
const sortSelect = document.querySelector("#sort-select");
const categoryButtons = document.querySelectorAll("[data-category]");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");

filterRow.innerHTML = ["Todos", ...categories]
  .map((name) => `<button class="filter-chip" data-filter="${name}">${name}</button>`)
  .join("");
const filterButtons = document.querySelectorAll("[data-filter]");

function renderProducts(items) {
  if (items.length === 0) {
    productGrid.innerHTML = '<div class="empty-state">Nenhum produto encontrado. Tente outra pesquisa ou categoria.</div>';
    return;
  }
  productGrid.innerHTML = items.map((product) => {
    const preco = vitrinePreco(product.id).texto;
    return `
    <article class="product-card">
      <div class="product-art${product.image ? " has-image" : ""}">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        ${product.image
          ? `<img src="${product.image}" alt="${product.imageAlt || product.name}" loading="lazy">`
          : `<span class="product-symbol" aria-hidden="true">${product.symbol}</span>`}
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}${product.subcategory ? ` · ${product.subcategory}` : ""}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom">
          <span>${preco || "Preço em breve"}</span>
          <a href="produto.html?id=${product.id}" aria-label="Ver detalhes de ${product.name}">Ver produto ↗</a>
        </div>
      </div>
    </article>`;
  }).join("");
}

function setActiveFilter(category) {
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === category;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function update() {
  const query = state.query.trim().toLocaleLowerCase("pt-BR");
  const items = products.filter((product) => {
    const matchesCategory = state.category === "Todos" || product.category === state.category;
    const searchable = `${product.name} ${product.category} ${product.subcategory || ""} ${product.description}`.toLocaleLowerCase("pt-BR");
    return matchesCategory && searchable.includes(query);
  });
  if (state.sort === "menor") items.sort((a, b) => vitrinePreco(a.id).ordem - vitrinePreco(b.id).ordem);
  if (state.sort === "maior") items.sort((a, b) => {
    const pa = vitrinePreco(a.id).ordem, pb = vitrinePreco(b.id).ordem;
    return (pb === Infinity ? -1 : pb) - (pa === Infinity ? -1 : pa);
  });
  if (state.sort === "nome") items.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  setActiveFilter(state.category);
  renderProducts(items);
}

function goToCatalog() {
  document.querySelector("#descobrir").scrollIntoView({ behavior: "smooth" });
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
