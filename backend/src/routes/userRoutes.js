const express = require("express");
const { getResidents } = require("../controllers/userController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/residents", authMiddleware, roleMiddleware("admin"), getResidents);

module.exports = router;
