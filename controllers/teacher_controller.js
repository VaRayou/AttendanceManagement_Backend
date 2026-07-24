const { Teacher } = require("../models/index");
const { Op } = require("sequelize");
// 1. Get a list of all teachers
const getAllTeachers = async (req, res) => {
    try {
        const { page, size, name } = req.query;
        const limit = Math.max(1, Number(size) || 10);
        const pageNum = Math.max(1, Number(page) || 1);
        const offset = (pageNum - 1) * limit;

        // Add filtering logic to support the search bar
        const whereClause = name ? {
            [Op.or]: [
                { teachername_kh: { [Op.like]: `%${name}%` } },
                { teachername_eng: { [Op.like]: `%${name}%` } }
            ]
        } : {};

        const { count, rows } = await Teacher.findAndCountAll({
            where: whereClause,
            limit: limit,
            offset: offset,
            order: [['teacherid', 'DESC']]
        });

        // This format matches what your Angular component expects
        res.json({
            teachers: rows,       // This is what the frontend loops over
            totalItems: count,
            totalPages: Math.ceil(count / limit)
        });
    } catch (err) {
        console.error("Teacher Fetch Error:", err);
        res.status(500).json({ error: err.message });
    }
};
// 2. Search for one specific teacher by ID
const getTeacherById = async (req, res) => {
    try {
        const data = await Teacher.findByPk(req.params.id);
        if (!data) return res.status(404).json({ message: "Teacher not found" });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// 3. Register a new teacher in the system
const createTeacher = async (req, res) => {
    try {
        const data = await Teacher.create(req.body);
        res.status(201).json(data);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
// 4. Update teacher details
const updateTeacher = async (req, res) => {
    try {
        await Teacher.update(req.body, { where: { teacherid: req.params.id } });
        res.json({ message: "Updated" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
// 5. Remove a teacher from the database
const deleteTeacher = async (req, res) => {
    try {
        await Teacher.destroy({ where: { teacherid: req.params.id } });
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAllTeachers, getTeacherById, createTeacher, updateTeacher, deleteTeacher };