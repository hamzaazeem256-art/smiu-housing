const express = require("express");
const { createFlat, getFlats } = require("../controllers/flatController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, getFlats);
router.post("/", authMiddleware, roleMiddleware("admin"), createFlat);

module.exports = router;
