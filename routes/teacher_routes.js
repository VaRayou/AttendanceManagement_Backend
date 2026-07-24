const express = require("express");
const router = express.Router();
const { 
    getAllTeachers, 
    getTeacherById, 
    createTeacher, 
    updateTeacher, 
    deleteTeacher 
} = require("../controllers/teacher_controller");

// Route Definitions
router.get("/", getAllTeachers);          // List all teachers
router.post("/", createTeacher);          // Add new teacher
router.get("/:id", getTeacherById);       // Get one teacher by ID
router.put("/:id", updateTeacher);        // Update teacher details
router.delete("/:id", deleteTeacher);     // Remove teacher

module.exports = router;