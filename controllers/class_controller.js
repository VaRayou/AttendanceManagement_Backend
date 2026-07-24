const { Class, Teacher } = require("../models/index");

// 1. Get a list of all classes (e.g., Grade 10, Grade 11)
const getAllClasses = async (req, res) => {
  try {
    const data = await Class.findAll({
      include: [
        {
          model: Teacher,
          attributes: ["teachername_en", "teachername_kh"],
        },
      ],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Search for one specific class by ID
const getClassById = async (req, res) => {
  try {
    const data = await Class.findByPk(req.params.id);
    if (!data) return res.status(404).json({ message: "Class not found" });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Register a new class in the system
const createClass = async (req, res) => {
  try {
    const data = await Class.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// 4. Update class details (like changing the classroom or teacherid)
const updateClass = async (req, res) => {
  try {
    const { id } = req.params;
    await Class.update(req.body, { where: { classid: id } });
    res.json({ message: "Class updated successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// 5. Remove a class from the database
const deleteClass = async (req, res) => {
  try {
    const { id } = req.params;
    await Class.destroy({ where: { classid: id } });
    res.json({ message: "Class deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Group and export
module.exports = {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
};
