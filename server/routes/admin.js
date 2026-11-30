import { Router } from "express";
import User from "../models/User.js";
import Pet from "../models/Pet.js";
import Application from "../models/Application.js";
import Favourite from "../models/Favourite.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.use(protect, authorize("admin"));

router.get("/overview", async (_req, res, next) => {
  try {
    const [users, pets, applications, byRole] = await Promise.all([
      User.countDocuments(), Pet.countDocuments(), Application.countDocuments(),
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    ]);
    res.json({ users, pets, applications, byRole: byRole.map((r) => ({ role: r._id, count: r.count })) });
  } catch (e) { next(e); }
});

router.get("/users", async (_req, res, next) => {
  try { res.json(await User.find().sort("-createdAt")); } catch (e) { next(e); }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) return res.status(400).json({ message: "You can't delete yourself" });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "shelter") {
      const petIds = (await Pet.find({ shelter: user._id }).select("_id")).map((p) => p._id);
      await Promise.all([
        Pet.deleteMany({ shelter: user._id }),
        Application.deleteMany({ shelter: user._id }),
        Favourite.deleteMany({ pet: { $in: petIds } }),
      ]);
    }
    await Promise.all([Application.deleteMany({ adopter: user._id }), Favourite.deleteMany({ user: user._id })]);
    await user.deleteOne();
    res.json({ message: "User deleted" });
  } catch (e) { next(e); }
});

router.get("/pets", async (_req, res, next) => {
  try { res.json(await Pet.find().populate("shelter", "name shelterName").sort("-createdAt")); } catch (e) { next(e); }
});

export default router;
