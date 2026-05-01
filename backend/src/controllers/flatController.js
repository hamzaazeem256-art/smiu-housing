const { mongoose } = require("../config/db");
const Flat = require("../models/Flat");

async function createFlat(req, res) {
  const { flat_number, type, user_id } = req.body;
  if (!flat_number || !type || !user_id) {
    return res.status(400).json({ message: "flat_number, type and user_id are required." });
  }

  try {
    if (!mongoose.isValidObjectId(user_id)) {
      return res.status(400).json({ message: "Invalid user_id." });
    }

    const createdFlat = await Flat.create({ flat_number, type, user_id });
    return res.status(201).json({
      message: "Flat added successfully.",
      flat: { id: createdFlat._id.toString(), flat_number, type, user_id },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create flat.", error: error.message });
  }
}

async function getFlats(req, res) {
  try {
    const flats = await Flat.find({})
      .populate("user_id", "name contact email")
      .sort({ createdAt: -1 })
      .lean();

    const rows = flats.map((flat) => ({
      id: flat._id.toString(),
      flat_number: flat.flat_number,
      type: flat.type,
      user_id: flat.user_id?._id ? flat.user_id._id.toString() : flat.user_id?.toString(),
      name: flat.user_id?.name || "",
      contact: flat.user_id?.contact || "",
      email: flat.user_id?.email || "",
    }));

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch flats.", error: error.message });
  }
}

module.exports = { createFlat, getFlats };
