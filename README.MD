# 🛒 MyShop - Full Stack E-Commerce Web App

MyShop is a full-stack e-commerce web application built using **HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and Mongoose**.

It allows users to browse products, register/login, add items to cart, place orders, and view order history.

---

# 🚀 Features

## 👤 Authentication
- User Registration
- User Login
- JWT Token Authentication
- Logout System

## 🛍️ Product Features
- View All Products
- Product Search
- Category Filter
- Product Detail Page
- Ratings / Discount / Stock Display

## 🛒 Cart Features
- Add to Cart
- Remove from Cart
- Quantity Management
- Cart Total

## 📦 Order Features
- Checkout
- Save Orders in MongoDB
- View My Orders

## 🎨 Frontend Features
- Responsive Design
- Product Cards
- Navbar with User Session
- Mobile Friendly Layout

---

# 🧰 Tech Stack

## Frontend
- HTML5
- CSS3
- Vanilla JavaScript

## Backend
- Node.js
- Express.js

## Database
- MongoDB
- Mongoose

## Authentication
- JWT (JSON Web Token)
- bcryptjs

---

# 📁 Project Structure

```bash
MyShop/
│── frontend/
│   │── index.html
│   │── product.html
│   │── cart.html
│   │── login.html
│   │── register.html
│   │── orders.html
│   │── style.css
│   │── script.js
│
│── backend/
│   │── server.js
│   │── middleware/
│   │    └── auth.js
│   │── models/
│   │    ├── User.js
│   │    ├── Product.js
│   │    └── Order.js
│   │── routes/
│        ├── auth.js
│        ├── products.js
│        └── orders.js
│
│── README.md




⚙️ Installation & Setup
1️⃣ Clone Repository
git clone https://github.com/rkhanra/CodeAlpha_E-commerce.git
cd myshop
2️⃣ Install Backend Dependencies
cd backend
npm install

Install required packages:

npm install express mongoose cors bcryptjs jsonwebtoken

3️⃣ Start MongoDB

Make sure MongoDB is installed and running locally.

Default connection:

mongodb://127.0.0.1:27017/ecommerce
4️⃣ Run Backend Server
node server.js

Server will run on:

http://localhost:5000

5️⃣ Run Frontend

Open frontend folder and run:

index.html

Recommended using Live Server in VS Code.



Future work 
proper stock updation
polished ui for orders page
captcha verification to identify fake users
actual data fetch through API
payment gateway integration
mail to user of each successful order
tracking of orders

Admin page for backend 
etc.