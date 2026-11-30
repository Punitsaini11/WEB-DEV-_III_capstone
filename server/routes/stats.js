import { Router } from "express";
import mongoose from "mongoose";
import Pet from "../models/Pet.js";
import Application from "../models/Application.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

// Shelter dashboard: MongoDB aggregation pipelines
router.get("/shelter", protect, authorize("shelter"), async (req, res, next) => {
  try {
    const shelterId = new mongoose.Types.ObjectId(req.user._id);

    const [adoptionsPerMonth, petsBySpecies, applicationsByStatus, totals] = await Promise.all([
      Application.aggregate([
        { $match: { shelter: shelterId, status: "approved" } },
        { $group: { _id: { year: { $year: "$decidedAt" }, month: { $month: "$decidedAt" } }, count: { $sum: 1 } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        { $project: { _id: 0, year: "$_id.year", month: "$_id.month", count: 1 } },
      ]),
      Pet.aggregate([
        { $match: { shelter: shelterId } },
        { $group: { _id: "$species", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, species: "$_id", count: 1 } },
      ]),
      Application.aggregate([
        { $match: { shelter: shelterId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { _id: 0, status: "$_id", count: 1 } },
      ]),
      Pet.aggregate([
        { $match: { shelter: shelterId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const t = Object.fromEntries(totals.map((x) => [x._id, x.count]));
    res.json({
      adoptionsPerMonth,
      petsBySpecies,
      applicationsByStatus,
      totalPets: (t.available || 0) + (t.adopted || 0),
      available: t.available || 0,
      adopted: t.adopted || 0,
    });
  } catch (e) { next(e); }
});

export default router;
