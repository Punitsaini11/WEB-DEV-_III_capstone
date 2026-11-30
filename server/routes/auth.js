import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safe = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, shelterName: u.shelterName });

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role, shelterName } = req.body;
    const finalRole = role === "shelter" ? "shelter" : "adopter"; // admins can't self-register
    const user = await User.create({ name, email, password, role: finalRole, shelterName });
    res.status(201).json({ token: sign(user._id), user: safe(user) });
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid email or password" });
    res.json({ token: sign(user._id), user: safe(user) });
  } catch (e) { next(e); }
});

router.get("/me", protect, (req, res) => res.json({ user: safe(req.user) }));

export default router;
