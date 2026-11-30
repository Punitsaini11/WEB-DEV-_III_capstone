import mongoose from "mongoose";

const favouriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true },
  },
  { timestamps: true }
);

favouriteSchema.index({ user: 1, pet: 1 }, { unique: true });
export default mongoose.model("Favourite", favouriteSchema);
