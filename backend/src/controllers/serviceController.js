const { mongoose } = require("../config/db");
const Service = require("../models/Service");
const ServiceUsage = require("../models/ServiceUsage");

const DEFAULT_SERVICES = [
  { name: "Generator Bill", price: 3000 },
  { name: "Water Bill", price: 1200 },
  { name: "Electricity Bill", price: 4500 },
  { name: "Gas Bill", price: 1800 },
  { name: "Maintenance Charges", price: 2000 },
];

function normalizeName(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

async function ensureDefaultServices() {
  const existingServices = await Service.find({}, { name: 1 }).lean();
  const existingNames = new Set(existingServices.map((service) => normalizeName(service.name)));
  const missingServices = DEFAULT_SERVICES.filter((service) => !existingNames.has(normalizeName(service.name)));
  if (missingServices.length > 0) {
    await Service.insertMany(missingServices);
  }
}

async function createService(req, res) {
  const { name, price } = req.body;
  const normalizedName = String(name || "").trim();
  const parsedPrice = Number(price);
  if (!normalizedName || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: "name and price are required." });
  }

  try {
    const existingService = await Service.findOne({
      name: { $regex: `^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    }).lean();
    if (existingService) {
      return res.status(409).json({ message: "Service already exists." });
    }

    const createdService = await Service.create({ name: normalizedName, price: parsedPrice });
    return res.status(201).json({
      message: "Service added successfully.",
      service: { id: createdService._id.toString(), name: createdService.name, price: createdService.price },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to add service.", error: error.message });
  }
}

async function getServices(req, res) {
  try {
    await ensureDefaultServices();
    const services = await Service.find({}).sort({ createdAt: -1 }).lean();
    const rows = services.map((service) => ({
      id: service._id.toString(),
      name: service.name,
      price: service.price,
    }));
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch services.", error: error.message });
  }
}

async function assignService(req, res) {
  const { user_id, service_id, date, cost } = req.body;
  if (!user_id || !service_id || !date || !cost) {
    return res.status(400).json({ message: "user_id, service_id, date and cost are required." });
  }

  try {
    if (!mongoose.isValidObjectId(user_id) || !mongoose.isValidObjectId(service_id)) {
      return res.status(400).json({ message: "Invalid user_id or service_id." });
    }

    const createdUsage = await ServiceUsage.create({
      user_id,
      service_id,
      date,
      cost: Number(cost),
      status: "unpaid",
    });

    return res.status(201).json({
      message: "Service assigned successfully.",
      usage: { id: createdUsage._id.toString(), user_id, service_id, date, cost: Number(cost), status: "unpaid" },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to assign service.", error: error.message });
  }
}

async function getServiceUsage(req, res) {
  try {
    const usage = await ServiceUsage.find({})
      .populate("user_id", "name")
      .populate("service_id", "name")
      .sort({ createdAt: -1 })
      .lean();

    const rows = usage.map((item) => ({
      id: item._id.toString(),
      user_id: item.user_id?._id ? item.user_id._id.toString() : item.user_id?.toString(),
      resident_name: item.user_id?.name || "",
      service_id: item.service_id?._id ? item.service_id._id.toString() : item.service_id?.toString(),
      service_name: item.service_id?.name || "",
      date: item.date,
      cost: item.cost,
      status: item.status || "unpaid",
    }));

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch service usage.", error: error.message });
  }
}

async function getMyServiceUsage(req, res) {
  try {
    const rows = await ServiceUsage.find({ user_id: req.user.id })
      .populate("service_id", "name")
      .sort({ createdAt: -1 })
      .lean();

    const response = rows.map((item) => ({
      id: item._id.toString(),
      date: item.date,
      cost: item.cost,
      service_name: item.service_id?.name || "",
      status: item.status || "unpaid",
    }));
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch your service usage.", error: error.message });
  }
}

async function updateUsageStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  if (!["paid", "unpaid"].includes(status)) {
    return res.status(400).json({ message: "Status must be paid or unpaid." });
  }

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid usage id." });
    }

    const usage = await ServiceUsage.findById(id);
    if (!usage) {
      return res.status(404).json({ message: "Service usage not found." });
    }

    if (req.user.role !== "admin" && usage.user_id.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only update your own service charges." });
    }

    usage.status = status;
    await usage.save();
    return res.status(200).json({ message: "Service usage status updated successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update service usage status.", error: error.message });
  }
}

module.exports = {
  createService,
  getServices,
  assignService,
  getServiceUsage,
  getMyServiceUsage,
  updateUsageStatus,
};
