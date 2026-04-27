const router = require("express").Router();
const { z } = require("zod");
const Cart = require("../models/Cart");
const Menu = require("../models/Menu");
const { auth } = require("../middleware/auth");

const idSchema = z.object({ menuId: z.string().min(1).max(64) });

async function getOrCreate(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

const populated = (cart) => cart.populate("items.menu");

router.get("/", auth, async (req, res, next) => {
  try { res.json(await populated(await getOrCreate(req.user.id))); }
  catch (e) { next(e); }
});

router.post("/add", auth, async (req, res, next) => {
  try {
    const { menuId } = idSchema.parse(req.body);
    const item = await Menu.findById(menuId);
    if (!item) return res.status(404).json({ error: "Menu item not found" });
    const cart = await getOrCreate(req.user.id);
    const line = cart.items.find((l) => l.menu.toString() === menuId);
    if (line) line.qty += 1; else cart.items.push({ menu: menuId, qty: 1 });
    await cart.save();
    res.json(await populated(cart));
  } catch (e) { next(e); }
});

router.post("/decrement", auth, async (req, res, next) => {
  try {
    const { menuId } = idSchema.parse(req.body);
    const cart = await getOrCreate(req.user.id);
    const line = cart.items.find((l) => l.menu.toString() === menuId);
    if (line) {
      line.qty -= 1;
      if (line.qty <= 0) cart.items = cart.items.filter((l) => l.menu.toString() !== menuId);
    }
    await cart.save();
    res.json(await populated(cart));
  } catch (e) { next(e); }
});

router.post("/remove", auth, async (req, res, next) => {
  try {
    const { menuId } = idSchema.parse(req.body);
    const cart = await getOrCreate(req.user.id);
    cart.items = cart.items.filter((l) => l.menu.toString() !== menuId);
    await cart.save();
    res.json(await populated(cart));
  } catch (e) { next(e); }
});

router.post("/clear", auth, async (req, res, next) => {
  try {
    const cart = await getOrCreate(req.user.id);
    cart.items = [];
    await cart.save();
    res.json(await populated(cart));
  } catch (e) { next(e); }
});

module.exports = router;
