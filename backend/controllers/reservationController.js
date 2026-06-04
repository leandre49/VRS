import Reservation from "../models/Reservation.js";

export const getAll = async (req, res) => {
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
    const reservations = await Reservation.find(filter)
      .populate("customer", "fullName nationalID phoneNumber")
      .populate("vehicle", "plateNumber brand model year type")
      .sort({ createdAt: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getById = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate("customer")
      .populate("vehicle");
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const reservation = await Reservation.create(req.body);
    const populated = await Reservation.findById(reservation._id)
      .populate("customer", "fullName nationalID phoneNumber")
      .populate("vehicle", "plateNumber brand model year type");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate("customer", "fullName nationalID phoneNumber")
      .populate("vehicle", "plateNumber brand model year type");
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    res.json({ message: "Reservation deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
