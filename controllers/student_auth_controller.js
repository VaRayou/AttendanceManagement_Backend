const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Student, Class } = require("../models/index");

const JWT_SECRET = "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = "24h";

const StudentAuthController = {
  // Student Login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Email and password are required",
        });
      }

      // Find student by email
      const student = await Student.findOne({
        where: { email: email },
        include: [{ model: Class, attributes: ["classname"] }],
      });

      if (!student) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // If password is not set (null), deny login
      if (!student.password) {
        return res.status(401).json({
          success: false,
          message: "Account not activated. Please contact admin.",
        });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, student.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Generate JWT token (include role: student)
      const token = jwt.sign(
        {
          id: student.studentid,
          name: student.studentname_eng,
          email: student.email,
          role: "student",
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN },
      );

      res.json({
        success: true,
        message: "Student login successful",
        token: token,
        student: {
          id: student.studentid,
          name_eng: student.studentname_eng,
          name_kh: student.studentname_kh,
          gender: student.gender,
          className: student.Class?.classname || "Unknown",
        },
      });
    } catch (error) {
      console.error("Student login error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  },

  // Verify token middleware (customized for students)
  verifyStudentToken: (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1];

    if (!token) {
      return res.status(403).json({
        success: false,
        message: "No token provided",
      });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired token",
        });
      }

      if (decoded.role !== "student") {
        console.warn("Access denied. Token role:", decoded.role);
        return res.status(403).json({
          success: false,
          message: "Access denied. Student portal only.",
        });
      }

      console.log("Student token verified for ID:", decoded.id);
      req.student = decoded;
      next();
    });
  },

  // Get current student profile
  getProfile: async (req, res) => {
    try {
      const student = await Student.findByPk(req.student.id, {
        include: [{ model: Class, attributes: ["classname"] }],
        attributes: { exclude: ["password"] },
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }

      res.json({
        success: true,
        student: student,
      });
    } catch (error) {
      console.error("Get student profile error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  },
};

module.exports = StudentAuthController;
