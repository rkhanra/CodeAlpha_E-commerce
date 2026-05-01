const router = require("express").Router();
const Order = require("../models/Order");
const auth = require("../middleware/auth");

//  PLACE ORDER

router.post("/", auth, async (req, res) => {
  try {
    const { items, total } = req.body;

    const order = new Order({
      userId: req.user.id,
      items,
      total,
    });

    await order.save();

    res.json({ msg: "Order placed successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

//  GET MY ORDERS

router.get("/my", auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ date: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
