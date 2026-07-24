const express = require("express");
const router = express.Router();
const { 
    getAllSubjects, 
    getSubjectById, 
    createSubject, 
    updateSubject, 
    deleteSubject 
} = require("../controllers/subject_controller");

router.get("/", getAllSubjects);          // List all subjects (Math, Khmer, etc.)
router.post("/", createSubject);          // Add new subject
router.get("/:id", getSubjectById);       // Get subject details
router.put("/:id", updateSubject);        // Edit subject name
router.delete("/:id", deleteSubject);     // Remove subject

module.exports = router;