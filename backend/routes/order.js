const router = require("express").Router();
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const { auth, adminOnly } = require("../middleware/auth");

router.get("/", auth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("items.menu");
    res.json(orders);
  } catch (e) { next(e); }
});

router.get("/all", auth, adminOnly, async (_req, res, next) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("items.menu")
      .populate("user", "name email");
    res.json(orders);
  } catch (e) { next(e); }
});

// Place order from current cart (payment is mocked).
router.post("/", auth, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.menu");
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ error: "Cart is empty" });

    const items = cart.items.map((l) => ({
      menu: l.menu._id, qty: l.qty, price: l.menu.price,
    }));
    const total = items.reduce((s, i) => s + i.qty * i.price, 0) + 2.5; // delivery
    const order = await Order.create({ user: req.user.id, items, total, status: "Preparing" });

    cart.items = [];
    await cart.save();

    const populated = await order.populate("items.menu");
    res.json(populated);
  } catch (e) { next(e); }
});

router.patch("/:id/advance", auth, adminOnly, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    const next_ = order.status === "Preparing" ? "Out for delivery"
                : order.status === "Out for delivery" ? "Delivered"
                : "Delivered";
    order.status = next_;
    await order.save();
    res.json(await order.populate("items.menu"));
  } catch (e) { next(e); }
});

module.exports = router;
