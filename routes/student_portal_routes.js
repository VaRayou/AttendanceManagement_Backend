const express = require("express");
const router = express.Router();
const StudentAuthController = require("../controllers/student_auth_controller");
const StudentPortalController = require("../controllers/student_portal_controller");

// Public routes for students
router.post("/login", StudentAuthController.login);

// Protected routes (require student authentication)
router.get(
  "/profile",
  StudentAuthController.verifyStudentToken,
  StudentAuthController.getProfile,
);
router.get(
  "/attendance",
  StudentAuthController.verifyStudentToken,
  StudentPortalController.getMyAttendance,
);
router.get(
  "/attendance/summary",
  StudentAuthController.verifyStudentToken,
  StudentPortalController.getAttendanceSummary,
);

module.exports = router;
