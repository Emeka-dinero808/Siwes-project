// Menu Catalog
const MENU_ITEMS = [
  { id: 1, name: "Big Stack Burger", category: "burgers", price: 6.49, emoji: "🍔", desc: "Double beef patty, special sauce, lettuce, cheese." },
  { id: 2, name: "Crispy Chicken", category: "burgers", price: 5.99, emoji: "🍗", desc: "Golden fried chicken breast with mayo & pickles." },
  { id: 3, name: "Classic Cheeseburger", category: "burgers", price: 3.49, emoji: "🧀", desc: "Juicy beef patty with melted cheddar & ketchup." },
  { id: 4, name: "Golden Fries", category: "sides", price: 2.79, emoji: "🍟", desc: "Crispy salted shoestring potatoes." },
  { id: 5, name: "6pc McNuggets", category: "sides", price: 4.29, emoji: "🥡", desc: "Tender chicken bites with dipping sauce." },
  { id: 6, name: "Cola Fizz", category: "drinks", price: 1.99, emoji: "🥤", desc: "Ice-cold carbonated cola." },
  { id: 7, name: "Vanilla Shake", category: "drinks", price: 3.29, emoji: "🍦", desc: "Creamy spun vanilla milkshake." },
  { id: 8, name: "Big Stack Combo", category: "combos", price: 9.49, emoji: "🍱", desc: "Big Stack Burger + Golden Fries + Cola Fizz." }
];

const SIZES = [
  { label: "Regular", extra: 0 },
  { label: "Large", extra: 1.20 }
];

const MODIFIERS = [
  { label: "Extra Cheese", extra: 0.75 },
  { label: "No Onions", extra: 0 },
  { label: "Extra Sauce", extra: 0.50 },
  { label: "Bacon Strip", extra: 1.25 }
];

// Application State
let currentCategory = "all";
let tray = [];
let orders = [];
let nextOrderNumber = 101;

// Modal State
let activeItem = null;
let selectedSize = SIZES[0];
let selectedMods = new Set();
let modalQty = 1;

// DOM Elements
const workspace = document.getElementById("workspace");
const menuGrid = document.getElementById("menu-grid");
const trayItemsEl = document.getElementById("tray-items");
const trayCountEl = document.getElementById("tray-count");
const traySubtotalEl = document.getElementById("tray-subtotal");
const trayTaxEl = document.getElementById("tray-tax");
const trayTotalEl = document.getElementById("tray-total");
const placeOrderBtn = document.getElementById("place-order-btn");

const modal = document.getElementById("custom-modal");
const modalName = document.getElementById("modal-item-name");
const modalDesc = document.getElementById("modal-item-desc");
const modalSizes = document.getElementById("modal-sizes");
const modalModifiers = document.getElementById("modal-modifiers");
const modalQtyEl = document.getElementById("modal-qty");
const modalPriceEl = document.getElementById("modal-price");

// Initialize
renderMenu();
renderTray();
renderKDS();
startTimers();

// Mode Switcher
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    workspace.className = `workspace mode-${btn.dataset.mode}`;
  });
});

// Category Filter
document.getElementById("category-bar").addEventListener("click", (e) => {
  if (!e.target.classList.contains("cat-btn")) return;
  document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
  e.target.classList.add("active");
  currentCategory = e.target.dataset.cat;
  renderMenu();
});

function renderMenu() {
  const filtered = currentCategory === "all"
    ? MENU_ITEMS
    : MENU_ITEMS.filter((item) => item.category === currentCategory);

  menuGrid.innerHTML = filtered.map((item) => `
    <div class="menu-card" onclick="openModal(${item.id})">
      <div>
        <div class="menu-emoji">${item.emoji}</div>
        <div class="menu-title">${item.name}</div>
        <div class="menu-desc">${item.desc}</div>
      </div>
      <div class="menu-price">$${item.price.toFixed(2)}</div>
    </div>
  `).join("");
}

// Modal Logic
window.openModal = function (id) {
  activeItem = MENU_ITEMS.find((i) => i.id === id);
  selectedSize = SIZES[0];
  selectedMods = new Set();
  modalQty = 1;

  modalName.textContent = `${activeItem.emoji} ${activeItem.name}`;
  modalDesc.textContent = activeItem.desc;
  modalQtyEl.textContent = modalQty;

  renderModalOptions();
  updateModalPrice();
  modal.classList.remove("hidden");
};

function renderModalOptions() {
  modalSizes.innerHTML = SIZES.map((s, idx) => `
    <button class="opt-chip ${selectedSize.label === s.label ? "selected" : ""}"
      onclick="selectSize(${idx})">
      ${s.label} ${s.extra > 0 ? `(+$${s.extra.toFixed(2)})` : ""}
    </button>
  `).join("");

  modalModifiers.innerHTML = MODIFIERS.map((m, idx) => `
    <button class="opt-chip ${selectedMods.has(idx) ? "selected" : ""}"
      onclick="toggleMod(${idx})">
      ${m.label} ${m.extra > 0 ? `(+$${m.extra.toFixed(2)})` : ""}
    </button>
  `).join("");
}

window.selectSize = function (idx) {
  selectedSize = SIZES[idx];
  renderModalOptions();
  updateModalPrice();
};

window.toggleMod = function (idx) {
  if (selectedMods.has(idx)) selectedMods.delete(idx);
  else selectedMods.add(idx);
  renderModalOptions();
  updateModalPrice();
};

document.getElementById("qty-minus").addEventListener("click", () => {
  if (modalQty > 1) {
    modalQty--;
    modalQtyEl.textContent = modalQty;
    updateModalPrice();
  }
});

document.getElementById("qty-plus").addEventListener("click", () => {
  modalQty++;
  modalQtyEl.textContent = modalQty;
  updateModalPrice();
});

document.getElementById("modal-close").addEventListener("click", () => {
  modal.classList.add("hidden");
});

function getModalUnitPrice() {
  let unit = activeItem.price + selectedSize.extra;
  selectedMods.forEach((idx) => {
    unit += MODIFIERS[idx].extra;
  });
  return unit;
}

function updateModalPrice() {
  const total = getModalUnitPrice() * modalQty;
  modalPriceEl.textContent = `$${total.toFixed(2)}`;
}

document.getElementById("modal-add-btn").addEventListener("click", () => {
  const modsList = Array.from(selectedMods).map((idx) => MODIFIERS[idx].label);
  tray.push({
    name: activeItem.name,
    size: selectedSize.label,
    mods: modsList,
    qty: modalQty,
    unitPrice: getModalUnitPrice()
  });
  modal.classList.add("hidden");
  renderTray();
});

// Tray Logic
function renderTray() {
  const totalQty = tray.reduce((sum, item) => sum + item.qty, 0);
  trayCountEl.textContent = `${totalQty} ${totalQty === 1 ? "item" : "items"}`;

  if (tray.length === 0) {
    trayItemsEl.innerHTML = `<p class="empty-msg">Your tray is empty. Tap any item to customize &amp; add.</p>`;
    placeOrderBtn.disabled = true;
  } else {
    trayItemsEl.innerHTML = tray.map((item, idx) => `
      <div class="tray-item">
        <div>
          <strong>${item.qty}x ${item.name}</strong> (${item.size})
          ${item.mods.length ? `<div class="tray-item-mods">${item.mods.join(", ")}</div>` : ""}
        </div>
        <div style="text-align:right">
          <div>$${(item.unitPrice * item.qty).toFixed(2)}</div>
          <button class="remove-btn" onclick="removeTrayItem(${idx})">Remove</button>
        </div>
      </div>
    `).join("");
    placeOrderBtn.disabled = false;
  }

  const subtotal = tray.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const tax = subtotal * 0.075;
  const total = subtotal + tax;

  traySubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  trayTaxEl.textContent = `$${tax.toFixed(2)}`;
  trayTotalEl.textContent = `$${total.toFixed(2)}`;
}

window.removeTrayItem = function (idx) {
  tray.splice(idx, 1);
  renderTray();
};

// Place Order -> Send to KDS
placeOrderBtn.addEventListener("click", () => {
  if (tray.length === 0) return;
  const order = {
    number: nextOrderNumber++,
    items: [...tray],
    status: "queued",
    createdAt: Date.now()
  };
  orders.push(order);
  tray = [];
  renderTray();
  renderKDS();
  showToast(`Order #${order.number} sent to Kitchen!`);
});

// KDS Rendering & Actions
function renderKDS() {
  const queued = orders.filter((o) => o.status === "queued");
  const preparing = orders.filter((o) => o.status === "preparing");
  const ready = orders.filter((o) => o.status === "ready");

  document.getElementById("stat-queued").textContent = queued.length;
  document.getElementById("stat-preparing").textContent = preparing.length;
  document.getElementById("stat-ready").textContent = ready.length;

  const pickupEl = document.getElementById("pickup-numbers");
  pickupEl.innerHTML = ready.length
    ? ready.map((o) => `<span class="pickup-badge">#${o.number}</span>`).join("")
    : `<span class="pickup-empty">None yet</span>`;

  document.getElementById("col-queued").innerHTML = queued.map(renderTicket).join("");
  document.getElementById("col-preparing").innerHTML = preparing.map(renderTicket).join("");
  document.getElementById("col-ready").innerHTML = ready.map(renderTicket).join("");
}

function renderTicket(order) {
  const elapsed = Math.floor((Date.now() - order.createdAt) / 1000);
  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");

  let actionBtn = "";
  if (order.status === "queued") {
    actionBtn = `<button class="ticket-btn start" onclick="updateOrderStatus(${order.number}, 'preparing')">Start Preparing</button>`;
  } else if (order.status === "preparing") {
    actionBtn = `<button class="ticket-btn finish" onclick="updateOrderStatus(${order.number}, 'ready')">Mark Ready</button>`;
  } else {
    actionBtn = `<button class="ticket-btn clear" onclick="clearOrder(${order.number})">Complete / Picked Up</button>`;
  }

  return `
    <div class="ticket">
      <div class="ticket-top">
        <span>Order #${order.number}</span>
        <span class="ticket-timer">${mins}:${secs}</span>
      </div>
      <ul class="ticket-items">
        ${order.items.map((i) => `
          <li>
            <strong>${i.qty}x ${i.name}</strong> (${i.size})
            ${i.mods.length ? `<div class="ticket-mods">+ ${i.mods.join(", ")}</div>` : ""}
          </li>
        `).join("")}
      </ul>
      ${actionBtn}
    </div>
  `;
}

window.updateOrderStatus = function (orderNumber, newStatus) {
  const order = orders.find((o) => o.number === orderNumber);
  if (order) {
    order.status = newStatus;
    renderKDS();
  }
};

window.clearOrder = function (orderNumber) {
  orders = orders.filter((o) => o.number !== orderNumber);
  renderKDS();
};

function startTimers() {
  setInterval(() => {
    document.getElementById("clock").textContent = new Date().toLocaleTimeString();
    if (orders.length > 0) renderKDS();
  }, 1000);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2800);
}