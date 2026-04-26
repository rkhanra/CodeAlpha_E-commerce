router.post("/", auth, async (req, res) => {
  const { items } = req.body;

  const order = new Order({
    userId: req.user.id,
    items,
    total: items.reduce((sum, i) => sum + i.qty, 0)
  });

  await order.save();
  res.json({ msg: "Order placed" });
});