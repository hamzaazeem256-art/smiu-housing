const express = require("express");
const {
  generateBill,
  getBills,
  getMyBills,
  updateBillStatus,
  payMyBill,
} = require("../controllers/billController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/generate", authMiddleware, roleMiddleware("admin"), generateBill);
router.get("/", authMiddleware, roleMiddleware("admin"), getBills);
router.get("/my", authMiddleware, roleMiddleware("resident", "admin"), getMyBills);
router.patch("/:id/pay", authMiddleware, roleMiddleware("resident", "admin"), payMyBill);
router.patch("/:id/status", authMiddleware, roleMiddleware("admin"), updateBillStatus);

module.exports = router;
