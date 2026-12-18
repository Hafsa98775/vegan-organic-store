const CART_KEY = "vegan_fresh_cart_v1";

function getCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  if (typeof PRODUCTS === "undefined") return;
  const product = PRODUCTS.find((p) => Number(p.id) === Number(productId));
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((item) => Number(item.id) === Number(product.id));
  if (existing) {
    existing.qty = (Number(existing.qty) || 0) + 1;
  } else {
    cart.push({
      id: Number(product.id),
      name: String(product.name || ""),
      price: Number(product.price) || 0,
      unit: String(product.unit || ""),
      image: String(product.image || ""),
      qty: 1
    });
  }
  saveCart(cart);
}

function updateCartQty(productId, delta) {
  const cart = getCart();
  const item = cart.find((i) => Number(i.id) === Number(productId));
  if (!item) return;

  item.qty = (Number(item.qty) || 0) + Number(delta || 0);
  const updated = item.qty <= 0 ? cart.filter((i) => Number(i.id) !== Number(productId)) : cart;
  saveCart(updated);
}

function removeFromCart(productId) {
  saveCart(getCart().filter((item) => Number(item.id) !== Number(productId)));
}

function clearCart() {
  saveCart([]);
}

function getCartTotal() {
  return getCart().reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
    0
  );
}

function updateCartBadge() {
  const totalQty = getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  document.querySelectorAll("#navCartCount, .cart-counter-badge").forEach((el) => {
    el.textContent = totalQty;
  });
}

document.addEventListener("DOMContentLoaded", updateCartBadge);