import Rental from "../models/Rental.js";

export const getReservationRentalReport = async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};
    if (search) {
      filter = {
        $or: [
          { status: { $regex: search, $options: "i" } }
        ]
      };
    }
    const rentals = await Rental.find(filter)
      .populate({
        path: "customer",
        select: "fullName nationalID phoneNumber"
      })
      .populate({
        path: "vehicle",
        select: "plateNumber brand model year type"
      })
      .populate({
        path: "reservation",
        select: "reservationDate rentalStart rentalEnd status"
      })
      .sort({ createdAt: -1 });

    const report = rentals.map(rental => ({
      customerFullName: rental.customer?.fullName || "N/A",
      customerNationalID: rental.customer?.nationalID || "N/A",
      customerPhone: rental.customer?.phoneNumber || "N/A",
      vehiclePlateNumber: rental.vehicle?.plateNumber || "N/A",
      vehicleBrand: rental.vehicle?.brand || "N/A",
      vehicleModel: rental.vehicle?.model || "N/A",
      vehicleYear: rental.vehicle?.year || "N/A",
      vehicleType: rental.vehicle?.type || "N/A",
      reservationDate: rental.reservation?.reservationDate || "N/A",
      rentalStart: rental.reservation?.rentalStart || "N/A",
      rentalEnd: rental.reservation?.rentalEnd || "N/A",
      reservationStatus: rental.reservation?.status || "N/A",
      rentalDate: rental.rentalDate,
      returnDate: rental.returnDate || "Not returned",
      rentalFee: rental.rentalFee,
      rentalStatus: rental.status
    }));

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
