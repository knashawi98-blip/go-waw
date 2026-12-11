const sampleRestaurants = [
  {
    id: "sample-old-city",
    name: "Old City Kitchen",
    category: "Arabic",
    neighborhood: "Old City",
    rating: "4.9",
    time: "35–45 min",
    highlight: "Damascus favourite",
    delivery_fee: 5000,
    image: "./assets/bowl.svg",
    menuItems: [{ name: "Hummus & warm saj", price: 45000 }, { name: "Damascus mezze plate", price: 68000 }],
    sample: true
  },
  {
    id: "sample-grill",
    name: "Damascus Grill",
    category: "Grills",
    neighborhood: "Mezzeh",
    rating: "4.8",
    time: "40–50 min",
    highlight: "Charcoal cooked",
    delivery_fee: 8000,
    image: "./assets/burger.svg",
    menuItems: [{ name: "Mixed grill plate", price: 95000 }, { name: "Charcoal chicken", price: 78000 }],
    sample: true
  },
  {
    id: "sample-mezzeh",
    name: "Mezzeh Bites",
    category: "Arabic",
    neighborhood: "Abu Rummaneh",
    rating: "4.7",
    time: "30–40 min",
    highlight: "Mezze to share",
    delivery_fee: 7000,
    image: "./assets/bowl.svg",
    menuItems: [{ name: "Fatteh with chickpeas", price: 52000 }, { name: "Muhammara & bread", price: 42000 }],
    sample: true
  },
  {
    id: "sample-shawarma",
    name: "Shawarma Corner",
    category: "Grills",
    neighborhood: "Shaalan",
    rating: "4.9",
    time: "25–35 min",
    highlight: "Quick & tasty",
    delivery_fee: 5000,
    image: "./assets/pasta.svg",
    menuItems: [{ name: "Chicken shawarma wrap", price: 38000 }, { name: "Shawarma saj", price: 45000 }],
    sample: true
  },
  {
    id: "sample-sweets",
    name: "Sweets of Sham",
    category: "Sweets",
    neighborhood: "Midan",
    rating: "4.6",
    time: "30–40 min",
    highlight: "A sweet ending",
    delivery_fee: 6000,
    image: "./assets/pizza.svg",
    menuItems: [{ name: "Warm kunafa", price: 55000 }, { name: "Pistachio baklava", price: 48000 }],
    sample: true
  },
  {
    id: "sample-bakery",
    name: "Damascus Bakery",
    category: "Bakery",
    neighborhood: "Rukn al-Din",
    rating: "4.8",
    time: "25–35 min",
    highlight: "Fresh from the oven",
    delivery_fee: 4000,
    image: "./assets/tacos.svg",
    menuItems: [{ name: "Cheese manoushe", price: 22000 }, { name: "Zaatar manoushe", price: 18000 }],
    sample: true
  },
  {
    id: "sample-olive-ember",
    name: "Olive & Ember",
    category: "Italian",
    neighborhood: "Abu Rummaneh",
    rating: "4.8",
    time: "30–40 min",
    highlight: "Stone-baked comfort",
    delivery_fee: 7500,
    image: "./assets/pasta.svg",
    menuItems: [{ name: "Creamy mushroom pasta", price: 72000 }, { name: "Basil tomato penne", price: 64000 }],
    sample: true
  },
  {
    id: "sample-bab-sharqi",
    name: "Bab Sharqi Bowls",
    category: "Arabic",
    neighborhood: "Bab Sharqi",
    rating: "4.7",
    time: "25–35 min",
    highlight: "Bright, fresh mezze",
    delivery_fee: 5500,
    image: "./assets/bowl.svg",
    menuItems: [{ name: "Fattoush & grilled halloumi", price: 59000 }, { name: "Lemon herb chicken bowl", price: 76000 }],
    sample: true
  },
  {
    id: "sample-juniper-saj",
    name: "Juniper Saj",
    category: "Bakery",
    neighborhood: "Malki",
    rating: "4.9",
    time: "20–30 min",
    highlight: "Rolled fresh to order",
    delivery_fee: 4500,
    image: "./assets/tacos.svg",
    menuItems: [{ name: "Sujuk & cheese saj", price: 34000 }, { name: "Zaatar, labneh & mint", price: 29000 }],
    sample: true
  },
  {
    id: "sample-pistachio-lane",
    name: "Pistachio Lane",
    category: "Sweets",
    neighborhood: "Old City",
    rating: "4.9",
    time: "30–40 min",
    highlight: "Made for sharing",
    delivery_fee: 5000,
    image: "./assets/pizza.svg",
    menuItems: [{ name: "Pistachio cream kunafa", price: 58000 }, { name: "Assorted baklava box", price: 65000 }],
    sample: true
  },
  {
    id: "sample-little-damascus-oven",
    name: "Little Damascus Oven",
    category: "Pizza",
    neighborhood: "Shaalan",
    rating: "4.6",
    time: "35–45 min",
    highlight: "Straight from the oven",
    delivery_fee: 8000,
    image: "./assets/pizza.svg",
    menuItems: [{ name: "Garden zaatar flatbread", price: 49000 }, { name: "Smoky cheese pizza", price: 69000 }],
    sample: true
  },
  {
    id: "sample-nori-garden",
    name: "Nori Garden",
    category: "Asian",
    neighborhood: "Mezzeh",
    rating: "4.7",
    time: "35–45 min",
    highlight: "A little something new",
    delivery_fee: 8500,
    image: "./assets/sushi.svg",
    menuItems: [{ name: "Crispy vegetable rolls", price: 62000 }, { name: "Sesame noodle bowl", price: 71000 }],
    sample: true
  }
];

const STORAGE_KEY = "go-waw-damascus-partners-v1";
const restaurantImages = {
  Arabic: "./assets/bowl.svg",
  Asian: "./assets/sushi.svg",
  Burgers: "./assets/burger.svg",
  Bakery: "./assets/tacos.svg",
  Grills: "./assets/burger.svg",
  Italian: "./assets/pasta.svg",
  Pizza: "./assets/pizza.svg",
  Sweets: "./assets/pasta.svg",
  Other: "./assets/pasta.svg"
};
const backend = window.GOWAWBackend;
const remoteMode = backend.isConfigured;
const cart = [];
const grid = document.getElementById("restaurantGrid");
const partnerModal = document.getElementById("partnerModal");
const menuModal = document.getElementById("menuModal");
const accountModal = document.getElementById("accountModal");
const checkoutModal = document.getElementById("checkoutModal");
let currentCategory = "All";
let currentQuery = "";
let editingRestaurantId = null;
let isPasswordRecovery = false;
let registeredRestaurants = loadPartnerRestaurants();
let remoteRestaurants = [];
let myRemoteRestaurants = [];
let myRemoteOrders = [];
let pendingApplications = [];
let currentUser = backend.getUser();

function loadPartnerRestaurants() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const validListing = (restaurant) =>
      restaurant &&
      typeof restaurant.id === "string" &&
      typeof restaurant.name === "string" &&
      typeof restaurant.category === "string" &&
      typeof restaurant.neighborhood === "string" &&
      Array.isArray(restaurant.menuItems) &&
      restaurant.menuItems.every((item) =>
        item && typeof item.name === "string" && Number.isFinite(Number(item.price)) && Number(item.price) > 0
      );
    if (!Array.isArray(saved) || !saved.every(validListing)) {
      throw new Error("Saved restaurant data has an invalid format.");
    }
    return saved;
  } catch (error) {
    console.error("Could not read saved GO WaW partner listings:", error);
    window.alert("Saved partner listings could not be read. You can still browse the sample restaurants.");
    return [];
  }
}

function savePartnerRestaurants(nextRestaurants) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRestaurants));
    registeredRestaurants = nextRestaurants;
    return true;
  } catch (error) {
    console.error("Could not save GO WaW partner listings:", error);
    window.alert("The listing could not be saved in this browser. Check available storage and try again.");
    return false;
  }
}

function allRestaurants() {
  if (remoteMode) return remoteRestaurants;
  return [...registeredRestaurants, ...sampleRestaurants];
}

function restaurantImage(restaurant) {
  return restaurant.sample
    ? restaurant.image
    : restaurantImages[restaurant.category] || restaurantImages.Other;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatPrice(value) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "SYP",
    maximumFractionDigits: 0
  }).format(value);
}

function showToast(message, isError = false) {
  const toast = document.getElementById("statusToast");
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.hidden = false;
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.hidden = true;
  }, 5200);
}

function showGridError(message) {
  grid.innerHTML = `<div class="restaurant-empty"><strong>We couldn’t load the menu.</strong>${escapeHTML(message)}</div>`;
}

function renderRestaurants() {
  const restaurants = allRestaurants().filter((restaurant) => {
    const matchesCategory = currentCategory === "All" || restaurant.category === currentCategory;
    const searchable = [
      restaurant.name,
      restaurant.category,
      restaurant.neighborhood,
      ...restaurant.menuItems.map((item) => item.name)
    ].join(" ").toLowerCase();
    return matchesCategory && searchable.includes(currentQuery);
  });

  if (!restaurants.length) {
    grid.innerHTML = `<div class="restaurant-empty"><strong>No bites found just yet.</strong>Try a different search or pick another category.</div>`;
    return;
  }

  grid.innerHTML = restaurants.map((restaurant) => `
    <article class="restaurant-card">
      <div class="card-image">
        <img src="${restaurantImage(restaurant)}" alt="${escapeHTML(restaurant.name)}" />
        <span class="delivery-tag">${restaurant.sample ? "✳ SAMPLE MENU" : "✳ PARTNER"}</span>
        <button class="favorite" aria-label="Favorite ${escapeHTML(restaurant.name)}">♡</button>
      </div>
      <div class="card-info">
        <p class="card-highlight"><span aria-hidden="true">✦</span> ${escapeHTML(restaurant.highlight || (restaurant.sample ? "A taste of Damascus" : "Local restaurant"))}</p>
        <div class="card-title-row">
          <h3>${escapeHTML(restaurant.name)}</h3>
          ${restaurant.sample ? "" : '<span class="partner-tag">PARTNER</span>'}
        </div>
        <p class="card-meta"><span class="card-cuisine">${escapeHTML(restaurant.category)}</span><span class="meta-dot">·</span>${escapeHTML(restaurant.neighborhood)}</p>
        <div class="restaurant-facts">
          ${restaurant.rating ? `<span class="restaurant-rating"><span aria-hidden="true">★</span> ${escapeHTML(restaurant.rating)}</span>` : ""}
          ${restaurant.time ? `<span>${escapeHTML(restaurant.time)}</span>` : ""}
        </div>
        <p class="delivery-fee">Delivery · ${formatPrice(restaurant.delivery_fee || 0)}</p>
        <div class="card-menu">
          ${restaurant.menuItems.map((item, index) => `
            <div class="card-menu-item">
              <span><strong>${escapeHTML(item.name)}</strong><small>${formatPrice(item.price)}</small></span>
              <button class="add-button" data-restaurant-id="${escapeHTML(restaurant.id)}" data-menu-index="${index}" aria-label="Add ${escapeHTML(item.name)} to order">+</button>
            </div>
          `).join("")}
        </div>
      </div>
    </article>
  `).join("");
}

function updateCart() {
  const count = document.getElementById("cartCount");
  const items = document.getElementById("cartItems");
  const footer = document.getElementById("cartFooter");
  count.textContent = cart.length;

  if (!cart.length) {
    items.innerHTML = `<div class="empty-cart"><span>🛍️</span><h3>Your cart is empty</h3><p>Add something delicious to get started.</p></div>`;
    footer.hidden = true;
    return;
  }

  items.innerHTML = cart.map((entry, index) => `
    <div class="cart-row">
      <img src="${restaurantImage(entry.restaurant)}" alt="" />
      <div>
        <strong>${escapeHTML(entry.item.name)}</strong>
        <small>${escapeHTML(entry.restaurant.name)} · ${formatPrice(entry.item.price)}</small>
      </div>
      <button class="icon-button remove-item" data-index="${index}" aria-label="Remove ${escapeHTML(entry.item.name)}" style="width:32px;height:32px">×</button>
    </div>
  `).join("");
  const subtotal = cart.reduce((total, entry) => total + Number(entry.item.price), 0);
  const deliveryFee = Number(cart[0].restaurant.delivery_fee || 0);
  document.getElementById("subtotal").textContent = formatPrice(subtotal);
  document.getElementById("deliveryFeeTotal").textContent = formatPrice(deliveryFee);
  document.getElementById("orderTotal").textContent = formatPrice(subtotal + deliveryFee);
  footer.hidden = false;
}

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("backdrop").classList.add("open");
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.getElementById("backdrop").classList.remove("open");
}

function createMenuFormRow(container, item = {}) {
  const row = document.createElement("div");
  row.className = "menu-form-row";

  const nameInput = document.createElement("input");
  nameInput.name = "menuName";
  nameInput.required = true;
  nameInput.maxLength = 70;
  nameInput.placeholder = "Food item name";
  nameInput.value = item.name || "";
  nameInput.setAttribute("aria-label", "Food item name");

  const priceInput = document.createElement("input");
  priceInput.name = "menuPrice";
  priceInput.type = "number";
  priceInput.required = true;
  priceInput.min = "1";
  priceInput.max = "1000000000";
  priceInput.step = "1";
  priceInput.placeholder = "Price in SYP";
  priceInput.value = item.price || "";
  priceInput.setAttribute("aria-label", "Price in Syrian pounds");

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-menu-item";
  removeButton.textContent = "×";
  removeButton.setAttribute("aria-label", "Remove menu item");
  removeButton.addEventListener("click", () => row.remove());

  row.append(nameInput, priceInput, removeButton);
  container.append(row);
}

function readMenuFormRows(container) {
  return [...container.querySelectorAll(".menu-form-row")].map((row) => ({
    name: row.querySelector('[name="menuName"]').value.trim(),
    price: Number(row.querySelector('[name="menuPrice"]').value)
  }));
}

function showMenuFormError(elementId, message) {
  document.getElementById(elementId).textContent = message;
}

function renderPartnerListings() {
  const section = document.getElementById("partnerManagement");
  const list = document.getElementById("partnerList");
  const restaurants = remoteMode ? myRemoteRestaurants : registeredRestaurants;
  section.hidden = restaurants.length === 0;
  document.getElementById("partnerListEyebrow").textContent = remoteMode
    ? "RESTAURANT PARTNER DASHBOARD"
    : "SAVED IN THIS BROWSER";
  list.innerHTML = restaurants.map((restaurant) => `
    <article class="partner-listing">
      <div>
        <h3>${escapeHTML(restaurant.name)}</h3>
        <p>${escapeHTML(restaurant.neighborhood)} · ${escapeHTML(restaurant.category)} · ${restaurant.menuItems.length} menu item${restaurant.menuItems.length === 1 ? "" : "s"} · ${formatPrice(restaurant.delivery_fee || 0)} delivery</p>
      </div>
      <div class="partner-actions">
        ${remoteMode ? `<span class="application-status">${escapeHTML(restaurant.status)}</span>` : ""}
        <button class="add-button edit-menu" data-id="${escapeHTML(restaurant.id)}">Edit menu</button>
        ${remoteMode ? "" : `<button class="remove-listing" data-id="${escapeHTML(restaurant.id)}">Remove</button>`}
      </div>
    </article>
  `).join("");
}

function orderActionButtons(order, isRestaurantOrder) {
  const actions = isRestaurantOrder
    ? ({
      placed: [["accepted", "Accept order"], ["declined", "Decline"]],
      accepted: [["preparing", "Start preparing"]],
      preparing: [["ready", "Mark ready"]],
      ready: [["delivered", "Mark delivered"]]
    }[order.status] || [])
    : order.status === "placed" ? [["cancelled", "Cancel order"]] : [];
  return actions.map(([status, label]) =>
    `<button type="button" data-order-id="${escapeHTML(order.id)}" data-next-status="${status}">${label}</button>`
  ).join("");
}

function renderOrderDashboard() {
  const section = document.getElementById("orderDashboard");
  const list = document.getElementById("orderList");
  section.hidden = !remoteMode || !currentUser;
  const ownedRestaurantIds = new Set(myRemoteRestaurants.map((restaurant) => restaurant.id));
  if (!myRemoteOrders.length) {
    list.innerHTML = `<div class="restaurant-empty"><strong>No orders yet.</strong>New orders and order updates will appear here.</div>`;
    return;
  }

  list.innerHTML = myRemoteOrders.map((order) => {
    const isRestaurantOrder = ownedRestaurantIds.has(order.restaurant_id);
    const itemSummary = (order.order_items || [])
      .map((item) => `${item.quantity} × ${escapeHTML(item.item_name)}`)
      .join(", ");
    const deliveryDetails = isRestaurantOrder
      ? `<p>${escapeHTML(order.customer_name)} · ${escapeHTML(order.customer_phone)}</p><p>${escapeHTML(order.delivery_neighborhood)} · ${escapeHTML(order.delivery_address)}</p>${order.notes ? `<p>Note: ${escapeHTML(order.notes)}</p>` : ""}`
      : `<p>Deliver to: ${escapeHTML(order.delivery_neighborhood)} · ${escapeHTML(order.delivery_address)}</p>`;
    const ownerLabel = isRestaurantOrder
      ? `Order for ${escapeHTML(order.restaurant_name)}`
      : escapeHTML(order.restaurant_name);
    return `
      <article class="order-card">
        <div class="order-card-head">
          <div>
            <h3>${ownerLabel}</h3>
            <p>${new Date(order.created_at).toLocaleString()}</p>
          </div>
          <span class="order-status ${["placed", "accepted", "preparing"].includes(order.status) ? "pending" : ""} ${["declined", "cancelled"].includes(order.status) ? order.status : ""}">${escapeHTML(order.status)}</span>
        </div>
        <div class="order-details">
          <p>${itemSummary}</p>
          <p>Food ${escapeHTML(formatPrice(order.subtotal))} + delivery ${escapeHTML(formatPrice(order.delivery_fee))}</p>
          <p>Total ${escapeHTML(formatPrice(order.total))} · Cash on delivery</p>
          ${deliveryDetails}
        </div>
        <div class="order-actions">${orderActionButtons(order, isRestaurantOrder)}</div>
      </article>
    `;
  }).join("");
}

function renderAdminApplications() {
  const section = document.getElementById("adminDashboard");
  const list = document.getElementById("applicationList");
  section.hidden = !remoteMode || !currentUser || pendingApplications.length === 0;
  list.innerHTML = pendingApplications.map((restaurant) => `
    <article class="partner-listing">
      <div>
        <h3>${escapeHTML(restaurant.name)}</h3>
        <p>${escapeHTML(restaurant.neighborhood)} · ${escapeHTML(restaurant.category)}</p>
      </div>
      <div class="partner-actions">
        <button class="add-button review-application" data-id="${escapeHTML(restaurant.id)}" data-approve="true">Approve</button>
        <button class="remove-listing review-application" data-id="${escapeHTML(restaurant.id)}" data-approve="false">Reject</button>
      </div>
    </article>
  `).join("");
}

async function loadBackendData() {
  if (!remoteMode) return;
  try {
    const [restaurants, myRestaurants, orders, isAdmin] = await Promise.all([
      backend.loadRestaurants(),
      currentUser ? backend.loadMyRestaurants() : Promise.resolve([]),
      currentUser ? backend.loadMyOrders() : Promise.resolve([]),
      currentUser ? backend.isAdmin() : Promise.resolve(false)
    ]);
    remoteRestaurants = restaurants;
    myRemoteRestaurants = myRestaurants;
    myRemoteOrders = orders;
    pendingApplications = isAdmin ? await backend.loadPendingRestaurants() : [];
    renderRestaurants();
    renderPartnerListings();
    renderOrderDashboard();
    renderAdminApplications();
  } catch (error) {
    console.error("Could not load GO WaW online data:", error);
    showGridError("Please check your connection and try again.");
    showToast(error.message, true);
  }
}

function renderAccountState() {
  const authView = document.getElementById("authView");
  const accountView = document.getElementById("accountView");
  document.getElementById("passwordRecoveryView").hidden = !isPasswordRecovery;
  authView.hidden = Boolean(currentUser) || isPasswordRecovery;
  accountView.hidden = !currentUser || isPasswordRecovery;
  document.getElementById("accountButton").textContent = currentUser
    ? "My account"
    : "Sign in";

  if (currentUser) {
    document.getElementById("accountName").textContent =
      currentUser.user_metadata?.display_name || "Your GO WaW account";
    document.getElementById("accountEmail").textContent = currentUser.email || "";
  } else if (remoteMode) {
    document.getElementById("authNotice").textContent =
      "Create an account to order by cash on delivery, manage a restaurant, or track your orders.";
  } else {
    document.getElementById("authNotice").textContent =
      "Online sign-in is unavailable in demo mode. Set up Supabase to enable real accounts and shared orders.";
  }
}

function setAuthMode(mode) {
  const isSignup = mode === "signup";
  const fields = document.getElementById("signupFields");
  fields.hidden = !isSignup;
  fields.disabled = !isSignup;
  document.querySelectorAll(".auth-mode").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  document.getElementById("authTitle").textContent = isSignup
    ? "Join the GO WaW table"
    : "Welcome back";
  document.getElementById("authSubmit").textContent = isSignup
    ? "Create account"
    : "Sign in";
  document.querySelector('[name="password"]').autocomplete = isSignup
    ? "new-password"
    : "current-password";
  showMenuFormError("authError", "");
}

async function loadAccountDashboard() {
  if (!remoteMode || !currentUser) {
    renderOrderDashboard();
    return;
  }
  try {
    const [restaurants, orders, isAdmin] = await Promise.all([
      backend.loadMyRestaurants(),
      backend.loadMyOrders(),
      backend.isAdmin()
    ]);
    myRemoteRestaurants = restaurants;
    myRemoteOrders = orders;
    pendingApplications = isAdmin ? await backend.loadPendingRestaurants() : [];
    renderPartnerListings();
    renderOrderDashboard();
    renderAdminApplications();
  } catch (error) {
    console.error("Could not refresh the account dashboard:", error);
    showToast(error.message, true);
  }
}

function resetSearchAndRender() {
  currentCategory = "All";
  currentQuery = "";
  document.getElementById("searchInput").value = "";
  document.querySelectorAll(".category").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === "All");
  });
  renderRestaurants();
}

function openMenuEditor(restaurant) {
  editingRestaurantId = restaurant.id;
  document.getElementById("menuEditorTitle").textContent = restaurant.name;
  showMenuFormError("menuFormError", "");
  const container = document.getElementById("editMenuItems");
  container.replaceChildren();
  document.querySelector('#menuForm [name="deliveryFee"]').value = restaurant.delivery_fee ?? 0;
  restaurant.menuItems.forEach((item) => createMenuFormRow(container, item));
  menuModal.showModal();
}

function handleCheckout() {
  if (!remoteMode) {
    showToast("Demo checkout only—no order is sent and no payment is taken.", true);
    return;
  }
  if (!currentUser) {
    showToast("Sign in to place your cash-on-delivery order.", true);
    accountModal.showModal();
    return;
  }
  const form = document.getElementById("checkoutForm");
  form.reset();
  form.elements.namedItem("phone").value = currentUser.user_metadata?.phone || "";
  const quantities = new Map();
  for (const entry of cart) {
    const key = entry.item.id || entry.item.name;
    const existing = quantities.get(key);
    if (existing) existing.quantity += 1;
    else quantities.set(key, { item: entry.item, quantity: 1 });
  }
  const subtotal = cart.reduce((total, entry) => total + Number(entry.item.price), 0);
  const deliveryFee = Number(cart[0].restaurant.delivery_fee || 0);
  document.getElementById("checkoutOrderSummary").innerHTML = `
    <h3>${escapeHTML(cart[0].restaurant.name)}</h3>
    ${[...quantities.values()].map(({ item, quantity }) => `
      <div><span>${quantity} × ${escapeHTML(item.name)}</span><strong>${formatPrice(item.price * quantity)}</strong></div>
    `).join("")}
    <div><span>Food subtotal</span><strong>${formatPrice(subtotal)}</strong></div>
    <div><span>Delivery fee</span><strong>${formatPrice(deliveryFee)}</strong></div>
    <div class="checkout-order-total"><span>Total · cash on delivery</span><strong>${formatPrice(subtotal + deliveryFee)}</strong></div>
  `;
  closeCart();
  checkoutModal.showModal();
}

renderRestaurants();
renderPartnerListings();
renderAccountState();

if (remoteMode) {
  document.querySelector(".demo-notice").innerHTML =
    "<span>✳</span> Restaurant listings and menu prices are provided by approved partners. Checkout is cash on delivery.";
  document.querySelector(".site-footer > small").textContent =
    "GO WAW · CASH ON DELIVERY";
  document.querySelector("#partnerForm .form-note").textContent =
    "Restaurant applications are reviewed before your listing goes live. Keep your account password private.";
  document.querySelector("#partnerForm .form-submit").textContent =
    "Send restaurant application";
  void loadBackendData();
}

grid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-button");
  if (addButton) {
    const restaurant = allRestaurants().find((item) => item.id === addButton.dataset.restaurantId);
    const menuItem = restaurant?.menuItems[Number(addButton.dataset.menuIndex)];
    if (!restaurant || !menuItem) {
      window.alert("That menu item is no longer available. Refresh the listings and try again.");
      return;
    }
    if (cart.length && cart[0].restaurant.id !== restaurant.id) {
      showToast("Place or clear your current basket before ordering from another restaurant.", true);
      return;
    }
    cart.push({ restaurant, item: menuItem });
    updateCart();
    openCart();
  }

  const favorite = event.target.closest(".favorite");
  if (favorite) {
    favorite.classList.toggle("active");
    favorite.textContent = favorite.classList.contains("active") ? "♥" : "♡";
  }
});

document.getElementById("cartItems").addEventListener("click", (event) => {
  const remove = event.target.closest(".remove-item");
  if (remove) {
    cart.splice(Number(remove.dataset.index), 1);
    updateCart();
  }
});

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("backdrop").addEventListener("click", closeCart);
document.querySelector(".checkout-button").addEventListener("click", handleCheckout);
document.getElementById("closeCheckout").addEventListener("click", () => checkoutModal.close());

document.getElementById("checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity() || !cart.length) return;
  const submitButton = form.querySelector('[type="submit"]');
  submitButton.disabled = true;
  document.getElementById("checkoutError").textContent = "";
  try {
    const formData = new FormData(form);
    const quantities = new Map();
    for (const entry of cart) {
      quantities.set(entry.item.id, (quantities.get(entry.item.id) || 0) + 1);
    }
    const orderId = await backend.placeCashOrder({
      restaurantId: cart[0].restaurant.id,
      neighborhood: formData.get("neighborhood"),
      address: formData.get("address").trim(),
      phone: formData.get("phone").trim(),
      notes: formData.get("notes").trim(),
      items: [...quantities].map(([menuItemId, quantity]) => ({
        menu_item_id: menuItemId,
        quantity
      }))
    });
    cart.length = 0;
    updateCart();
    checkoutModal.close();
    showToast(`Order placed. Your order number is ${String(orderId).slice(0, 8)}.`);
    await loadAccountDashboard();
  } catch (error) {
    console.error("Could not place cash-on-delivery order:", error);
    document.getElementById("checkoutError").textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelectorAll(".category").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    currentCategory = button.dataset.category;
    renderRestaurants();
  });
});

document.getElementById("searchInput").addEventListener("input", (event) => {
  currentQuery = event.target.value.trim().toLowerCase();
  renderRestaurants();
});

document.getElementById("browseButton").addEventListener("click", () => {
  document.querySelector(".restaurant-section").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("locationButton").addEventListener("click", () => {
  document.getElementById("locationModal").showModal();
});

document.getElementById("saveAddress").addEventListener("click", (event) => {
  event.preventDefault();
  const address = document.getElementById("addressInput").value.trim();
  if (address) document.getElementById("deliveryAddress").textContent = address;
  document.getElementById("locationModal").close();
});

document.getElementById("nextRestaurants").addEventListener("click", () => {
  if (grid.firstElementChild) grid.appendChild(grid.firstElementChild);
});
document.getElementById("prevRestaurants").addEventListener("click", () => {
  if (grid.lastElementChild) grid.insertBefore(grid.lastElementChild, grid.firstElementChild);
});

document.getElementById("openPartnerForm").addEventListener("click", () => {
  document.getElementById("partnerForm").reset();
  document.getElementById("newMenuItems").replaceChildren();
  createMenuFormRow(document.getElementById("newMenuItems"));
  showMenuFormError("partnerFormError", "");
  partnerModal.showModal();
});

document.getElementById("closePartnerForm").addEventListener("click", () => partnerModal.close());
document.getElementById("addNewMenuItem").addEventListener("click", () => {
  createMenuFormRow(document.getElementById("newMenuItems"));
});

document.getElementById("partnerForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const menuItems = readMenuFormRows(document.getElementById("newMenuItems"));
  if (!menuItems.length || menuItems.some((item) => !item.name || !Number.isFinite(item.price) || item.price < 1)) {
    showMenuFormError("partnerFormError", "Add at least one menu item with a name and a valid price.");
    return;
  }

  const formData = new FormData(form);
  if (remoteMode) {
    if (!currentUser) {
      partnerModal.close();
      showToast("Create an account or sign in before applying as a restaurant.", true);
      accountModal.showModal();
      return;
    }
    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    try {
      await backend.applyRestaurant({
        name: formData.get("name").trim(),
        neighborhood: formData.get("neighborhood"),
        category: formData.get("category"),
        phone: formData.get("phone").trim(),
        deliveryFee: Number(formData.get("deliveryFee")),
        menuItems
      });
      partnerModal.close();
      showToast("Application sent. A GO WaW administrator must approve your restaurant before it appears.");
      await loadBackendData();
      document.getElementById("partnerManagement").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.error("Could not send restaurant application:", error);
      showMenuFormError("partnerFormError", error.message);
    } finally {
      submitButton.disabled = false;
    }
    return;
  }

  const restaurant = {
    id: `partner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: formData.get("name").trim(),
    neighborhood: formData.get("neighborhood"),
    category: formData.get("category"),
    phone: formData.get("phone").trim(),
    delivery_fee: Number(formData.get("deliveryFee")),
    image: restaurantImages[formData.get("category")] || restaurantImages.Other,
    menuItems
  };
  const nextRestaurants = [restaurant, ...registeredRestaurants];
  if (!savePartnerRestaurants(nextRestaurants)) return;

  partnerModal.close();
  renderPartnerListings();
  resetSearchAndRender();
  document.querySelector(".restaurant-section").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("partnerList").addEventListener("click", (event) => {
  const editButton = event.target.closest(".edit-menu");
  if (editButton) {
    const restaurants = remoteMode ? myRemoteRestaurants : registeredRestaurants;
    const restaurant = restaurants.find((item) => item.id === editButton.dataset.id);
    if (restaurant) openMenuEditor(restaurant);
    return;
  }

  const removeButton = event.target.closest(".remove-listing");
  if (removeButton && window.confirm("Remove this saved demo listing from this browser?")) {
    const nextRestaurants = registeredRestaurants.filter((item) => item.id !== removeButton.dataset.id);
    if (savePartnerRestaurants(nextRestaurants)) {
      renderPartnerListings();
      renderRestaurants();
    }
  }
});

document.getElementById("orderList").addEventListener("click", async (event) => {
  const statusButton = event.target.closest("[data-order-id][data-next-status]");
  if (!statusButton) return;
  statusButton.disabled = true;
  try {
    await backend.updateOrderStatus(statusButton.dataset.orderId, statusButton.dataset.nextStatus);
    showToast(`Order updated: ${statusButton.dataset.nextStatus}.`);
    await loadAccountDashboard();
  } catch (error) {
    console.error("Could not update order status:", error);
    showToast(error.message, true);
    statusButton.disabled = false;
  }
});

document.getElementById("applicationList").addEventListener("click", async (event) => {
  const reviewButton = event.target.closest(".review-application");
  if (!reviewButton) return;
  reviewButton.disabled = true;
  try {
    await backend.reviewRestaurantApplication(
      reviewButton.dataset.id,
      reviewButton.dataset.approve === "true"
    );
    showToast(reviewButton.dataset.approve === "true"
      ? "Restaurant approved."
      : "Restaurant application rejected.");
    await loadBackendData();
  } catch (error) {
    console.error("Could not review restaurant application:", error);
    showToast(error.message, true);
    reviewButton.disabled = false;
  }
});

document.getElementById("refreshOrders").addEventListener("click", loadAccountDashboard);

document.getElementById("accountButton").addEventListener("click", () => {
  renderAccountState();
  accountModal.showModal();
});
document.getElementById("closeAccountModal").addEventListener("click", () => accountModal.close());
document.querySelectorAll(".auth-mode").forEach((button) => {
  button.addEventListener("click", () => setAuthMode(button.dataset.mode));
});

document.getElementById("authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  if (!remoteMode) {
    showMenuFormError("authError", "Online accounts aren’t configured yet. Demo browsing still works.");
    return;
  }

  const submitButton = document.getElementById("authSubmit");
  const isSignup = !document.getElementById("signupFields").disabled;
  const formData = new FormData(form);
  submitButton.disabled = true;
  showMenuFormError("authError", "");

  try {
    const result = isSignup
      ? await backend.signUp({
        email: formData.get("email").trim(),
        password: formData.get("password"),
        displayName: formData.get("displayName").trim(),
        phone: formData.get("phone").trim(),
        accountType: formData.get("accountType")
      })
      : await backend.signIn({
        email: formData.get("email").trim(),
        password: formData.get("password")
      });

    if (isSignup && !result.session) {
      document.getElementById("authNotice").textContent =
        "Check your email and confirm the address before signing in.";
      return;
    }

    accountModal.close();
    showToast(isSignup ? "Your account is ready." : "You’re signed in.");
  } catch (error) {
    console.error("Could not authenticate GO WaW account:", error);
    showMenuFormError("authError", error.message);
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById("forgotPasswordButton").addEventListener("click", async () => {
  const emailInput = document.querySelector('#authForm [name="email"]');
  if (!remoteMode) {
    showMenuFormError("authError", "Password recovery is available after GO WaW’s backend is configured.");
    return;
  }
  if (!emailInput.reportValidity()) return;

  const button = document.getElementById("forgotPasswordButton");
  button.disabled = true;
  showMenuFormError("authError", "");
  try {
    await backend.sendPasswordReset(emailInput.value.trim());
    document.getElementById("authNotice").textContent =
      "If that address has a GO WaW account, a password reset link is on its way.";
  } catch (error) {
    console.error("Could not request a password reset:", error);
    showMenuFormError("authError", error.message);
  } finally {
    button.disabled = false;
  }
});

document.getElementById("passwordRecoveryForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const password = formData.get("newPassword");
  if (password !== formData.get("confirmPassword")) {
    showMenuFormError("passwordRecoveryError", "Those passwords do not match.");
    return;
  }
  const submitButton = form.querySelector('[type="submit"]');
  submitButton.disabled = true;
  showMenuFormError("passwordRecoveryError", "");
  try {
    await backend.updatePassword(password);
    isPasswordRecovery = false;
    backend.clearSession();
    renderAccountState();
    accountModal.close();
    showToast("Password updated. Sign in with your new password.");
  } catch (error) {
    console.error("Could not update the account password:", error);
    showMenuFormError("passwordRecoveryError", error.message);
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById("accountOrdersButton").addEventListener("click", () => {
  accountModal.close();
  void loadAccountDashboard();
  document.getElementById("orderDashboard").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("signOutButton").addEventListener("click", async () => {
  try {
    await backend.signOut();
    accountModal.close();
    showToast("You’re signed out.");
  } catch (error) {
    console.error("Could not finish signing out:", error);
    showToast(error.message, true);
  }
});

document.getElementById("deleteAccountButton").addEventListener("click", async () => {
  if (!window.confirm("Permanently delete your GO WaW account and personal details? This cannot be undone.")) return;
  const button = document.getElementById("deleteAccountButton");
  button.disabled = true;
  try {
    await backend.deleteAccount();
    backend.clearSession();
    accountModal.close();
    showToast("Your account is deleted. Order delivery details have been anonymized.");
  } catch (error) {
    console.error("Could not delete GO WaW account:", error);
    showToast(error.message, true);
  } finally {
    button.disabled = false;
  }
});

window.addEventListener("gowaw-auth-change", async (event) => {
  currentUser = event.detail?.user || null;
  renderAccountState();
  if (!currentUser) {
    myRemoteRestaurants = [];
    myRemoteOrders = [];
    pendingApplications = [];
    renderPartnerListings();
    renderOrderDashboard();
    renderAdminApplications();
  }
  await loadBackendData();
});

let orderRefreshTimer;
function scheduleOrderRefresh() {
  window.clearInterval(orderRefreshTimer);
  if (remoteMode && currentUser) {
    orderRefreshTimer = window.setInterval(() => {
      if (!document.hidden) void loadAccountDashboard();
    }, 30000);
  }
}
window.addEventListener("gowaw-auth-change", scheduleOrderRefresh);
scheduleOrderRefresh();

setAuthMode("signin");
if (backend.hasRecoveryLink()) {
  isPasswordRecovery = true;
  renderAccountState();
  accountModal.showModal();
  backend.getCurrentUser().then((user) => {
    currentUser = user;
    renderAccountState();
  }).catch((error) => {
    console.error("Could not verify the password reset link:", error);
    isPasswordRecovery = false;
    renderAccountState();
    showToast(error.message, true);
  });
}

document.getElementById("closeMenuEditor").addEventListener("click", () => menuModal.close());
document.getElementById("addEditMenuItem").addEventListener("click", () => {
  createMenuFormRow(document.getElementById("editMenuItems"));
});

document.getElementById("menuForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const menuItems = readMenuFormRows(document.getElementById("editMenuItems"));
  if (!menuItems.length || menuItems.length > 50) {
    showMenuFormError("menuFormError", "A menu must contain between 1 and 50 items.");
    return;
  }
  if (menuItems.some((item) => !item.name || !Number.isFinite(item.price) || item.price < 1)) {
    showMenuFormError("menuFormError", "Keep at least one menu item and give each item a name and valid price.");
    return;
  }

  const deliveryFee = Number(new FormData(form).get("deliveryFee"));
  if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
    showMenuFormError("menuFormError", "Enter a valid delivery fee.");
    return;
  }

  if (remoteMode) {
    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    try {
      await backend.replaceRestaurantMenu(editingRestaurantId, deliveryFee, menuItems);
      menuModal.close();
      showToast("Menu updated.");
      await loadBackendData();
    } catch (error) {
      console.error("Could not update restaurant menu:", error);
      showMenuFormError("menuFormError", error.message);
    } finally {
      submitButton.disabled = false;
    }
    return;
  }

  const nextRestaurants = registeredRestaurants.map((restaurant) =>
    restaurant.id === editingRestaurantId ? { ...restaurant, delivery_fee: deliveryFee, menuItems } : restaurant
  );
  if (savePartnerRestaurants(nextRestaurants)) {
    menuModal.close();
    renderPartnerListings();
    renderRestaurants();
  }
});

let installPrompt;
const installButton = document.getElementById("installButton");
const installModal = document.getElementById("installModal");
const installHelp = document.getElementById("installHelp");

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) {
    installHelp.textContent = /iPhone|iPad|iPod/.test(navigator.userAgent)
      ? "In Safari, tap Share, then choose Add to Home Screen."
      : "Open your browser’s menu and choose Install app or Add to Home Screen.";
    installModal.showModal();
    return;
  }

  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
});

window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}
