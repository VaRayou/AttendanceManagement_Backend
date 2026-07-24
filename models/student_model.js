const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Student = sequelize.define(
  "Student",
  {
    studentid: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    studentname_kh: DataTypes.STRING,
    studentname_eng: DataTypes.STRING,
    gender: DataTypes.STRING,
    classid: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true, // Allow null for existing records during migration
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true, // Allow null for existing records during migration
    },
  },
  {
    tableName: "student_tbl",
    timestamps: false,
    hooks: {
      afterCreate: async (student, options) => {
        let needsUpdate = false;
        const updates = {};

        if (!student.email) {
          updates.email = `student${student.studentid}@school.com`;
          needsUpdate = true;
        }

        if (!student.password) {
          const bcrypt = require("bcryptjs");
          updates.password = await bcrypt.hash("student123", 10);
          needsUpdate = true;
        }

        if (needsUpdate) {
          await Student.update(updates, {
            where: { studentid: student.studentid },
            transaction: options.transaction,
          });
        }
      },
    },
  },
);

module.exports = Student;
