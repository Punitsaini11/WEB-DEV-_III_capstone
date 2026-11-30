import { Router } from "express";
import Application from "../models/Application.js";
import Pet from "../models/Pet.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.use(protect);

// Adopter applies for a pet
router.post("/", authorize("adopter"), async (req, res, next) => {
  try {
    const { petId, message, phone } = req.body;
    const pet = await Pet.findById(petId);
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    if (pet.status !== "available") return res.status(400).json({ message: "Pet is no longer available" });
    const app = await Application.create({ pet: pet._id, adopter: req.user._id, shelter: pet.shelter, message, phone });
    res.status(201).json(app);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: "You have already applied for this pet" });
    next(e);
  }
});

// Adopter's own applications
router.get("/mine", authorize("adopter"), async (req, res, next) => {
  try {
    res.json(await Application.find({ adopter: req.user._id }).populate("pet", "name species breed photoUrl status").sort("-createdAt"));
  } catch (e) { next(e); }
});

// Shelter: applications for its pets
router.get("/shelter", authorize("shelter"), async (req, res, next) => {
  try {
    res.json(
      await Application.find({ shelter: req.user._id })
        .populate("pet", "name species breed photoUrl")
        .populate("adopter", "name email")
        .sort("-createdAt")
    );
  } catch (e) { next(e); }
});

// Shelter decides: pending -> approved | rejected
router.patch("/:id/status", authorize("shelter"), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status))
      return res.status(400).json({ message: "Status must be approved or rejected" });
    const app = await Application.findById(req.params.id);
    if (!app || !app.shelter.equals(req.user._id)) return res.status(404).json({ message: "Application not found" });
    if (app.status !== "pending") return res.status(400).json({ message: `Already ${app.status}` });

    app.status = status;
    app.decidedAt = new Date();
    await app.save();

    if (status === "approved") {
      await Pet.findByIdAndUpdate(app.pet, { status: "adopted" });
      // auto-reject all other pending applications for the same pet
      await Application.updateMany(
        { pet: app.pet, _id: { $ne: app._id }, status: "pending" },
        { status: "rejected", decidedAt: new Date() }
      );
    }
    res.json(app);
  } catch (e) { next(e); }
});

// Adopter can withdraw a pending application
router.delete("/:id", authorize("adopter"), async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, adopter: req.user._id });
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (app.status !== "pending") return res.status(400).json({ message: "Only pending applications can be withdrawn" });
    await app.deleteOne();
    res.json({ message: "Application withdrawn" });
  } catch (e) { next(e); }
});

export default router;
