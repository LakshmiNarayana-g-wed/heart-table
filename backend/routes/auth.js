const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(100),
});
const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(100),
});

const sign = (u) => jwt.sign(
  { id: u._id.toString(), isAdmin: u.isAdmin },
  process.env.JWT_SECRET,
  { expiresIn: "7d" },
);
const view = (u) => ({ id: u._id, name: u.name, email: u.email, isAdmin: u.isAdmin });

router.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const exists = await User.findOne({ email: data.email.toLowerCase() });
    if (exists) return res.status(409).json({ error: "Email already registered" });
    const hash = await bcrypt.hash(data.password, 10);
    // Convention: emails starting with "admin" become admins. Adjust as you wish.
    const isAdmin = data.email.toLowerCase().startsWith("admin");
    const user = await User.create({ name: data.name, email: data.email.toLowerCase(), password: hash, isAdmin });
    res.json({ token: sign(user), user: view(user) });
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(data.password, user.password)))
      return res.status(401).json({ error: "Invalid credentials" });
    res.json({ token: sign(user), user: view(user) });
  } catch (e) { next(e); }
});

router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user: view(user) });
  } catch (e) { next(e); }
});

module.exports = router;
