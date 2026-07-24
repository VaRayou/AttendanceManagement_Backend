const express = require("express");
const router = express.Router();
const { 
    getAllClasses, 
    getClassById, 
    createClass, 
    updateClass, 
    deleteClass 
} = require("../controllers/class_controller");

const db = require('../config/db');

router.get('/', getAllClasses);           // List all classes
router.post('/', createClass);            // Add new class (e.g., Grade 12A)
router.get('/:id', getClassById);         // Get class info by ID
router.put('/:id', updateClass);          // Change class name or teacher
router.delete('/:id', deleteClass);       // Delete a class
// 2. Fix the path to just '/class/:id'
router.get('/class/:id', async (req, res) => {
  try {
    const classId = req.params.id;
    const [rows] = await db.query("SELECT * FROM student_tbl WHERE classid = ?", { replacements: [classId] });
    res.json(rows);
  } catch (err) {
    console.error("Backend Error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;