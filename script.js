const TAX_RATE = 0.08;

const menuData = [
  { id: "combo-1", name: "2-Piece Chicken Combo", description: "2 crispy chicken pieces, fries, and drink", price: 9.49 },
  { id: "combo-2", name: "Spicy Crunch Burger", description: "Spicy chicken fillet with slaw and TFC sauce", price: 7.25 },
  { id: "combo-3", name: "Family Bucket", description: "8 chicken pieces + large fries + 4 biscuits", price: 24.99 },
  { id: "side-1", name: "Loaded Fries", description: "Fries topped with cheddar and jalapeño", price: 4.99 },
  { id: "drink-1", name: "Fresh Lemon Tea", description: "House iced tea with lemon", price: 2.75 },
  { id: "dessert-1", name: "Cinnamon Pie", description: "Warm pie with cinnamon sugar filling", price: 3.5 },
];

const state = {
  cart: [],
};

const menuEl = document.getElementById("menu");
const cartItemsEl = document.getElementById("cart-items");
const subtotalEl = document.getElementById("subtotal");
const taxEl = document.getElementById("tax");
const totalEl = document.getElementById("total");
const formEl = document.getElementById("checkout-form");
const orderMessageEl = document.getElementById("order-message");

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function renderMenu() {
  const template = document.getElementById("menu-item-template");

  menuData.forEach((item) => {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".item-name").textContent = item.name;
    clone.querySelector(".item-desc").textContent = item.description;
    clone.querySelector(".item-price").textContent = money(item.price);
    clone.querySelector("button").addEventListener("click", () => addToCart(item.id));
    menuEl.appendChild(clone);
  });
}

function addToCart(itemId) {
  const existingItem = state.cart.find((item) => item.id === itemId);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    state.cart.push({ id: itemId, qty: 1 });
  }

  renderCart();
}

function removeFromCart(itemId) {
  state.cart = state.cart
    .map((item) => (item.id === itemId ? { ...item, qty: item.qty - 1 } : item))
    .filter((item) => item.qty > 0);

  renderCart();
}

function getItem(itemId) {
  return menuData.find((item) => item.id === itemId);
}

function renderCart() {
  cartItemsEl.innerHTML = "";

  if (state.cart.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Your cart is empty.";
    empty.className = "empty";
    cartItemsEl.appendChild(empty);
  }

  state.cart.forEach((line) => {
    const item = getItem(line.id);
    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <div class="cart-item__top">
        <strong>${item.name}</strong>
        <button class="remove" data-remove="${item.id}">Remove</button>
      </div>
      <div class="cart-item__meta">
        <span>Qty: ${line.qty}</span>
        <span>${money(item.price * line.qty)}</span>
      </div>
    `;

    cartItemsEl.appendChild(li);
  });

  cartItemsEl.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(btn.dataset.remove));
  });

  const subtotal = state.cart.reduce((sum, line) => {
    const item = getItem(line.id);
    return sum + item.price * line.qty;
  }, 0);

  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  subtotalEl.textContent = money(subtotal);
  taxEl.textContent = money(tax);
  totalEl.textContent = money(total);
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (state.cart.length === 0) {
    orderMessageEl.textContent = "Please add at least one menu item before placing your order.";
    orderMessageEl.style.color = "#b91c1c";
    return;
  }

  const name = document.getElementById("customer-name").value.trim();
  const pickupTime = document.getElementById("pickup-time").value;

  orderMessageEl.textContent = `Thanks, ${name}! Your TFC order is confirmed for pickup at ${pickupTime}.`;
  orderMessageEl.style.color = "#065f46";

  state.cart = [];
  formEl.reset();
  renderCart();
});

renderMenu();
renderCart();
