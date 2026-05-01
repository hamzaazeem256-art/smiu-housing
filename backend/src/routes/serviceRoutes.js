const express = require("express");
const {
  createService,
  getServices,
  assignService,
  getServiceUsage,
  getMyServiceUsage,
  updateUsageStatus,
} = require("../controllers/serviceController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, getServices);
router.post("/", authMiddleware, roleMiddleware("admin"), createService);
router.post("/assign", authMiddleware, roleMiddleware("admin"), assignService);
router.get("/usage", authMiddleware, roleMiddleware("admin"), getServiceUsage);
router.get("/my-usage", authMiddleware, roleMiddleware("resident", "admin"), getMyServiceUsage);
router.patch("/usage/:id/status", authMiddleware, roleMiddleware("resident", "admin"), updateUsageStatus);

module.exports = router;
