const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboard_controller");

// GET /api/dashboard/stats
router.get("/stats", dashboardController.getDashboardSummary);

// GET /api/dashboard/activity
router.get("/activity", dashboardController.getRecentActivity);

module.exports = router;