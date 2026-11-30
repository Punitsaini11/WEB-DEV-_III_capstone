import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import petRoutes from "./routes/pets.js";
import applicationRoutes from "./routes/applications.js";
import favouriteRoutes from "./routes/favourites.js";
import statsRoutes from "./routes/stats.js";
import adminRoutes from "./routes/admin.js";

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, "../client/dist");

// Cached DB connection for serverless & local runs
let dbPromise = null;
const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (!process.env.MONGO_URI) {
    return Promise.reject(new Error("Missing MONGO_URI environment variable"));
  }
  if (!dbPromise) {
    dbPromise = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
};

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/pets", petRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/favourites", favouriteRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/admin", adminRoutes);

// API 404
app.use("/api", (_req, res) => res.status(404).json({ message: "Route not found" }));

// Serve built React frontend in production (when client/dist exists)
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
} else {
  app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
}

// Central error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "ValidationError")
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(", ") });
  if (err.code === 11000) return res.status(409).json({ message: "Duplicate entry" });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
    })
    .catch((e) => {
      console.error("DB connection failed:", e.message);
      process.exit(1);
    });
}

export default app;
