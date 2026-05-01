const { mongoose } = require("../config/db");
const { getMaintenanceAmount } = require("../utils/billing");
const Flat = require("../models/Flat");
const Bill = require("../models/Bill");

async function generateBill(req, res) {
  const { user_id, month } = req.body;
  const normalizedMonth = String(month || "").trim();
  if (!user_id || !normalizedMonth) {
    return res.status(400).json({ message: "user_id and month are required." });
  }

  try {
    if (!mongoose.isValidObjectId(user_id)) {
      return res.status(400).json({ message: "Invalid user_id." });
    }

    const flat = await Flat.findOne({ user_id }).lean();
    if (!flat) {
      return res.status(404).json({ message: "Flat not found for this user." });
    }

    const amount = getMaintenanceAmount(flat.type);
    const existingBill = await Bill.findOne({ user_id, month: normalizedMonth }).lean();
    if (existingBill) {
      return res.status(409).json({ message: "Bill already exists for this resident and month." });
    }

    const createdBill = await Bill.create({ user_id, amount, month: normalizedMonth, status: "unpaid" });

    return res.status(201).json({
      message: "Bill generated successfully.",
      bill: { id: createdBill._id.toString(), user_id, amount, month: normalizedMonth, status: "unpaid" },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to generate bill.", error: error.message });
  }
}

async function getBills(req, res) {
  try {
    const bills = await Bill.find({})
      .populate("user_id", "name")
      .sort({ createdAt: -1 })
      .lean();

    const rows = bills.map((bill) => ({
      id: bill._id.toString(),
      user_id: bill.user_id?._id ? bill.user_id._id.toString() : bill.user_id?.toString(),
      name: bill.user_id?.name || "",
      amount: bill.amount,
      month: bill.month,
      status: bill.status,
    }));

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch bills.", error: error.message });
  }
}

async function getMyBills(req, res) {
  try {
    const rows = await Bill.find({ user_id: req.user.id }).sort({ createdAt: -1 }).lean();
    const response = rows.map((bill) => ({
      id: bill._id.toString(),
      user_id: bill.user_id.toString(),
      amount: bill.amount,
      month: bill.month,
      status: bill.status,
    }));
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch your bills.", error: error.message });
  }
}

async function updateBillStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  if (!["paid", "unpaid"].includes(status)) {
    return res.status(400).json({ message: "Status must be paid or unpaid." });
  }

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid bill id." });
    }

    const updated = await Bill.findByIdAndUpdate(id, { status }, { new: true });
    if (!updated) {
      return res.status(404).json({ message: "Bill not found." });
    }
    return res.status(200).json({ message: "Bill status updated successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update bill status.", error: error.message });
  }
}

async function payMyBill(req, res) {
  const { id } = req.params;
  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid bill id." });
    }

    const bill = await Bill.findById(id);
    if (!bill) {
      return res.status(404).json({ message: "Bill not found." });
    }

    if (req.user.role !== "admin" && bill.user_id.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only pay your own bill." });
    }

    bill.status = "paid";
    await bill.save();
    return res.status(200).json({ message: "Bill marked as paid." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to pay bill.", error: error.message });
  }
}

module.exports = { generateBill, getBills, getMyBills, updateBillStatus, payMyBill };
