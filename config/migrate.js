const sequelize = require("./db");
// Ensure these filenames match exactly what is in your folder
const Teacher = require("../models/teacher_model");
const Attendance = require("../models/attendent_model");
const Subject = require("../models/subject_model");
const Student = require("../models/student_model");
const Class = require("../models/class_model");

(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅Database connected. Starting sync...");

    // Sync all models to the database
    await sequelize.sync({ alter: true });
    console.log("Migration completed successfully");

    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
})();