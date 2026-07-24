const { Student, Class } = require("../models/index");
const ClassSchema = require("../models/class_model");
const { Op } = require("sequelize");

/**
 * 1. GET ALL STUDENTS
 * Fetch every student record from the database.
 * We include the Class model to see the class name instead of just the ID.
 */
const getStudentsByClass = async (req, res) => {
  const classId = req.params.id;
  try {
    const students = await Student.findAll({
      where: { classid: classId },
    });

    console.log(`Found ${students.length} students for class: ${classId}`);
    res.json(students);
  } catch (error) {
    console.error("Error in getStudentsByClass:", error);
    res.status(500).json({ message: error.message });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const name = req.query.name || ""; // 1. Catch the 'name' from the URL
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;

    // 2. Define the Search Condition
    const searchFilter = name
      ? {
          [Op.or]: [
            { studentname_kh: { [Op.like]: `%${name}%` } },
            { studentname_eng: { [Op.like]: `%${name}%` } },
          ],
        }
      : {};

    const { count, rows } = await Student.findAndCountAll({
      where: searchFilter, // 3. CRITICAL: Apply the filter here
      limit: size,
      offset: offset,
      order: [["studentid", "DESC"]],
      include: [{ model: Class, attributes: ["classname"] }],
    });

    res.json({
      totalItems: count,
      totalPages: Math.ceil(count / size),
      students: rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
/**
 * 2. GET STUDENT BY ID
 * Find one specific student using their Primary Key (ID).
 */
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params; // Get ID from URL (e.g., /api/students/2)
    const data = await Student.findByPk(id, {
      include: [{ model: Class, attributes: ["classname"] }],
    });

    if (!data) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * 3. CREATE STUDENT
 * Take JSON data from the request body and save it as a new row in MySQL.
 */
const createStudent = async (req, res) => {
  try {
    // req.body contains { studentname_kh, gender, classid, etc. }
    const data = await Student.create(req.body);
    // 201 = Successfully Created
    res.status(201).json(data);
  } catch (err) {
    // 400 = Bad Request (missing required fields)
    res.status(400).json({ error: err.message });
  }
};

/**
 * 4. UPDATE STUDENT
 * Change the information of an existing student based on their ID.
 */
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await Student.update(req.body, {
      where: { studentid: id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: "Student not found or no changes made" });
    }
    res.status(200).json({ message: "Student updated successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * 5. DELETE STUDENT
 * Remove a student record permanently from the database.
 */
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Student.destroy({
      where: { studentid: id },
    });

    if (deleted === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.status(200).json({ message: "Student deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// import student by csv file

const importByCSVFile = async (req, res) => {
  try {
    const data = req.csvData ? JSON.parse(req.csvData) : [];

    // Get unique class names from csv
    console.log("debuging here data 1 ");
    const classNames = [
      ...new Set(data.map((item) => (item.class || "").trim()).filter(Boolean)),
    ];

    // Find existing classes
    const existing = await ClassSchema.findAll({
      where: {
        classname: { [Op.in]: classNames },
      },
      attributes: ["classid", "classname"],
    });

    console.log("debuging here data 2 ");

    // Build map from existing
    const classMap = {};
    existing.forEach((c) => {
      classMap[c.classname] = c.classid;
    });

    // Create missing classes
    const missing = classNames.filter((name) => !classMap[name]);

    if (missing.length > 0) {
      await ClassSchema.bulkCreate(
        missing.map((name) => ({ classname: name })),
        { ignoreDuplicates: true }, // needs UNIQUE on class_name
      );
    }

    // Re-fetch to get IDs for newly created ones
    const all = await ClassSchema.findAll({
      where: {
        classname: { [Op.in]: classNames },
      },
      attributes: ["classid", "classname"],
    });

    all.forEach((c) => {
      classMap[c.classname] = c.classid;
    });

    // Map student data
    const studentsData = data.map((item) => {
      const className = (item.class || "").trim();

      return {
        studentname_kh: item.first_name,
        studentname_eng: item.last_name,
        gender: item.gender,
        classid: classMap[className] || null, // or throw error if you want
      };
    });

    // Create students
    const created = await Student.bulkCreate(studentsData, {
      ignoreDuplicates: true,
      validate: true,
      individualHooks: true, // This will trigger the afterCreate hook for each student
    });

    res.status(200).json({
      statusCode: 200,
      message: "CSV data parsed successfully",
      createdCount: created.length,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error import csv file : ",
      error: error.message,
    });
  }
};

// Export all functions in an object for the router to use
module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  importByCSVFile,
};
