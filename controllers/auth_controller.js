const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Student, Class } = require("../models/index");

// Secret key for JWT (in production, use environment variable)
const JWT_SECRET = "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = "24h";

const AuthController = {
  // Login (Unified for Admin and Student)
login: async (req, res) => {
  try {
    // accept both email and username
    const { email, username, password } = req.body;
    const loginValue = email || username;

    // Validation
    if (!loginValue || !password) {
      return res.status(400).json({
        success: false,
        message: "Username/email and password are required",
      });
    }

    const { Op } = require("sequelize");

    // 1️⃣ Try Admin login
    let user = await User.findOne({
      where: {
        [Op.or]: [
          { email: loginValue },
          { username: loginValue },
        ],
      },
    });

    let role = "admin";
    let userData = null;

    if (user) {
      if (!user.password) {
        return res.status(401).json({
          success: false,
          message: "Admin account not properly set up.",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid username/email or password",
        });
      }

      userData = {
        id: user.id,
        username: user.username,
        email: user.email,
      };
    } 
    else {
      // 2️⃣ Try Student login (email only)
      const student = await Student.findOne({
        where: { email: loginValue },
        include: [{ model: Class, attributes: ["classname"] }],
      });

      if (student) {
        role = "student";

        if (!student.password) {
          return res.status(401).json({
            success: false,
            message: "Account not activated. Please contact admin.",
          });
        }

        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) {
          return res.status(401).json({
            success: false,
            message: "Invalid username/email or password",
          });
        }

        userData = {
          id: student.studentid,
          name_eng: student.studentname_eng,
          name_kh: student.studentname_kh,
          email: student.email,
          gender: student.gender,
          className: student.Class?.classname || "Unknown",
        };
      }
    }

    // ❌ Not found
    if (!userData) {
      return res.status(401).json({
        success: false,
        message: "Invalid username/email or password",
      });
    }

    // 3️⃣ Generate JWT
    const token = jwt.sign(
      {
        id: userData.id,
        username: userData.username || userData.name_eng,
        email: userData.email,
        role: role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      role,
      user: userData,
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
},

  // Logout (client-side token removal, but we can log it)
  logout: (req, res) => {
    res.json({
      success: true,
      message: "Logout successful",
    });
  },

  // Verify token (middleware)
  verifyToken: (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1]; // Bearer TOKEN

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

      req.user = decoded;
      next();
    });
  },

  // Get current user info
  getCurrentUser: async (req, res) => {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: ["id", "username", "email", "created_at"],
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.json({
        success: true,
        user: user,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  },
};

module.exports = AuthController;
