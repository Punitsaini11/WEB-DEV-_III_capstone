import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Pet from "./models/Pet.js";
import Application from "./models/Application.js";
import Favourite from "./models/Favourite.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Pet.deleteMany(), Application.deleteMany(), Favourite.deleteMany()]);

await User.create({ name: "Admin", email: "admin@pawhome.com", password: "admin123", role: "admin" });
const shelter = await User.create({ name: "Riya Sharma", email: "shelter@pawhome.com", password: "shelter123", role: "shelter", shelterName: "Happy Tails Shelter" });
const adopter = await User.create({ name: "Aman Verma", email: "adopter@pawhome.com", password: "adopter123", role: "adopter" });

const img = (t) => `https://placehold.co/600x400?text=${encodeURIComponent(t)}`;
const pets = await Pet.insertMany([
  { name: "Bruno", species: "dog", breed: "Labrador", age: 2, gender: "male", vaccinated: true, vaccinationDetails: "Rabies, DHPP", photoUrl: img("Bruno"), description: "Friendly, loves fetch.", shelter: shelter._id },
  { name: "Luna", species: "cat", breed: "Persian", age: 1, gender: "female", vaccinated: true, photoUrl: img("Luna"), description: "Calm lap cat.", shelter: shelter._id },
  { name: "Max", species: "dog", breed: "German Shepherd", age: 4, gender: "male", vaccinated: false, photoUrl: img("Max"), description: "Loyal and protective.", shelter: shelter._id },
  { name: "Coco", species: "rabbit", breed: "Holland Lop", age: 1, gender: "female", vaccinated: true, photoUrl: img("Coco"), description: "Gentle and curious.", shelter: shelter._id },
  { name: "Milo", species: "cat", breed: "Siamese", age: 3, gender: "male", vaccinated: true, photoUrl: img("Milo"), description: "Vocal and playful.", shelter: shelter._id },
  { name: "Charlie", species: "dog", breed: "Beagle", age: 5, gender: "male", vaccinated: true, photoUrl: img("Charlie"), description: "Great with kids.", status: "adopted", shelter: shelter._id },
]);

await Application.create({ pet: pets[5]._id, adopter: adopter._id, shelter: shelter._id, message: "Would love to adopt Charlie!", status: "approved", decidedAt: new Date() });
await Application.create({ pet: pets[0]._id, adopter: adopter._id, shelter: shelter._id, message: "I have a big garden.", status: "pending" });

console.log("Seeded. Logins: admin@pawhome.com/admin123, shelter@pawhome.com/shelter123, adopter@pawhome.com/adopter123");
await mongoose.disconnect();
