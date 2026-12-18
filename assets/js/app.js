function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderShelfCards(containerId, list) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!Array.isArray(list) || list.length === 0) {
    container.innerHTML = `<div class="col-12 text-center text-muted py-4">No produce found in this category.</div>`;
    return;
  }

  container.innerHTML = list
    .map((item) => {
      const id = Number(item.id);
      const price = Number(item.price || 0).toFixed(2);
      return `
      <div class="col-12 col-sm-6 col-md-4">
        <div class="vegan-shelf-card">
          <div class="shelf-arch-body">
            <span class="shelf-badge-tag">${escapeHtml(item.tag)}</span>
            <div class="shelf-icon-badge" aria-hidden="true">${escapeHtml(item.icon || "🥬")}</div>
            <div class="shelf-item-title">${escapeHtml(item.name)}</div>
            <div class="shelf-item-weight">${escapeHtml(item.unit)} • Organic</div>
            <p class="small mb-0" style="color: #e8f5e9; opacity: 0.9;">${escapeHtml(item.desc)}</p>
          </div>
          <div class="shelf-3d-base">
            <span class="shelf-price-tag">$${price}</span>
            <button type="button" class="shelf-cart-btn" onclick="handleAddCard(this, ${id})">+ Add</button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

function handleAddCard(btn, productId) {
  if (typeof addToCart === "function") {
    addToCart(productId);
  }
  if (!btn) return;
  const oldText = btn.textContent;
  btn.textContent = "Added";
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = oldText;
    btn.disabled = false;
  }, 600);
}

function setupCategoryFilter(gridId) {
  if (typeof PRODUCTS === "undefined") return;
  const cards = document.querySelectorAll(".cat-card-item[data-category]");
  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      const cat = card.getAttribute("data-category");
      const filtered = cat === "all" ? PRODUCTS.slice(0, 9) : PRODUCTS.filter((p) => p.category === cat);
      renderShelfCards(gridId, filtered);
    });
  });
}