// Script to update user password
const sequelize = require("./config/db");
const bcrypt = require("bcryptjs");

async function updatePassword() {
  try {
    // ========================================
    // CHANGE THESE VALUES:
    const USERNAME = "admin"; // Username to update
    const NEW_PASSWORD = "admin123"; // New password
    // ========================================

    console.log(`🔧 Updating password for user: ${USERNAME}...`);

    // Hash the new password
    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, 10);

    // Update the password
    const [result] = await sequelize.query(`
      UPDATE users 
      SET password = '${hashedPassword}' 
      WHERE username = '${USERNAME}'
    `);

    if (result.affectedRows > 0) {
      console.log("✅ Password updated successfully!");
      console.log(`\n📝 New login credentials:`);
      console.log(`   Username: ${USERNAME}`);
      console.log(`   Password: ${NEW_PASSWORD}\n`);
    } else {
      console.log("❌ User not found!");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error updating password:", error);
    process.exit(1);
  }
}

updatePassword();
