const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const flatRoutes = require("./routes/flatRoutes");
const billRoutes = require("./routes/billRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ message: "API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/flats", flatRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/users", userRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload." });
  }
  return res.status(500).json({ message: "Internal server error." });
});

module.exports = app;
