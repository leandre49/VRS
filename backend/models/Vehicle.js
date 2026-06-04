import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true },
  brand: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  type: { type: String, required: true, enum: ["Sedan", "SUV", "Truck", "Van", "Sports", "Luxury"] },
  price: { type: Number, required: true },
  status: { type: String, enum: ["available", "rented", "sold", "maintenance"], default: "available" }
}, { timestamps: true });

export default mongoose.model("Vehicle", vehicleSchema);
