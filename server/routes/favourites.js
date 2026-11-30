import { Router } from "express";
import Favourite from "../models/Favourite.js";
import Pet from "../models/Pet.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.use(protect, authorize("adopter"));

router.get("/", async (req, res, next) => {
  try {
    const favs = await Favourite.find({ user: req.user._id })
      .populate({ path: "pet", populate: { path: "shelter", select: "name shelterName" } })
      .sort("-createdAt");
    res.json(favs.filter((f) => f.pet)); // skip pets deleted since being favourited
  } catch (e) { next(e); }
});

router.post("/:petId", async (req, res, next) => {
  try {
    if (!(await Pet.exists({ _id: req.params.petId }))) return res.status(404).json({ message: "Pet not found" });
    await Favourite.updateOne({ user: req.user._id, pet: req.params.petId }, {}, { upsert: true });
    res.status(201).json({ message: "Added to favourites" });
  } catch (e) { next(e); }
});

router.delete("/:petId", async (req, res, next) => {
  try {
    await Favourite.deleteOne({ user: req.user._id, pet: req.params.petId });
    res.json({ message: "Removed from favourites" });
  } catch (e) { next(e); }
});

export default router;
