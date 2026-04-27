const router = require("express").Router();
const { z } = require("zod");
const Menu = require("../models/Menu");
const { auth, adminOnly } = require("../middleware/auth");

const itemSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(200),
  price: z.coerce.number().min(0).max(9999),
  category: z.string().trim().min(1).max(50),
  image: z.string().trim().min(1).max(2000),
  signature: z.boolean().optional(),
});

router.get("/", async (_req, res, next) => {
  try { res.json(await Menu.find().sort({ category: 1, name: 1 })); }
  catch (e) { next(e); }
});

router.post("/", auth, adminOnly, async (req, res, next) => {
  try { res.json(await Menu.create(itemSchema.parse(req.body))); }
  catch (e) { next(e); }
});

router.delete("/:id", auth, adminOnly, async (req, res, next) => {
  try { await Menu.findByIdAndDelete(req.params.id); res.json({ ok: true }); }
  catch (e) { next(e); }
});

module.exports = router;
