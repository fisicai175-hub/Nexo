// Nexo Experimental — interações da primeira etapa.
// Os produtos vêm de js/produtos.js (carregado antes deste arquivo).
const products = PRODUTOS;

const productGrid = document.querySelector("#product-grid");
const filterRow = document.querySelector("#filter-row");
const categories = [...new Set(products.map((product) => product.category))];
if (filterRow) {
  filterRow.innerHTML = ["Todos", ...categories]
    .map((name) => `<button class="filter-chip" data-filter="${name}">${name}</button>`)
    .join("");
}
const filterButtons = document.querySelectorAll("[data-filter]");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#product-search");
const categoryButtons = document.querySelectorAll("[data-category]");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");

function renderProducts(items) {
  if (!productGrid) return;

  if (items.length === 0) {
    productGrid.innerHTML = '<div class="empty-state">Nenhum produto encontrado. Tente outra pesquisa ou categoria.</div>';
    return;
  }

  productGrid.innerHTML = items.map((product) => `
    <article class="product-card">
      <div class="product-art${product.image ? " has-image" : ""}">
        <span class="product-tag">${product.tag}</span>
        ${product.image
          ? `<img src="${product.image}" alt="${product.imageAlt || product.name}" loading="lazy">`
          : `<span class="product-symbol" aria-hidden="true">${product.symbol}</span>`}
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom">
          <span>${product.demo ? 'Conteúdo demonstrativo' : (product.affiliate.price || product.affiliate.store || 'Ver detalhes')}</span>
          <a href="produto.html?id=${product.id}" aria-label="Ver detalhes de ${product.name}">Ver produto ↗</a>
        </div>
      </div>
    </article>
  `).join("");
}

function setActiveFilter(category) {
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === category;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function filterProducts(category = "Todos", query = "") {
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const filtered = products.filter((product) => {
    const matchesCategory = category === "Todos" || product.category === category;
    const searchable = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase("pt-BR");
    return matchesCategory && searchable.includes(normalizedQuery);
  });
  renderProducts(filtered);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveFilter(button.dataset.filter);
    filterProducts(button.dataset.filter, searchInput.value);
  });
});

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;
    const supported = categories.includes(category) ? category : "Todos";
    setActiveFilter(supported);
    searchInput.value = "";
    filterProducts(supported);
    document.querySelector("#descobrir").scrollIntoView({ behavior: "smooth" });
  });
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setActiveFilter("Todos");
  filterProducts("Todos", searchInput.value);
  document.querySelector("#descobrir").scrollIntoView({ behavior: "smooth" });
});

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

renderProducts(products);
setActiveFilter("Todos");
