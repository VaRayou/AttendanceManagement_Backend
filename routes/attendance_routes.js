const express = require("express");
const router = express.Router();
const {
  getAllAttendance,
  getAttendanceById,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  bulkCreateAttendance,
} = require("../controllers/attendance_controller");

router.get("/", getAllAttendance); // See all attendance history
router.post("/", createAttendance); // Mark a student as Present/Absent
router.post("/bulk", bulkCreateAttendance); // Bulk save attendance
router.get("/:id", getAttendanceById); // View specific record
router.put("/:id", updateAttendance); // Fix an attendance mistake
router.delete("/:id", deleteAttendance); // Delete a record

module.exports = router;
