const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  image: String,

  // ✅ NEW FIELDS
  category: String,
  rating: Number,
  stock: Number,
  discount: Number   // percentage (e.g. 10 = 10%)
});

module.exports = mongoose.model("Product", ProductSchema);