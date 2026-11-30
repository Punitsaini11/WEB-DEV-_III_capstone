import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true },
    adopter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shelter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, trim: true, maxlength: 1000 },
    phone: { type: String, trim: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    decidedAt: Date,
  },
  { timestamps: true }
);

applicationSchema.index({ pet: 1, adopter: 1 }, { unique: true }); // one application per user per pet
export default mongoose.model("Application", applicationSchema);
