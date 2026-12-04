// Local Thrissur partner shops with realistic coordinates & surplus deals
const shopsData = [
  {
    id: 1,
    shopName: "Olea Patisserie & Cafe",
    area: "Kuriachira, Thrissur",
    lat: 10.5065,
    lng: 76.2248,
    distanceKm: 1.8,
    rating: 4.9,
    category: "Bakery",
    bagTitle: "Evening Patisserie Surprise Box",
    description: "Assorted butter croissants, sourdough loaves, and fruit tarts baked fresh this morning.",
    originalPrice: 450,
    rescuePrice: 149,
    bagsLeft: 2,
    pickupWindow: "8:30 PM – 9:30 PM",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    shopName: "Loaves & Muffins",
    area: "East Fort, Thrissur",
    lat: 10.5218,
    lng: 76.2202,
    distanceKm: 1.4,
    rating: 4.7,
    category: "Bakery",
    bagTitle: "Artisan Bread & Muffin Saver",
    description: "Chocolate muffins, multigrain loaves, and savory chicken puffs from today's batch.",
    originalPrice: 340,
    rescuePrice: 119,
    bagsLeft: 4,
    pickupWindow: "8:00 PM – 9:15 PM",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    shopName: "Malabar Spice Kitchen",
    area: "Round South, Thrissur",
    lat: 10.5241,
    lng: 76.2144,
    distanceKm: 1.1,
    rating: 4.8,
    category: "Meals",
    bagTitle: "Malabar Dinner Feast Box",
    description: "2 portions of Malabar dum biryani or ghee rice with curry, salad, and pickle.",
    originalPrice: 380,
    rescuePrice: 129,
    bagsLeft: 3,
    pickupWindow: "9:00 PM – 10:00 PM",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 4,
    shopName: "The Lillys Café",
    area: "Patturaikkal, Thrissur",
    lat: 10.5335,
    lng: 76.2131,
    distanceKm: 2.3,
    rating: 4.6,
    category: "Cafe",
    bagTitle: "Café Sandwich & Brownie Pack",
    description: "Grilled pesto sandwiches, walnut brownies, and cold-pressed juice.",
    originalPrice: 400,
    rescuePrice: 139,
    bagsLeft: 5,
    pickupWindow: "8:30 PM – 9:30 PM",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 5,
    shopName: "PVS Mango Bakers",
    area: "Mannuthy, Thrissur",
    lat: 10.5349,
    lng: 76.2621,
    distanceKm: 5.4,
    rating: 4.7,
    category: "Bakery",
    bagTitle: "Kerala Snacks & Pastry Bundle",
    description: "Cutlets, banana puffs, tea cakes, and fresh cream pastries packed fresh before close.",
    originalPrice: 300,
    rescuePrice: 99,
    bagsLeft: 6,
    pickupWindow: "8:15 PM – 9:15 PM",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 6,
    shopName: "Haritha Organic Farm Store",
    area: "Ayyanthole, Thrissur",
    lat: 10.5255,
    lng: 76.1912,
    distanceKm: 3.2,
    rating: 4.8,
    category: "Groceries",
    bagTitle: "Farm-Fresh Produce Rescue Crate",
    description: "3 kg mix of seasonal Kerala vegetables, nendran bananas, and leafy greens.",
    originalPrice: 280,
    rescuePrice: 95,
    bagsLeft: 4,
    pickupWindow: "7:30 PM – 8:45 PM",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"
  }
];

let cart = [];
let activeCategory = "all";
let fulfillmentMode = "delivery";

const shopsGrid = document.getElementById("shopsGrid");
const searchInput = document.getElementById("searchInput");
const distanceFilter = document.getElementById("distanceFilter");
const sortSelect = document.getElementById("sortSelect");
const resultsSubtitle = document.getElementById("resultsSubtitle");

// Haversine distance calculator in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

// Live GPS Location Detection
document.getElementById("detectLocationBtn").addEventListener("click", () => {
  const locText = document.getElementById("locationText");
  if (!navigator.geolocation) {
    showToast("Geolocation is not supported by your browser.");
    return;
  }

  locText.textContent = "Locating...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      shopsData.forEach((shop) => {
        shop.distanceKm = calculateDistance(latitude, longitude, shop.lat, shop.lng);
      });
      locText.textContent = `Live GPS (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
      renderShops();
      showToast("Updated shop distances based on your live location!");
    },
    () => {
      locText.textContent = "Thrissur Central, Kerala";
      showToast("Location permission denied. Using Thrissur Central default.");
    }
  );
});

// Render Shop Cards
function renderShops() {
  const query = searchInput.value.trim().toLowerCase();
  const maxDist = distanceFilter.value;
  const sortBy = sortSelect.value;

  let filtered = shopsData.filter((shop) => {
    const matchesCategory = activeCategory === "all" || shop.category === activeCategory;
    const matchesSearch =
      shop.shopName.toLowerCase().includes(query) ||
      shop.bagTitle.toLowerCase().includes(query) ||
      shop.area.toLowerCase().includes(query) ||
      shop.description.toLowerCase().includes(query);
    const matchesDist = maxDist === "all" || shop.distanceKm <= Number(maxDist);
    return matchesCategory && matchesSearch && matchesDist;
  });

  if (sortBy === "distance") {
    filtered.sort((a, b) => a.distanceKm - b.distanceKm);
  } else if (sortBy === "price") {
    filtered.sort((a, b) => a.rescuePrice - b.rescuePrice);
  } else if (sortBy === "discount") {
    filtered.sort(
      (a, b) =>
        (b.originalPrice - b.rescuePrice) / b.originalPrice -
        (a.originalPrice - a.rescuePrice) / a.originalPrice
    );
  }

  resultsSubtitle.textContent = `Showing ${filtered.length} verified partner kitchen${
    filtered.length === 1 ? "" : "s"
  } near you`;

  if (filtered.length === 0) {
    shopsGrid.innerHTML = `<p class="empty-msg">No surplus bags match your filters right now. Try expanding your distance!</p>`;
    return;
  }

  shopsGrid.innerHTML = filtered
    .map((shop) => {
      const discountPct = Math.round(
        ((shop.originalPrice - shop.rescuePrice) / shop.originalPrice) * 100
      );
      return `
        <article class="shop-card">
          <div class="card-media">
            <span class="discount-badge">${discountPct}% OFF</span>
            <span class="stock-badge">${shop.bagsLeft > 0 ? `${shop.bagsLeft} left` : "Sold Out"}</span>
            <img src="${shop.image}" alt="${shop.bagTitle}" loading="lazy" />
          </div>
          <div class="card-body">
            <div class="shop-meta">
              <span>${shop.shopName} • ${shop.distanceKm} km</span>
              <span>★ ${shop.rating}</span>
            </div>
            <h3>${shop.bagTitle}</h3>
            <p class="bag-desc">${shop.description}</p>
            <div class="card-footer">
              <div>
                <span class="old-price">₹${shop.originalPrice}</span>
                <span class="new-price">₹${shop.rescuePrice}</span>
              </div>
              <button
                type="button"
                class="btn-primary"
                onclick="addToCart(${shop.id})"
                ${shop.bagsLeft === 0 ? "disabled" : ""}
              >
                ${shop.bagsLeft === 0 ? "Rescued" : "+ Rescue Bag"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Cart Management
function addToCart(shopId) {
  const shop = shopsData.find((s) => s.id === shopId);
  if (!shop || shop.bagsLeft <= 0) return;

  const existing = cart.find((item) => item.id === shopId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...shop, qty: 1 });
  }

  shop.bagsLeft -= 1;
  updateCartUI();
  renderShops();
  showToast(`Added "${shop.bagTitle}" to your Rescue Bag`);
}

function updateQty(shopId, delta) {
  const index = cart.findIndex((item) => item.id === shopId);
  if (index === -1) return;

  const shop = shopsData.find((s) => s.id === shopId);
  if (delta > 0 && shop.bagsLeft <= 0) {
    showToast("No more surplus bags available from this shop.");
    return;
  }

  cart[index].qty += delta;
  shop.bagsLeft -= delta;

  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  updateCartUI();
  renderShops();
}

function updateCartUI() {
  const cartItemsEl = document.getElementById("cartItems");
  const cartCountEl = document.getElementById("cartCount");
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="empty-msg">Your rescue bag is empty. Claim a surplus box before closing!</p>`;
  } else {
    cartItemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <div>
            <h4>${item.bagTitle}</h4>
            <span>${item.shopName} • ₹${item.rescuePrice} each</span>
          </div>
          <div class="qty-controls">
            <button type="button" onclick="updateQty(${item.id}, -1)">−</button>
            <strong>${item.qty}</strong>
            <button type="button" onclick="updateQty(${item.id}, 1)">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  const originalSum = cart.reduce((sum, item) => sum + item.originalPrice * item.qty, 0);
  const rescueSum = cart.reduce((sum, item) => sum + item.rescuePrice * item.qty, 0);
  const fee = cart.length > 0 && fulfillmentMode === "delivery" ? 20 : 0;

  document.getElementById("originalTotal").textContent = `₹${originalSum}`;
  document.getElementById("savingsTotal").textContent = `-₹${originalSum - rescueSum}`;
  document.getElementById("deliveryFee").textContent = fee === 0 ? "Free" : `₹${fee}`;
  document.getElementById("finalTotal").textContent = `₹${rescueSum + fee}`;
}

// Drawer & Filter Listeners
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");

function toggleDrawer(open) {
  cartDrawer.classList.toggle("open", open);
  drawerBackdrop.classList.toggle("open", open);
  cartDrawer.setAttribute("aria-hidden", String(!open));
}

document.getElementById("openCartBtn").addEventListener("click", () => toggleDrawer(true));
document.getElementById("closeCartBtn").addEventListener("click", () => toggleDrawer(false));
drawerBackdrop.addEventListener("click", () => toggleDrawer(false));

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeCategory = tab.dataset.category;
    renderShops();
  });
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    fulfillmentMode = btn.dataset.mode;
    document.getElementById("fulfillmentLabel").textContent =
      fulfillmentMode === "delivery" ? "Eco Rider Fee" : "Self Pickup";
    updateCartUI();
  });
});

searchInput.addEventListener("input", renderShops);
distanceFilter.addEventListener("change", renderShops);
sortSelect.addEventListener("change", renderShops);

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Add at least one surplus bag before checking out.");
    return;
  }
  const rescuedBags = cart.reduce((sum, item) => sum + item.qty, 0);
  const currentCo2 = parseFloat(document.getElementById("co2Saved").textContent);
  document.getElementById("co2Saved").textContent = `${(currentCo2 + rescuedBags * 1.2).toFixed(
    1
  )} kg CO₂ saved`;

  cart = [];
  updateCartUI();
  toggleDrawer(false);
  showToast("Order confirmed! Your surplus rescue code is #GB-8492.");
});

// Countdown Timer for Evening Rescue Window
let secondsRemaining = 6138;
setInterval(() => {
  if (secondsRemaining > 0) secondsRemaining--;
  const hrs = String(Math.floor(secondsRemaining / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsRemaining % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsRemaining % 60).padStart(2, "0");
  document.getElementById("countdownTimer").textContent = `${hrs}:${mins}:${secs}`;
}, 1000);

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3000);
}

// Initial Render
renderShops();
