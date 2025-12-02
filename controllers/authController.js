// controllers/authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION || "1h" });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, age, role } = req.body || {};
    if (!req.body) {
      return res.status(400).json({ error: "Request body required (send JSON)" });
    }
    if (!name || !email || !password || age === undefined) {
      return res.status(400).json({ error: "Name, email, password and age are required." });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: "Email already registered." });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed, age, role });
    const userObj = user.toObject();
    delete userObj.password;

    return res.status(201).json({ message: "User created", user: userObj });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!req.body) return res.status(400).json({ error: "Request body required (send JSON)" });
    if (!email || !password) return res.status(400).json({ error: "Email and password required." });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials." });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials." });

    const token = signToken(user);
    const userObj = user.toObject();
    delete userObj.password;

    return res.json({ message: "Login successful", token, user: userObj });
  } catch (err) {
    next(err);
  }
};
