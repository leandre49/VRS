import Rental from "../models/Rental.js";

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
    const rentals = await Rental.find(filter)
      .populate("customer", "fullName nationalID phoneNumber")
      .populate("vehicle", "plateNumber brand model year type")
      .populate("reservation")
      .sort({ createdAt: -1 });
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getById = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate("customer")
      .populate("vehicle")
      .populate("reservation");
    if (!rental) return res.status(404).json({ message: "Rental not found" });
    res.json(rental);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const rental = await Rental.create(req.body);
    const populated = await Rental.findById(rental._id)
      .populate("customer", "fullName nationalID phoneNumber")
      .populate("vehicle", "plateNumber brand model year type")
      .populate("reservation");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const rental = await Rental.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate("customer", "fullName nationalID phoneNumber")
      .populate("vehicle", "plateNumber brand model year type")
      .populate("reservation");
    if (!rental) return res.status(404).json({ message: "Rental not found" });
    res.json(rental);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const rental = await Rental.findByIdAndDelete(req.params.id);
    if (!rental) return res.status(404).json({ message: "Rental not found" });
    res.json({ message: "Rental deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
