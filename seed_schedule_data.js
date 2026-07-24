const { Teacher, Subject, sequelize } = require("./models/index");

async function seed() {
  try {
    await sequelize.authenticate();
    console.log("Connected to database.");

    const teachers = [
      { name: "ONG", kh: "អុង" },
      { name: "PANHAVUTH", kh: "បញ្ញាវុធ" },
      { name: "Run Rotha", kh: "រុន​ រដ្ធា" }, // Existing
      { name: "SOPHORN", kh: "សុភ័ណ្ឌ" },
      { name: "ROM", kh: "រម្យ" },
      { name: "LENG", kh: "ឡេង" },
      { name: "BORA", kh: "បូរ៉ា" },
      { name: "CS", kh: "ស៊ីអេស" },
      { name: "DY SOKHA", kh: "ឌី សុខា" },
    ];

    console.log("Seeding teachers...");
    const teacherMap = {};
    for (const t of teachers) {
      const [teacher] = await Teacher.findOrCreate({
        where: { teachername_en: t.name },
        defaults: {
          teachername_kh: t.kh,
          gender: "M",
          phone: "000000000",
          email: `${t.name.toLowerCase().replace(" ", "")}@gmail.com`,
        },
      });
      teacherMap[t.name] = teacher.teacherid;
      console.log(`Teacher ${t.name} ID: ${teacher.teacherid}`);
    }

    const subjects = [
      { id: 10, name: "A-2D" },
      { id: 11, name: "SM II" },
      { id: 12, name: "J I" },
      { id: 13, name: "WBD I" },
      { id: 14, name: "O I" },
      { id: 15, name: "SA I" },
      { id: 16, name: "MIS" },
      { id: 17, name: "IS" },
      { id: 18, name: "NET III" },
    ];

    console.log("Ensuring subjects...");
    for (const s of subjects) {
      const [subject] = await Subject.findOrCreate({
        where: { subjectid: s.id },
        defaults: { subjectname: s.name },
      });
      // Update name to match image exactly if it was different
      if (subject.subjectname !== s.name) {
        await subject.update({ subjectname: s.name });
      }
      console.log(`Subject ${s.name} ID: ${subject.subjectid}`);
    }

    console.log("\n--- DATA FOR FRONTEND schedule_data.ts ---\n");
    console.log(JSON.stringify({ teacherMap }, null, 2));

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();
