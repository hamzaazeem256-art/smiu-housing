const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function getDatabaseErrorMessage(error) {
  if (!error) return "Unknown server error.";

  if (error.code === "ECONNREFUSED") {
    return "Database connection failed. Make sure MongoDB is reachable.";
  }

  if (Array.isArray(error.errors) && error.errors.length > 0) {
    const details = error.errors
      .map((entry) => entry?.message)
      .filter(Boolean)
      .join(" | ");
    if (details) return details;
  }

  return error.message || "Database query failed.";
}

async function register(req, res) {
  const { name, email, password, role = "resident", contact } = req.body;
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  if (!name || !normalizedEmail || !password) {
    return res.status(400).json({ message: "Name, email and password are required." });
  }

  if (!["admin", "resident"].includes(role)) {
    return res.status(400).json({ message: "Role must be admin or resident." });
  }

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const createdUser = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      contact: contact || null,
    });

    return res.status(201).json({
      message: "User registered successfully.",
      user: { id: createdUser._id.toString(), name, email, role },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to register user.", error: getDatabaseErrorMessage(error) });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!normalizedEmail || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign({ id: user._id.toString(), role: user.role, name: user.name }, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to login.", error: getDatabaseErrorMessage(error) });
  }
}

module.exports = { register, login };
