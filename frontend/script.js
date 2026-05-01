const API = "http://localhost:5000/api";

/* STATE */
let allProducts = [];
let filteredProducts = [];

/* AUTH */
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
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location = "login.html";
}

/*  NAVBAR  */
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

/*   PRODUCTS  */
async function loadProducts() {
  const container = document.getElementById("products");
  if (!container) return;

  container.innerHTML = "<h2>Loading...</h2>";

  try {
    const res = await fetch(`${API}/products`);
    const data = await res.json();

    allProducts = Array.isArray(data) ? data : [];
    filteredProducts = [...allProducts];

    renderProducts(filteredProducts);
  } catch (err) {
    console.error(err);
    container.innerHTML = "<h2>Server error</h2>";
  }
}

function renderProducts(products) {
  const container = document.getElementById("products");
  if (!container) return;

  if (!products.length) {
    container.innerHTML = "<h2>No products found</h2>";
    return;
  }

  container.innerHTML = products
    .map((p) => {
      const price = p.price - (p.price * (p.discount || 0)) / 100;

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
    })
    .join("");
}

/*  VIEW PRODUCT */
function viewProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

/*    FILTER + SEARCH  */
function filterProducts() {
  const category = document.getElementById("filter")?.value || "all";
  const search = document.getElementById("search")?.value.toLowerCase() || "";

  filteredProducts = allProducts.filter((p) => {
    const matchCategory =
      category === "all" ||
      p.category?.toLowerCase() === category.toLowerCase();

    const matchSearch = p.name.toLowerCase().includes(search);

    return matchCategory && matchSearch;
  });

  renderProducts(filteredProducts);
}

function searchProducts() {
  filterProducts();
}

/* PRODUCT DETAIL */
async function loadProductDetail() {
  const nameEl = document.getElementById("name");
  const imgEl = document.getElementById("image");
  const descEl = document.getElementById("desc");
  const priceEl = document.getElementById("price");
  const extraEl = document.getElementById("extra");

  if (!nameEl) return;

  // GET ID FROM URL
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  console.log("Product ID from URL:", id);

  if (!id) {
    nameEl.innerText = "No product selected";
    return;
  }

  try {
    const res = await fetch(`${API}/products`);

    if (!res.ok) {
      throw new Error("API failed");
    }

    const data = await res.json();

    console.log("Products loaded:", data.length);

    const product = data.find((p) => p._id === id);

    if (!product) {
      nameEl.innerText = "Product not found";
      return;
    }

    const finalPrice =
      product.price - (product.price * (product.discount || 0)) / 100;

    nameEl.innerText = product.name;
    imgEl.src = product.image;
    descEl.innerText = product.description || "No description available";

    priceEl.innerHTML = `
      ₹${finalPrice}
      <span style="text-decoration:line-through;color:gray;">
        ₹${product.price}
      </span>
    `;

    extraEl.innerHTML = `
      Category: ${product.category || "N/A"}<br>
      Rating: ⭐ ${product.rating || 0}<br>
      Stock: ${product.stock || 0}
    `;
  } catch (err) {
    console.error("Product load error:", err);
    nameEl.innerText = "Error loading product";
  }
}

/* CART */
function getCart() {
  const user = getUser();
  if (!user) return [];
  return JSON.parse(localStorage.getItem("cart_" + user.email)) || [];
}

function saveCart(cart) {
  const user = getUser();
  if (!user) return;
  localStorage.setItem("cart_" + user.email, JSON.stringify(cart));
}

function addToCart() {
  if (!isLoggedIn()) {
    alert("Please login first");
    window.location = "login.html";
    return;
  }

  const id = new URLSearchParams(window.location.search).get("id");
  let cart = getCart();

  const item = cart.find((i) => i.id === id);

  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });

  saveCart(cart);
  alert("Added to cart");
}

/* CART QUANTITY CONTROL */
function changeQty(id, type) {
  let cart = getCart();

  cart = cart
    .map((item) => {
      if (item.id === id) {
        if (type === "inc") item.qty++;
        if (type === "dec") item.qty--;
      }
      return item;
    })
    .filter((i) => i.qty > 0);

  saveCart(cart);
  loadCart();
}

/*  LOAD CART */
async function loadCart() {
  const container = document.getElementById("cart");
  if (!container) return;

  if (!isLoggedIn()) {
    container.innerHTML = "<h2>Please login</h2>";
    return;
  }

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = "<h2>Your cart is empty</h2>";
    return;
  }

  const res = await fetch(`${API}/products`);
  const products = await res.json();

  let total = 0;

  container.innerHTML =
    cart
      .map((item) => {
        const p = products.find((x) => x._id === item.id);
        if (!p) return "";

        const price = p.price;
        total += price * item.qty;

        return `
      <div class="cart-item">
        <h3>${p.name}</h3>

        <div class="qty-box">
          <button onclick="changeQty('${item.id}','dec')">-</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${item.id}','inc')">+</button>
        </div>

        <p>₹${price * item.qty}</p>

        <button onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    `;
      })
      .join("") +
    `
    <h2>Total: ₹${total}</h2>
    <button onclick="checkout()">Checkout</button>
  `;
}

function removeFromCart(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
  loadCart();
}

/*  CHECKOUT */
async function checkout() {
  const cart = getCart();
  if (!cart.length) return alert("Cart empty");

  let total = 0;

  const res = await fetch(`${API}/products`);
  const products = await res.json();

  cart.forEach((item) => {
    const p = products.find((x) => x._id === item.id);
    if (p) total += p.price * item.qty;
  });

  await fetch(`${API}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getToken(),
    },
    body: JSON.stringify({
      items: cart,
      total,
    }),
  });

  localStorage.removeItem("cart_" + getUser().email);

  alert("Order placed!");
  window.location = "orders.html";
}

/*  ORDERS */
async function loadOrders() {
  const container = document.getElementById("orders");
  if (!container) return;

  if (!isLoggedIn()) {
    container.innerHTML = "<h2>Please login</h2>";
    return;
  }

  const res = await fetch(`${API}/orders/my`, {
    headers: { Authorization: getToken() },
  });

  const orders = await res.json();

  if (!orders.length) {
    container.innerHTML = "<h2>No orders yet</h2>";
    return;
  }

  container.innerHTML = orders
    .map(
      (o) => `
    <div class="card">
      <h3>Order ID: ${o._id}</h3>
      <p>Total: ₹${o.total}</p>
      <p>${new Date(o.date).toLocaleString()}</p>
    </div>
  `,
    )
    .join("");
}

/*  LOGIN */
async function login() {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.value,
      password: password.value,
    }),
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    window.location = "index.html";
  } else {
    alert(data.msg);
  }
}

/*  REGISTER */

async function register() {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  if (!nameInput || !emailInput || !passwordInput) {
    alert("Form inputs not found");
    return;
  }

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!name || !email || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    const res = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert(data.msg || "Registration successful");
      window.location = "login.html";
    } else {
      alert(data.msg || "Registration failed");
    }
  } catch (error) {
    console.error("Register Error:", error);
    alert("Server error. Please try again.");
  }
}

/*   CONTACT US  */
async function sendContact() {
  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const subjectInput = document.getElementById("contactSubject");
  const messageInput = document.getElementById("contactMessage");

  if (!nameInput || !emailInput || !subjectInput || !messageInput) {
    alert("Contact form inputs not found");
    return;
  }

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const subject = subjectInput.value.trim();
  const message = messageInput.value.trim();

  if (!name || !email || !subject || !message) {
    alert("Please fill all fields");
    return;
  }

  try {
    const res = await fetch(`${API}/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        subject,
        message,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert(data.msg || "Message sent successfully");

      nameInput.value = "";
      emailInput.value = "";
      subjectInput.value = "";
      messageInput.value = "";
    } else {
      alert(data.msg || "Failed to send message");
    }
  } catch (error) {
    console.error("Contact Error:", error);
    alert("Server error. Please try again.");
  }
}

/*  INIT SAFE LOADER */
window.addEventListener("DOMContentLoaded", () => {
  showUser();

  if (document.getElementById("products")) loadProducts();
  if (document.getElementById("name")) loadProductDetail();
  if (document.getElementById("cart")) loadCart();
  if (document.getElementById("orders")) loadOrders();
});
