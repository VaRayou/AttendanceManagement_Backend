const { Subject } = require("../models/index");
// 1. Get a list of all subjects
const getAllSubjects = async (req, res) => {
    try {
        const data = await Subject.findAll();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// 2. Search for one specific subject by ID

const getSubjectById = async (req, res) => {
    try {
        const data = await Subject.findByPk(req.params.id);
        if (!data) return res.status(404).json({ message: "Subject not found" });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// 3. Register a new subject in the system

const createSubject = async (req, res) => {
    try {
        const data = await Subject.create(req.body);
        res.status(201).json(data);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
// 4. Update subject details
const updateSubject = async (req, res) => {
    try {
        await Subject.update(req.body, { where: { subjectid: req.params.id } });
        res.json({ message: "Updated" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
// 5. Remove a subject from the database

const deleteSubject = async (req, res) => {
    try {
        await Subject.destroy({ where: { subjectid: req.params.id } });
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
     getAllSubjects,
      getSubjectById,
       createSubject, 
       updateSubject,
        deleteSubject };