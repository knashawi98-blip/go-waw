const sampleRestaurants = [
  {
    id: "sample-pasta",
    name: "Pasta Club (sample)",
    category: "Italian",
    neighborhood: "Sample listing",
    rating: "4.9",
    time: "20–30 min",
    fee: "Demo",
    image: "./assets/pasta.svg",
    menuItems: [{ name: "Signature pasta", price: 65000 }],
    sample: true
  },
  {
    id: "sample-burger",
    name: "Sunny Burger (sample)",
    category: "Burgers",
    neighborhood: "Sample listing",
    rating: "4.8",
    time: "15–25 min",
    fee: "Demo",
    image: "./assets/burger.svg",
    menuItems: [{ name: "Classic burger", price: 55000 }],
    sample: true
  },
  {
    id: "sample-bowl",
    name: "Green Bowl (sample)",
    category: "Healthy",
    neighborhood: "Sample listing",
    rating: "4.7",
    time: "25–35 min",
    fee: "Demo",
    image: "./assets/bowl.svg",
    menuItems: [{ name: "Garden bowl", price: 48000 }],
    sample: true
  },
  {
    id: "sample-nori",
    name: "Nori Kitchen (sample)",
    category: "Asian",
    neighborhood: "Sample listing",
    rating: "4.9",
    time: "20–30 min",
    fee: "Demo",
    image: "./assets/sushi.svg",
    menuItems: [{ name: "Sushi set", price: 72000 }],
    sample: true
  },
  {
    id: "sample-pizza",
    name: "Pine & Stone (sample)",
    category: "Pizza",
    neighborhood: "Sample listing",
    rating: "4.6",
    time: "25–40 min",
    fee: "Demo",
    image: "./assets/pizza.svg",
    menuItems: [{ name: "House pizza", price: 60000 }],
    sample: true
  },
  {
    id: "sample-tacos",
    name: "Casa Lime (sample)",
    category: "Mexican",
    neighborhood: "Sample listing",
    rating: "4.8",
    time: "20–35 min",
    fee: "Demo",
    image: "./assets/tacos.svg",
    menuItems: [{ name: "Street tacos", price: 52000 }],
    sample: true
  }
];

const STORAGE_KEY = "go-waw-damascus-partners-v1";
const restaurantImages = {
  Arabic: "./assets/pasta.svg",
  Asian: "./assets/sushi.svg",
  Burgers: "./assets/burger.svg",
  Dessert: "./assets/tacos.svg",
  Healthy: "./assets/bowl.svg",
  Italian: "./assets/pasta.svg",
  Mexican: "./assets/tacos.svg",
  Pizza: "./assets/pizza.svg",
  Other: "./assets/pasta.svg"
};
const cart = [];
const grid = document.getElementById("restaurantGrid");
const partnerModal = document.getElementById("partnerModal");
const menuModal = document.getElementById("menuModal");
let currentCategory = "All";
let currentQuery = "";
let editingRestaurantId = null;
let registeredRestaurants = loadPartnerRestaurants();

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

  grid.innerHTML = restaurants.map((restaurant) => `
    <article class="restaurant-card">
      <div class="card-image">
      <img src="${restaurantImage(restaurant)}" alt="${escapeHTML(restaurant.name)}" />
        <span class="delivery-tag">${restaurant.sample ? "DEMO" : escapeHTML(restaurant.neighborhood)}</span>
        <button class="favorite" aria-label="Favorite ${escapeHTML(restaurant.name)}">♡</button>
      </div>
      <div class="card-info">
        <div class="card-title-row">
          <h3>${escapeHTML(restaurant.name)}</h3>
          ${restaurant.sample ? "" : '<span class="partner-tag">PARTNER</span>'}
        </div>
        <p class="card-meta">${escapeHTML(restaurant.category)} · ${escapeHTML(restaurant.neighborhood)}</p>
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
  document.getElementById("subtotal").textContent = formatPrice(subtotal);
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
  section.hidden = registeredRestaurants.length === 0;
  list.innerHTML = registeredRestaurants.map((restaurant) => `
    <article class="partner-listing">
      <div>
        <h3>${escapeHTML(restaurant.name)}</h3>
        <p>${escapeHTML(restaurant.neighborhood)} · ${escapeHTML(restaurant.category)} · ${restaurant.menuItems.length} menu item${restaurant.menuItems.length === 1 ? "" : "s"}</p>
      </div>
      <div class="partner-actions">
        <button class="add-button edit-menu" data-id="${escapeHTML(restaurant.id)}">Edit menu</button>
        <button class="remove-listing" data-id="${escapeHTML(restaurant.id)}">Remove</button>
      </div>
    </article>
  `).join("");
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
  restaurant.menuItems.forEach((item) => createMenuFormRow(container, item));
  menuModal.showModal();
}

function handleCheckout() {
  window.alert("Checkout is a demo only. It does not send an order or take payment.");
}

renderRestaurants();
renderPartnerListings();

grid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-button");
  if (addButton) {
    const restaurant = allRestaurants().find((item) => item.id === addButton.dataset.restaurantId);
    const menuItem = restaurant?.menuItems[Number(addButton.dataset.menuIndex)];
    if (!restaurant || !menuItem) {
      window.alert("That menu item is no longer available. Refresh the listings and try again.");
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

document.getElementById("partnerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const menuItems = readMenuFormRows(document.getElementById("newMenuItems"));
  if (!menuItems.length || menuItems.some((item) => !item.name || !Number.isFinite(item.price) || item.price < 1)) {
    showMenuFormError("partnerFormError", "Add at least one menu item with a name and a valid price.");
    return;
  }

  const formData = new FormData(form);
  const restaurant = {
    id: `partner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: formData.get("name").trim(),
    neighborhood: formData.get("neighborhood"),
    category: formData.get("category"),
    phone: formData.get("phone").trim(),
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
    const restaurant = registeredRestaurants.find((item) => item.id === editButton.dataset.id);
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

document.getElementById("closeMenuEditor").addEventListener("click", () => menuModal.close());
document.getElementById("addEditMenuItem").addEventListener("click", () => {
  createMenuFormRow(document.getElementById("editMenuItems"));
});

document.getElementById("menuForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const menuItems = readMenuFormRows(document.getElementById("editMenuItems"));
  if (!menuItems.length || menuItems.some((item) => !item.name || !Number.isFinite(item.price) || item.price < 1)) {
    showMenuFormError("menuFormError", "Keep at least one menu item and give each item a name and valid price.");
    return;
  }

  const nextRestaurants = registeredRestaurants.map((restaurant) =>
    restaurant.id === editingRestaurantId ? { ...restaurant, menuItems } : restaurant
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
