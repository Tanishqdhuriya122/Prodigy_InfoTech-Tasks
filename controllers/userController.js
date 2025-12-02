// controllers/userController.js
const User = require("../models/User");

// Get all users (admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password -__v");
    return res.json(users);
  } catch (err) { next(err); }
};

// Get user by id
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password -__v");
    if (!user) return res.status(404).json({ error: "User not found." });
    return res.json(user);
  } catch (err) {
    return res.status(400).json({ error: "Invalid user ID" });
  }
};

// Update user (allow self or admin)
exports.updateUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    // ownership check: allow if same user or admin
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { name, email, age } = req.body;
    // Optionally validate email format here
    const updated = await User.findByIdAndUpdate(
      id,
      { name, email, age },
      { new: true, runValidators: true }
    ).select("-password -__v");

    if (!updated) return res.status(404).json({ error: "User not found." });
    return res.json({ message: "User updated", user: updated });
  } catch (err) {
    return res.status(400).json({ error: "Invalid user ID or data" });
  }
};

// Delete user (admin only in route)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found." });
    return res.json({ message: "User deleted" });
  } catch (err) {
    return res.status(400).json({ error: "Invalid user ID" });
  }
};
