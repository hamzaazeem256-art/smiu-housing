const User = require("../models/User");

async function getResidents(req, res) {
  try {
    const residents = await User.find({ role: "resident" }).sort({ createdAt: -1 }).lean();
    const rows = residents.map((resident) => ({
      id: resident._id.toString(),
      name: resident.name,
      email: resident.email,
      role: resident.role,
      contact: resident.contact,
    }));
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch residents.", error: error.message });
  }
}

module.exports = { getResidents };
