// // Script to create users table and insert admin user
// const sequelize = require("./config/db");
// const bcrypt = require("bcryptjs");

// async function setupDatabase() {
//   try {
//     console.log("🔧 Setting up users table...");

//     // Create users table
//     await sequelize.query(`
//       CREATE TABLE IF NOT EXISTS users (
//         id INT PRIMARY KEY AUTO_INCREMENT,
//         username VARCHAR(50) UNIQUE NOT NULL,
//         email VARCHAR(100) UNIQUE NOT NULL,
//         password VARCHAR(255) NOT NULL,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       )
//     `);

//     console.log("✅ Users table created successfully");

//     // Hash the password
//     const hashedPassword = await bcrypt.hash("admin123", 10);

//     // Insert admin user (using INSERT IGNORE to avoid duplicate errors)
//     await sequelize.query(`
//       INSERT IGNORE INTO users (username, email, password)
//       VALUES ('admin', 'admin@atd.com', '${hashedPassword}')
//     `);

//     console.log("✅ Admin user created successfully");
//     console.log("\n📝 Login credentials:");
//     console.log("   Email: admin@atd.com");
//     console.log("   Username: admin");
//     console.log("   Password: admin123\n");

//     // Verify the user was created
//     const [users] = await sequelize.query(
//       "SELECT id, username, email FROM users",
//     );
//     console.log("👥 Users in database:", users);

//     process.exit(0);
//   } catch (error) {
//     console.error("❌ Error setting up database:", error);
//     process.exit(1);
//   }
// }

// setupDatabase();
