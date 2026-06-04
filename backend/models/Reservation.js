import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
  reservationDate: { type: Date, default: Date.now },
  rentalStart: { type: Date, required: true },
  rentalEnd: { type: Date, required: true },
  status: { type: String, enum: ["pending", "confirmed", "cancelled", "completed"], default: "pending" }
}, { timestamps: true });

export default mongoose.model("Reservation", reservationSchema);
