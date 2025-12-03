
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");


// Protected routes
router.get("/", authenticate, authorize("admin"), userController.getAllUsers);     // admin only
router.get("/me", authenticate, (req, res) => res.json(req.user));                // logged-in user's profile
router.get("/:id", authenticate, async (req, res, next) => {
  // Allow admins or the user themselves to view
  const id = req.params.id;
  if (req.user._id.toString() !== id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  return userController.getUserById(req, res, next);
});
router.put("/:id", authenticate, userController.updateUser);   // inside controller check ownership/role
router.delete("/:id", authenticate, authorize("admin"), userController.deleteUser); // admin deletes
module.exports = router;
