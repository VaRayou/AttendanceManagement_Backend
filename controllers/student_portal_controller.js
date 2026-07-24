const { Attendance, Subject, Teacher, Class } = require("../models/index");

const StudentPortalController = {
  // Get attendance for the logged-in student
  getMyAttendance: async (req, res) => {
    try {
      const studentId = req.student.id;

      console.log("Fetching attendance for studentId:", studentId);

      const attendance = await Attendance.findAll({
        where: { studentid: studentId },
        attributes: [
          "attendanceid",
          "attendent_date",
          "attendent_status",
          "subjectid",
          "teacherid",
          "classid",
        ],
        include: [
          { model: Subject, attributes: ["subjectname"] },
          { model: Teacher, attributes: ["teachername_en"] },
          { model: Class, attributes: ["classname"] },
        ],
        order: [["attendent_date", "DESC"]],
      });

      console.log(`Found ${attendance.length} attendance records`);

      // Group or format for professional view if needed
      const formattedAttendance = attendance.map((rec) => ({
        id: rec.attendanceid,
        date: rec.attendent_date,
        subject: rec.Subject?.subjectname || "Unknown",
        teacher: rec.Teacher?.teachername_en || "Unknown",
        status: rec.attendent_status,
        class: rec.Class?.classname || "Unknown",
      }));

      res.json({
        success: true,
        data: formattedAttendance,
      });
    } catch (error) {
      console.error("Get student attendance error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  },

  // Get attendance summary for dashboard
  getAttendanceSummary: async (req, res) => {
    try {
      const studentId = req.student.id;
      console.log("Fetching attendance summary for studentId:", studentId);

      const total = await Attendance.count({ where: { studentid: studentId } });
      const present = await Attendance.count({
        where: {
          studentid: studentId,
          attendent_status: "present",
        },
      });

      const rate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

      console.log("Summary results:", { total, present, rate });

      res.json({
        success: true,
        summary: {
          totalClasses: total,
          presentCount: present,
          absentCount: total - present,
          attendanceRate: rate,
        },
      });
    } catch (error) {
      console.error("Get attendance summary error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  },
};

module.exports = StudentPortalController;
