"use strict";

const CART_KEY = "vegan_fresh_cart_v1";

function getCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn("Cart data could not be read:", error);
    return [];
  }
}

function saveCart(cart) {
  const safeCart = Array.isArray(cart) ? cart : [];

  try {
    localStorage.setItem(CART_KEY, JSON.stringify(safeCart));
  } catch (error) {
    console.warn("Cart could not be saved:", error);
  }

  updateCartBadge();

  window.dispatchEvent(
    new CustomEvent("vegan:cart-updated", {
      detail: safeCart
    })
  );
}

function addToCart(productId, options = {}) {
  if (typeof PRODUCTS === "undefined") return false;

  const id = Number(productId);
  const product = PRODUCTS.find(item => Number(item.id) === id);

  if (!product) return false;

  const weight = String(options.weight || product.unit || "1 kg");
  const quantity = Math.max(1, parseInt(options.qty, 10) || 1);
  const price = Number(options.price ?? product.price);

  if (!Number.isFinite(price) || price < 0) return false;

  const cart = getCart();

  const existing = cart.find(item =>
    Number(item.id) === id &&
    String(item.weight || item.unit) === weight
  );

  if (existing) {
    existing.qty = Math.max(1, Number(existing.qty) || 1) + quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price,
      unit: product.unit,
      weight,
      icon: product.icon || "🥬",
      qty: quantity
    });
  }

  saveCart(cart);
  return true;
}

/*
 Supports:
 updateCartQty(id, delta)
 updateCartQty(id, weight, delta)
*/
function updateCartQty(productId, weightOrDelta, maybeDelta) {
  const id = Number(productId);
  const hasWeight = maybeDelta !== undefined;
  const weight = hasWeight ? String(weightOrDelta) : null;
  const delta = Number(hasWeight ? maybeDelta : weightOrDelta);

  if (!Number.isFinite(delta)) return;

  const cart = getCart();

  const item = cart.find(entry =>
    Number(entry.id) === id &&
    (!hasWeight || String(entry.weight || entry.unit) === weight)
  );

  if (!item) return;

  item.qty = (Number(item.qty) || 0) + delta;

  saveCart(
    cart.filter(entry => Number(entry.qty) > 0)
  );
}

/*
 removeFromCart(id) removes every variant.
 removeFromCart(id, weight) removes only that variant.
*/
function removeFromCart(productId, weight) {
  const id = Number(productId);

  const updated = getCart().filter(item => {
    if (Number(item.id) !== id) return true;

    if (weight === undefined) return false;

    return String(item.weight || item.unit) !== String(weight);
  });

  saveCart(updated);
}

function clearCart() {
  saveCart([]);
}

function getCartTotal() {
  return getCart().reduce((total, item) => {
    return total +
      (Number(item.price) || 0) *
      (Number(item.qty) || 0);
  }, 0);
}

function getCartCount() {
  return getCart().reduce((total, item) => {
    return total + (Number(item.qty) || 0);
  }, 0);
}

function updateCartBadge() {
  const count = getCartCount();

  document.querySelectorAll(
    "#navCartCount, .cart-counter-badge"
  ).forEach(element => {
    element.textContent = count;
  });
}

document.addEventListener("DOMContentLoaded", updateCartBadge);

window.addEventListener("storage", event => {
  if (event.key === CART_KEY) {
    updateCartBadge();
  }
});