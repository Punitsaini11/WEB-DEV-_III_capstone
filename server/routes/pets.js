import { Router } from "express";
import Pet from "../models/Pet.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/pets?search=&species=&breed=&minAge=&maxAge=&vaccinated=&page=&limit=
router.get("/", async (req, res, next) => {
  try {
    const { search, species, breed, minAge, maxAge, vaccinated, page = 1, limit = 12 } = req.query;
    const q = { status: "available" };
    if (species) q.species = species.toLowerCase();
    if (breed) q.breed = new RegExp(esc(breed), "i");
    if (search) q.name = new RegExp(esc(search), "i");
    if (vaccinated === "true") q.vaccinated = true;
    if (minAge || maxAge) {
      q.age = {};
      if (minAge) q.age.$gte = Number(minAge);
      if (maxAge) q.age.$lte = Number(maxAge);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [pets, total] = await Promise.all([
      Pet.find(q).populate("shelter", "name shelterName").sort("-createdAt").skip(skip).limit(Number(limit)),
      Pet.countDocuments(q),
    ]);
    res.json({ pets, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) { next(e); }
});

// shelter's own pets (must be before "/:id")
router.get("/mine/list", protect, authorize("shelter"), async (req, res, next) => {
  try { res.json(await Pet.find({ shelter: req.user._id }).sort("-createdAt")); } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id).populate("shelter", "name shelterName email");
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    res.json(pet);
  } catch (e) { next(e); }
});

router.post("/", protect, authorize("shelter"), async (req, res, next) => {
  try {
    const { name, species, breed, age, gender, vaccinated, vaccinationDetails, photoUrl, description } = req.body;
    const pet = await Pet.create({ name, species, breed, age, gender, vaccinated, vaccinationDetails, photoUrl, description, shelter: req.user._id });
    res.status(201).json(pet);
  } catch (e) { next(e); }
});

const loadOwned = async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) { res.status(404).json({ message: "Pet not found" }); return null; }
  if (req.user.role !== "admin" && !pet.shelter.equals(req.user._id)) {
    res.status(403).json({ message: "You can only manage your own pets" }); return null;
  }
  return pet;
};

router.put("/:id", protect, authorize("shelter", "admin"), async (req, res, next) => {
  try {
    const pet = await loadOwned(req, res);
    if (!pet) return;
    ["name", "species", "breed", "age", "gender", "vaccinated", "vaccinationDetails", "photoUrl", "description"]
      .forEach((f) => { if (req.body[f] !== undefined) pet[f] = req.body[f]; });
    await pet.save();
    res.json(pet);
  } catch (e) { next(e); }
});

router.delete("/:id", protect, authorize("shelter", "admin"), async (req, res, next) => {
  try {
    const pet = await loadOwned(req, res);
    if (!pet) return;
    await pet.deleteOne();
    res.json({ message: "Pet deleted" });
  } catch (e) { next(e); }
});

export default router;
