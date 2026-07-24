const {
  Student,
  Teacher,
  Class,
  Subject,
  Attendance,
} = require("../models/index");
const { Op } = require("sequelize");
const sequelize = require("../config/db");

// 1. Get Dashboard Summary (Counts and basic stats)
const getDashboardSummary = async (req, res) => {
  try {
    // Run count queries in parallel for efficiency
    const [studentCount, teacherCount, classCount, subjectCount] =
      await Promise.all([
        Student.count(),
        Teacher.count(),
        Class.count(),
        Subject.count(),
      ]);

    // Calculate Attendance Rate (Overall)
    // Formula: (Present / Total Records) * 100
    const totalAttendance = await Attendance.count();
    const presentAttendance = await Attendance.count({
      where: { attendent_status: "present" },
    });

    const attendanceRate =
      totalAttendance > 0
        ? ((presentAttendance / totalAttendance) * 100).toFixed(1)
        : 0;

    res.json({
      totalStudents: studentCount,
      totalTeachers: teacherCount,
      totalClasses: classCount,
      totalSubjects: subjectCount,
      attendanceRate: attendanceRate,
    });
  } catch (err) {
    console.error("Dashboard Summary Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// 2. Get Recent Activity (Latest 5 attendance records)
const getRecentActivity = async (req, res) => {
  try {
    const recent = await Attendance.findAll({
      limit: 5,
      order: [
        ["attendent_date", "DESC"],
        ["attendanceid", "DESC"],
      ], // Latest first
      include: [
        {
          model: Student,
          attributes: ["studentname_eng", "gender"],
          include: [{ model: Class, attributes: ["classname"] }],
        },
      ],
      where: {
        attendent_status: "present", // Show positive activity mostly
      },
    });

    // Remap for frontend easy consumption
    const activity = recent.map((rec) => ({
      id: rec.attendanceid,
      studentName: rec.Student?.studentname_eng || "Unknown",
      className: rec.Student?.Class?.classname || "Unknown Class",
      gender: rec.Student?.gender,
      date: rec.attendent_date,
      status: rec.attendent_status,
      timestamp: rec.attendent_date, // or created_at if available
    }));

    res.json(activity);
  } catch (err) {
    console.error("Dashboard Activity Error:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getDashboardSummary,
  getRecentActivity,
};
