const bcrypt = require("bcryptjs");
const { Student } = require("./models/index");

async function seedStudents() {
  try {
    // Sync the model first!
    await Student.sync({ alter: true });
    console.log("✅ Student table synced.");

    const password = await bcrypt.hash("student123", 10);

    // Find all students who don't have an email yet
    const students = await Student.findAll();

    console.log(`Found ${students.length} students. Updating credentials...`);

    for (const student of students) {
      // Use student ID or name to generate a unique email if not present
      if (!student.email) {
        const generatedEmail = `student${student.studentid}@school.com`;
        await student.update({
          email: generatedEmail,
          password: password,
        });
        console.log(
          `Updated student ${student.studentname_eng}: Email: ${generatedEmail}, Password: student123`,
        );
      }
    }

    console.log("✅ Student credentials updated successfully.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding students:", error);
    process.exit(1);
  }
}

seedStudents();
