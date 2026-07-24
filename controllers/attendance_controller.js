const { Attendance, Class } = require("../models/index");
const { Op } = require("sequelize");

// 1. Fetch all attendance records from the database
const getAllAttendance = async (req, res) => {
  try {
    const { classId, subjectId } = req.query;
    const whereClause = {};

    if (classId) whereClause.classid = classId;
    if (subjectId) whereClause.subjectid = subjectId;

    const data = await Attendance.findAll({ where: whereClause });

    // Map backend fields to frontend expected fields
    const mappedData = data.map((record) => {
      // Return YYYY-MM-DD for the frontend to handle with standard date pipes/parsers
      let dateStr = "";
      if (record.attendent_date instanceof Date) {
        const d = record.attendent_date;
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        dateStr = `${year}-${month}-${day}`;
      }

      return {
        student_id: record.studentid,
        class_id: record.classid,
        subject_id: record.subjectid,
        attendance_date: dateStr,
        status: record.attendent_status,
        id: record.attendanceid,
        full_timestamp: record.attendent_date,
      };
    });

    res.json(mappedData);
  } catch (err) {
    // Return 500 if there is a database connection issue
    res.status(500).json({ error: err.message });
  }
};

// ... (getAttendanceById, createAttendance, updateAttendance, deleteAttendance remain largely unchanged)
// But I'll include them to maintain the file flow if needed, or just focus on the requested change.
// I'll keep the existing exports and other methods as they are unless they need timestamp fixes.

// 2. Fetch a single attendance record using its Primary Key (ID)
const getAttendanceById = async (req, res) => {
  try {
    const data = await Attendance.findByPk(req.params.id);
    if (!data) return res.status(404).json({ message: "Record not found" });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Create a new attendance entry (checks studentid, status, date, etc.)
const createAttendance = async (req, res) => {
  try {
    // Ensure we use a full timestamp if not provided
    const body = { ...req.body };
    if (!body.attendent_date) {
      body.attendent_date = new Date();
    }
    const data = await Attendance.create(body);
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// 4. Update an existing attendance record by its ID
const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const body = { ...req.body };
    // Optionally update the timestamp on status change?
    // User mostly wants the INITIAL mark time or the LATEST update time.
    // Usually, real-time date means "current time" when performed.
    body.attendent_date = new Date();

    await Attendance.update(body, { where: { attendanceid: id } });
    res.json({ message: "Attendance updated successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// 5. Delete an attendance record from the database
const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    await Attendance.destroy({ where: { attendanceid: id } });
    res.json({ message: "Attendance deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 6. Bulk create or update attendance records
const bulkCreateAttendance = async (req, res) => {
  try {
    const { records } = req.body;
    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ error: "Invalid data format." });
    }

    const results = [];
    const classTeacherMap = new Map();
    const now = new Date();

    for (const record of records) {
      const {
        student_id,
        class_id,
        subject_id,
        attendance_date, // This is 'DD-MM-YYYY' from frontend
        status,
        teacher_id: providedTeacherId,
      } = record;

      // Format: studentId_date_subjectId (date is YYYY-MM-DD from frontend)
      // Strip any non-date characters (e.g. trailing '%') from input
      const cleanDate = attendance_date.replace(/[^0-9\-]/g, "");
      const dateParts = cleanDate.split("-");
      if (dateParts.length !== 3) continue;

      const [year, month, day] = dateParts;
      const dateString = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

      // Merge UI Date with current Time (to keep specific time but on the correct day)
      const combinedDate = new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day),
        now.getHours(),
        now.getMinutes(),
        now.getSeconds(),
      );

      let teacher_id = providedTeacherId;
      if (!teacher_id && class_id) {
        if (classTeacherMap.has(class_id)) {
          teacher_id = classTeacherMap.get(class_id);
        } else {
          const classData = await Class.findByPk(class_id);
          if (classData) {
            teacher_id = classData.teacherid;
            classTeacherMap.set(class_id, teacher_id);
          }
        }
      }

      // Find existing record by student, class, subject and date part
      const existing = await Attendance.findOne({
        where: {
          studentid: student_id,
          classid: class_id,
          subjectid: subject_id,
          attendent_date: {
            [Op.like]: `${dateString}%`,
          },
        },
      });

      if (existing) {
        await existing.update({
          attendent_status: status,
          teacherid: teacher_id,
          attendent_date: combinedDate, // Keep UI day but update timestamp
        });
        results.push({ student_id, date: attendance_date, status: "updated" });
      } else {
        await Attendance.create({
          studentid: student_id,
          classid: class_id,
          subjectid: subject_id,
          attendent_date: combinedDate,
          attendent_status: status,
          teacherid: teacher_id,
        });
        results.push({ student_id, date: attendance_date, status: "created" });
      }
    }

    res.json({ message: "Batch attendance processed successfully", results });
  } catch (err) {
    console.error("Bulk save error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Export all functions so the Router can use them
module.exports = {
  getAllAttendance,
  getAttendanceById,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  bulkCreateAttendance,
};
