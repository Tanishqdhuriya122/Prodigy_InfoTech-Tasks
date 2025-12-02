const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const registerHandler = authController.register || authController;
const loginHandler = authController.login || (authController.login === undefined ? authController : authController.login);


// DEBUG: remove after you're done
// console.log("DEBUG authController:", authController);
// console.log("DEBUG typeof register:", typeof authController.register);
// console.log("DEBUG typeof login:", typeof authController.login);

router.post("/register", authController.register);
router.post("/login", authController.login);

module.exports = router;
