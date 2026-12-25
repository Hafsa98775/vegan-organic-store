
"use strict";

let activeCategory = "all";
let currentSearch = "";
let activeModalProduct = null;

const PRICE_MULTIPLIERS = {
  "500g": 0.6,
  "1kg": 1,
  "2kg": 1.85,
  "5kg": 4.2
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getProducts() {
  return typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS)
    ? PRODUCTS
    : [];
}

function formatPrice(value) {
  return "$" + Number(value || 0).toFixed(2);
}

/* PROFESSIONAL PRODUCT CARD */
function getProductCard(product) {
  const productName = escapeHtml(product.name);
  const productIcon = escapeHtml(product.icon || "🥬");
  const productCategory = escapeHtml(product.category || "Fresh Produce");
  const productUnit = escapeHtml(product.unit || "");
  const productTag = escapeHtml(product.tag || "Farm Fresh");

  return `
    <div class="col-6 col-md-4 col-lg-4 product-grid-column">
      <article class="product-card h-100">

        <div class="product-image-wrap">

          <span class="product-fresh-badge">
            <span class="fresh-dot"></span>
            ${productTag}
          </span>

          <div class="product-emoji" aria-hidden="true">
            ${productIcon}
          </div>

          <span class="product-image-caption">
            Fresh From Farm
          </span>

        </div>

        <div class="product-card-body">

          <div class="product-category-row">
            <span class="product-category">
              ${productCategory}
            </span>

            <span class="product-quality">
              <span aria-hidden="true">✦</span>
              Fresh
            </span>
          </div>

          <h5 class="product-name">
            ${productName}
          </h5>

          <div class="product-price-row">

            <div class="product-price">
              ${formatPrice(product.price)}
            </div>

            <span class="product-unit">
              ${productUnit}
            </span>

          </div>

          <div class="product-card-divider"></div>

          <div class="product-actions">

            <button
              class="add-cart-btn"
              type="button"
              data-add-product="${Number(product.id)}"
              aria-label="Add ${productName} to cart"
            >
              <svg
                class="cart-button-icon"
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>

              <span>Add to Cart</span>
            </button>

            <button
              class="view-product-btn"
              type="button"
              data-quick-product="${Number(product.id)}"
              aria-label="View ${productName} details"
            >
              View
            </button>

          </div>

        </div>
      </article>
    </div>
  `;
}

/* RENDER HOME PRODUCTS */
function renderShelfCards(products) {
  const grid = document.getElementById("homeFeaturedGrid");
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="product-empty-state">
          <div class="empty-state-icon">🥬</div>
          <h5>No Products Found</h5>
          <p>Try another search or category.</p>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(getProductCard).join("");
}

/* HOME FILTERS */
function getHomeFilteredProducts() {
  const products = getProducts();

  let filtered = products.filter(product => {
    const categoryMatch =
      activeCategory === "all" ||
      product.category === activeCategory;

    const searchText = currentSearch.trim().toLowerCase();

    const searchMatch =
      !searchText ||
      String(product.name || "").toLowerCase().includes(searchText) ||
      String(product.category || "").toLowerCase().includes(searchText);

    return categoryMatch && searchMatch;
  });

  if (activeCategory === "all" && !currentSearch.trim()) {
    filtered = filtered.slice(0, 9);
  }

  return filtered;
}

function applyHomeFilters() {
  renderShelfCards(getHomeFilteredProducts());
}

/* CATEGORY FILTERS */
function initHomeCategoryFilters() {
  document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category || "all";

      document.querySelectorAll("[data-category]").forEach(item => {
        item.classList.toggle(
          "active",
          item.dataset.category === activeCategory
        );

        item.setAttribute(
          "aria-pressed",
          item.dataset.category === activeCategory ? "true" : "false"
        );
      });

      applyHomeFilters();

      document.getElementById("homeFeaturedGrid")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
    });
  });
}

/* SEARCH */
function initHomeSearch() {
  const search = document.getElementById("homeSearchInput");
  if (!search) return;

  search.addEventListener("input", () => {
    currentSearch = search.value || "";
    applyHomeFilters();
  });
}

/* CART FEEDBACK */
function showCartFeedback(button, success) {
  if (!button) return;

  const textElement = button.querySelector("span:last-child");
  const original = textElement
    ? textElement.textContent
    : button.textContent;

  if (textElement) {
    textElement.textContent = success ? "Added ✓" : "Try Again";
  } else {
    button.textContent = success ? "Added ✓" : "Try Again";
  }

  button.classList.toggle("cart-added", success);
  button.disabled = true;

  setTimeout(() => {
    if (textElement) {
      textElement.textContent = original;
    } else {
      button.textContent = original;
    }

    button.classList.remove("cart-added");
    button.disabled = false;
  }, 1200);
}

/* ADD TO CART */
function handleAddCard(productId, button) {
  const product = getProducts().find(item =>
    Number(item.id) === Number(productId)
  );

  if (!product || typeof addToCart !== "function") {
    showCartFeedback(button, false);
    return;
  }

  const success = addToCart(product.id, {
    weight: product.unit,
    qty: 1,
    price: product.price
  });

  showCartFeedback(button, success);
}

/* QUICK VIEW */
function openQuickView(productId) {
  const product = getProducts().find(item =>
    Number(item.id) === Number(productId)
  );

  if (!product) return;

  const modalElement = document.getElementById("quickViewModal");
  if (!modalElement || typeof bootstrap === "undefined") return;

  activeModalProduct = product;

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText("quickViewTitle", product.name);
  setText("qvIcon", product.icon || "🥬");
  setText("qvTag", product.tag || "Fresh");
  setText("qvDesc", product.desc || "");
  setText("qvOrigin", product.origin || "");
  setText("qvNutrition", product.nutrition || "");

  const weightSelect = document.getElementById("qvWeight");
  const qtyInput = document.getElementById("qvQty");

  if (weightSelect) weightSelect.value = "1kg";
  if (qtyInput) qtyInput.value = "1";

  updateQuickViewPrice();

  bootstrap.Modal.getOrCreateInstance(modalElement).show();
}

/* QUICK VIEW PRICE */
function updateQuickViewPrice() {
  if (!activeModalProduct) return;

  const weightSelect = document.getElementById("qvWeight");
  const qtyInput = document.getElementById("qvQty");

  const selectedWeight = weightSelect?.value || "1kg";

  const multiplier =
    PRICE_MULTIPLIERS[selectedWeight] || 1;

  const quantity = Math.min(
    20,
    Math.max(1, parseInt(qtyInput?.value, 10) || 1)
  );

  if (qtyInput) qtyInput.value = quantity;

  const unitPrice = activeModalProduct.price * multiplier;
  const total = unitPrice * quantity;

  const priceElement = document.getElementById("qvPrice");

  if (priceElement) {
    priceElement.textContent = formatPrice(total);
  }

  return {
    selectedWeight,
    quantity,
    unitPrice
  };
}

/* QUICK VIEW EVENTS */
function initQuickViewListeners() {
  const modal = document.getElementById("quickViewModal");

  if (!modal || modal.dataset.listenersReady === "true") return;

  modal.dataset.listenersReady = "true";

  document.getElementById("qvWeight")
    ?.addEventListener("change", updateQuickViewPrice);

  document.getElementById("qvQty")
    ?.addEventListener("input", updateQuickViewPrice);

  document.getElementById("qvAddToCartBtn")
    ?.addEventListener("click", event => {

      if (!activeModalProduct ||
          typeof addToCart !== "function") return;

      const selection = updateQuickViewPrice();
      if (!selection) return;

      const success = addToCart(activeModalProduct.id, {
        weight: selection.selectedWeight,
        qty: selection.quantity,
        price: selection.unitPrice
      });

      showCartFeedback(event.currentTarget, success);

      if (success) {
        setTimeout(() => {
          bootstrap.Modal.getOrCreateInstance(modal).hide();
        }, 700);
      }
    });
}

/* PRODUCT BUTTON EVENTS */
function initProductGridEvents() {
  document.addEventListener("click", event => {

    const target = event.target;

    if (!(target instanceof Element)) return;

    const addButton = target.closest("[data-add-product]");

    if (addButton) {
      handleAddCard(addButton.dataset.addProduct, addButton);
      return;
    }

    const quickButton = target.closest("[data-quick-product]");

    if (quickButton) {
      openQuickView(quickButton.dataset.quickProduct);
    }
  });
}

/* BACK TO TOP */
function initBackToTop() {
  const button = document.getElementById("backToTopBtn");
  if (!button) return;

  window.addEventListener("scroll", () => {
    button.classList.toggle("show", window.scrollY > 350);
  });

  button.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

/* SHOP PAGE FILTERING */
function applyShopFilters() {
  const grid = document.getElementById("shopProductsGrid");
  if (!grid) return;

  const search =
    document.getElementById("shopSearchInput")
      ?.value.trim().toLowerCase() || "";

  const maxPrice = Number(
    document.getElementById("priceRange")?.value || 6
  );

  const checkedCategories = Array.from(
    document.querySelectorAll(".category-filter:checked")
  ).map(input => input.value);

  const organicOnly =
    document.getElementById("organicFilter")?.checked || false;

  let filtered = getProducts().filter(product => {

    const matchesSearch =
      String(product.name || "").toLowerCase().includes(search);

    const matchesCategory =
      checkedCategories.length === 0 ||
      checkedCategories.includes(product.category);

    const matchesPrice =
      Number(product.price) <= maxPrice;

    const matchesOrganic =
      !organicOnly || product.organic === true;

    return matchesSearch &&
      matchesCategory &&
      matchesPrice &&
      matchesOrganic;
  });

  const sortValue =
    document.getElementById("shopSort")?.value || "default";

  if (sortValue === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortValue === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortValue === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortValue === "popularity") {
    filtered.sort((a, b) => b.popularity - a.popularity);
  }

  const count = document.getElementById("shopResultCount");

  if (count) count.textContent = filtered.length;

  renderShelfCardsForShop(filtered);
}

function renderShelfCardsForShop(products) {
  const grid = document.getElementById("shopProductsGrid");
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="product-empty-state">
          <div class="empty-state-icon">🥬</div>
          <h5>No Products Found</h5>
          <p>Change your filters and try again.</p>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(getProductCard).join("");
}

function initShopFilters() {
  if (!document.getElementById("shopProductsGrid")) return;

  [
    "shopSearchInput",
    "priceRange",
    "shopSort",
    "organicFilter"
  ].forEach(id => {

    document.getElementById(id)
      ?.addEventListener("input", applyShopFilters);

    document.getElementById(id)
      ?.addEventListener("change", applyShopFilters);
  });

  document.querySelectorAll(".category-filter")
    .forEach(input => {
      input.addEventListener("change", applyShopFilters);
    });

  applyShopFilters();
}

/* REVEAL ANIMATIONS */
function initRevealAnimations() {
  const elements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("active"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(element => observer.observe(element));
}

/* INITIALIZE */
document.addEventListener("DOMContentLoaded", () => {

  initRevealAnimations();
  initHomeCategoryFilters();
  initHomeSearch();
  initProductGridEvents();
  initQuickViewListeners();
  initBackToTop();

  if (document.getElementById("homeFeaturedGrid")) {
    applyHomeFilters();
  }

  initShopFilters();
});
