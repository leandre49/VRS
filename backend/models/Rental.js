import mongoose from "mongoose";

const rentalSchema = new mongoose.Schema({
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation" },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
  rentalDate: { type: Date, required: true },
  returnDate: { type: Date },
  rentalFee: { type: Number, required: true },
  status: { type: String, enum: ["active", "returned", "overdue"], default: "active" }
}, { timestamps: true });

export default mongoose.model("Rental", rentalSchema);
