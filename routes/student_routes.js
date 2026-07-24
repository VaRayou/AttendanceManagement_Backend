const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload.middleware");
const csvToJson = require("../middleware/csvToJson");
const db = require("../config/db"); // Ensure this path is correct

// Import functions from the controller
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  importByCSVFile,
} = require("../controllers/student_controller");

// --- Standard CRUD Endpoints ---
// Mounted on /api/students
router.get("/", getAllStudents);
router.get("/:id", getStudentById);
router.post("/", createStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

// --- The Fix for Attendance ---
/**
 * GET /api/students/class/:id
 * Note: We do NOT put "/students" here because the router
 * is already prefixed with "/api/students" in your app.js
 */
router.get("/class/:id", async (req, res) => {
  try {
    const { Student } = require("../models/index");
    const classId = req.params.id;

    const students = await Student.findAll({
      where: { classid: classId },
      attributes: [
        "studentid",
        "studentname_kh",
        "studentname_eng",
        "gender",
        "classid",
      ],
    });

    console.log(`Fetched ${students.length} students for class ${classId}`);
    res.json(students);
  } catch (err) {
    console.error("Database Query Error:", err);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: err.message });
  }
});

// CSV Import
router.post("/import-csv", upload.single("file"), csvToJson, importByCSVFile);

module.exports = router;
