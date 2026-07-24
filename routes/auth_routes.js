const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/auth_controller");

// Public routes
router.post("/login", AuthController.login);
router.post("/logout", AuthController.logout);

// Protected routes (require authentication)
router.get("/me", AuthController.verifyToken, AuthController.getCurrentUser);

module.exports = router;
