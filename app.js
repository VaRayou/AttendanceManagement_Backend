const express = require("express");
const bcrypt = require("bcryptjs");
const sequelize = require("./config/db"); // Your database connection
const {
  Student,
  Teacher,
  Class,
  Subject,
  Attendance,
  User,
} = require("./models/index");

const app = express();
const cors = require("cors"); // Import CORS

// Enable CORS for all routes, all origins, standard methods & headers
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 1. Middleware
// Essential: This allows Express to parse JSON data sent in Postman/Frontend
app.use(express.json());

// 2. Database Connection & Sync
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully.");

    // Sync models with database — use force: false in production
    await sequelize.sync({ force: false });

    await ensureAdminUser();

    const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
    await listenOnAvailablePort(PORT, 10);
  } catch (err) {
    console.error("❌ Unable to connect to the database:", err);
    if (err?.parent?.code === "ECONNREFUSED" || err?.original?.code === "ECONNREFUSED") {
      console.error(
        "   → MySQL connection refused. Make sure MySQL is running and listening on",
        `${process.env.DB_HOST || "127.0.0.1"}:${process.env.DB_PORT || 3306}`,
      );
      console.error("   → On Windows, run: net start MySQL80");
    }
    process.exit(1);
  }
}

async function ensureAdminUser() {
  const defaultAdmin = {
    username: process.env.ADMIN_USERNAME || "admin",
    email: process.env.ADMIN_EMAIL || "admin@atd.com",
    password: process.env.ADMIN_PASSWORD || "admin123",
  };

  const existingAdmin = await User.findOne({
    where: {
      username: defaultAdmin.username,
    },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(defaultAdmin.password, 10);
    await User.create({
      username: defaultAdmin.username,
      email: defaultAdmin.email,
      password: hashedPassword,
    });
    console.log(`✅ Default admin created: ${defaultAdmin.username} / ${defaultAdmin.password}`);
  } else {
    console.log(`ℹ️ Admin user already exists: ${existingAdmin.username}`);
  }
}

async function listenOnAvailablePort(startPort, maxRetries = 10) {
  for (let port = startPort; port < startPort + maxRetries; port++) {
    try {
      await new Promise((resolve, reject) => {
        const server = app.listen(port, () => {
          console.log(`🚀 Server is running on http://localhost:${port}`);
          resolve(server);
        });
        server.on("error", reject);
      });
      return;
    } catch (err) {
      if (err.code === "EADDRINUSE") {
        console.warn(`⚠️ Port ${port} is already in use. Trying ${port + 1}...`);
        continue;
      }
      throw err;
    }
  }

  throw new Error(`No available ports found between ${startPort} and ${startPort + maxRetries - 1}`);
}

// 3. Register Routes
// We mount each module's routes to a specific URL path
app.use("/api/auth", require("./routes/auth_routes"));
app.use("/api/student-portal", require("./routes/student_portal_routes"));
app.use("/api/students", require("./routes/student_routes"));
app.use("/api/teachers", require("./routes/teacher_routes"));
app.use("/api/classes", require("./routes/class_routes"));
app.use("/api/subjects", require("./routes/subject_routes"));
app.use("/api/attendance", require("./routes/attendance_routes"));
app.use("/api/dashboard", require("./routes/dashboard_routes"));
app.use("/api/telegram", require("./routes/telegram.routes"));

// 4. Default Route (Check if server is alive)
app.get("/", (req, res) => {
  res.send("Welcome to the School Management System API");
});

// 5. 404 Error Handler
// If the user types a URL that doesn't exist, return this JSON
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

startServer();
