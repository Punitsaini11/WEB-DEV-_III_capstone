import mongoose from "mongoose";

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Pet name is required"], trim: true },
    species: { type: String, required: [true, "Species is required"], enum: ["dog", "cat", "rabbit", "bird", "other"], lowercase: true },
    breed: { type: String, required: [true, "Breed is required"], trim: true },
    age: { type: Number, required: [true, "Age is required"], min: [0, "Age cannot be negative"] }, // years
    gender: { type: String, enum: ["male", "female"], default: "male" },
    vaccinated: { type: Boolean, default: false },
    vaccinationDetails: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    description: { type: String, trim: true },
    status: { type: String, enum: ["available", "adopted"], default: "available" },
    shelter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Pet", petSchema);
