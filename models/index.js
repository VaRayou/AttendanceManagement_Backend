const sequelize = require("../config/db");
const { DataTypes } = require("sequelize");

// 1. Import all your models
const Student = require("./student_model");
const Teacher = require("./teacher_model");
const Class = require("./class_model");
const Subject = require("./subject_model");
const Attendance = require("./attendence_model");
const User = require("./user_model");

// 2. Setup Relationships (Associations) based on your ER Diagram
// Teacher <-> Class
Teacher.hasMany(Class, { foreignKey: "teacherid" });
Class.belongsTo(Teacher, { foreignKey: "teacherid" });

// Class <-> Student
Class.hasMany(Student, { foreignKey: "classid" });
Student.belongsTo(Class, { foreignKey: "classid" });

// Attendance Links (constraints disabled because frontend schedule
// uses hardcoded subject/teacher IDs that may not exist in DB yet)
Student.hasMany(Attendance, { foreignKey: "studentid", constraints: false });
Attendance.belongsTo(Student, { foreignKey: "studentid", constraints: false });

Teacher.hasMany(Attendance, { foreignKey: "teacherid", constraints: false });
Attendance.belongsTo(Teacher, { foreignKey: "teacherid", constraints: false });

Subject.hasMany(Attendance, { foreignKey: "subjectid", constraints: false });
Attendance.belongsTo(Subject, { foreignKey: "subjectid", constraints: false });

Class.hasMany(Attendance, { foreignKey: "classid", constraints: false });
Attendance.belongsTo(Class, { foreignKey: "classid", constraints: false });

// 3. Export everything
module.exports = {
  sequelize,
  Student,
  Teacher,
  Class,
  Subject,
  Attendance,
  User,
};
