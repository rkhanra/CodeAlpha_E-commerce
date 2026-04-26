const API = "http://localhost:5000/api";

let allProducts = [];

/* =========================
   AUTH
========================= */
function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  return JSON.parse(localStorage.getItem("user"));
}

function isLoggedIn() {
  return !!getToken();
}

function logout() {
  localStorage.clear();
  window.location = "login.html";
}

/* =========================
   NAVBAR
========================= */
function showUser() {
  const el = document.getElementById("user");
  if (!el) return;

  const user = getUser();

  if (user && isLoggedIn()) {
    el.innerHTML = `
      👤 ${user.name}
      <a href="cart.html">🛒 Cart</a>
      <a href="orders.html">📦 Orders</a>
      <button onclick="logout()">Logout</button>
    `;
  } else {
    el.innerHTML = `
      <a href="login.html">Login</a>
      <a href="register.html">Register</a>
    `;
  }
}

/* =========================
   LOAD PRODUCTS
========================= */
async function loadProducts() {
  const container = document.getElementById("products");
  if (!container) return;

  container.innerHTML = "<h2>Loading...</h2>";

  try {
    const res = await fetch(`${API}/products`);
    const data = await res.json();

    if (!Array.isArray(data)) {
      container.innerHTML = "<h2>Error loading products</h2>";
      return;
    }

    allProducts = data;
    displayProducts(allProducts);

  } catch (err) {
    console.error(err);
    container.innerHTML = "<h2>Server error</h2>";
  }
}

/* =========================
   DISPLAY PRODUCTS
========================= */
function displayProducts(products) {
  const container = document.getElementById("products");
  if (!container) return;

  if (!products.length) {
    container.innerHTML = "<h2>No products found</h2>";
    return;
  }

  container.innerHTML = products.map(p => {
    const price = p.price - (p.price * (p.discount || 0) / 100);

    return `
      <div class="card">
        <img src="${p.image}">
        <h3>${p.name}</h3>
        <p>${p.category || "General"}</p>

        <p>
          ₹${price}
          <span style="text-decoration:line-through;color:gray;">
            ₹${p.price}
          </span>
        </p>

        <p>⭐ ${p.rating || 0}</p>

        <button onclick="viewProduct('${p._id}')">View</button>
      </div>
    `;
  }).join("");
}

/* =========================
   FILTER + SEARCH
========================= */
function filterProducts() {
  const category = document.getElementById("filter")?.value || "all";
  const search = document.getElementById("search")?.value.toLowerCase() || "";

  let filtered = [...allProducts];

  if (category !== "all") {
    filtered = filtered.filter(
      p => p.category && p.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (search) {
    filtered = filtered.filter(
      p => p.name.toLowerCase().includes(search)
    );
  }

  displayProducts(filtered);
}

function searchProducts() {
  filterProducts();
}

/* =========================
   VIEW PRODUCT
========================= */
function viewProduct(id) {
  localStorage.setItem("productId", id);
  window.location = "product.html";
}

/* =========================
   PRODUCT DETAIL
========================= */
async function loadProductDetail() {
  const nameEl = document.getElementById("name");
  if (!nameEl) return;

  const id = localStorage.getItem("productId");

  if (!id) {
    nameEl.innerText = "No product selected";
    return;
  }

  try {
    const res = await fetch(`${API}/products`);
    const data = await res.json();

    const p = data.find(x => x._id === id);

    if (!p) {
      nameEl.innerText = "Product not found";
      return;
    }

    const price = p.price - (p.price * (p.discount || 0) / 100);

    document.getElementById("name").innerText = p.name;
    document.getElementById("image").src = p.image;
    document.getElementById("desc").innerText = p.description;

    document.getElementById("price").innerHTML = `
      ₹${price}
      <span style="text-decoration:line-through;">₹${p.price}</span>
    `;

    const extra = document.getElementById("extra");
    if (extra) {
      extra.innerHTML = `
        Category: ${p.category || "N/A"}<br>
        Rating: ⭐ ${p.rating || 0}<br>
        Stock: ${p.stock || 0}
      `;
    }

  } catch (err) {
    console.error(err);
    nameEl.innerText = "Error loading product";
  }
}

/* =========================
   CART
========================= */
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart() {
  if (!isLoggedIn()) {
    alert("Please login first");
    window.location = "login.html";
    return;
  }

  const id = localStorage.getItem("productId");
  let cart = getCart();

  const item = cart.find(i => i.id === id);

  if (item) item.qty++;
  else cart.push({ id, qty: 1 });

  saveCart(cart);
  alert("Added to cart");
}

async function loadCart() {
  const container = document.getElementById("cart");
  if (!container) return;

  if (!isLoggedIn()) {
    container.innerHTML = "Please login";
    return;
  }

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = "<h2>Cart is empty</h2>";
    return;
  }

  const res = await fetch(`${API}/products`);
  const products = await res.json();

  let total = 0;

  container.innerHTML = cart.map(item => {
    const p = products.find(x => x._id === item.id);
    if (!p) return "";

    const price = p.price;
    total += price * item.qty;

    return `
      <div class="card">
        <h3>${p.name}</h3>
        <p>Qty: ${item.qty}</p>
        <p>₹${price}</p>
        <button onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    `;
  }).join("") + `
    <h2>Total: ₹${total}</h2>
    <button onclick="checkout()">Checkout</button>
  `;
}

function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  loadCart();
}

/* =========================
   CHECKOUT
========================= */
async function checkout() {
  if (!isLoggedIn()) return;

  const cart = getCart();

  if (!cart.length) {
    alert("Cart empty");
    return;
  }

  await fetch(`${API}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": getToken()
    },
    body: JSON.stringify({
      items: cart.map(i => ({
        productId: i.id,
        qty: i.qty
      }))
    })
  });

  localStorage.removeItem("cart");
  alert("Order placed successfully");
  window.location = "orders.html";
}

/* =========================
   ORDERS
========================= */
async function loadOrders() {
  const container = document.getElementById("orders");
  if (!container) return;

  if (!isLoggedIn()) {
    container.innerHTML = "Please login";
    return;
  }

  const res = await fetch(`${API}/orders/my`, {
    headers: { Authorization: getToken() }
  });

  const orders = await res.json();

  if (!orders.length) {
    container.innerHTML = "<h2>No orders yet</h2>";
    return;
  }

  container.innerHTML = orders.map(o => `
    <div class="card">
      <h3>Order ID: ${o._id}</h3>
      <p>${new Date(o.date).toLocaleString()}</p>
      <p>Items: ${o.items.length}</p>
    </div>
  `).join("");
}

/* =========================
   LOGIN
========================= */
async function login() {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    window.location = "index.html";
  } else {
    alert(data.msg || "Login failed");
  }
}

/* =========================
   REGISTER
========================= */
async function register() {
  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });

  const data = await res.json();
  alert(data.msg || "Registered");
  window.location = "login.html";
}

/* =========================
   INIT
========================= */
window.onload = () => {
  showUser();
  loadProducts();
  loadProductDetail();
  loadCart();
  loadOrders();
};