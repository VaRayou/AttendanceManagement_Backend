const {DataTypes}=require("sequelize");
const sequelize=require("../config/db");
  const Teacher = sequelize.define("Teacher", {
    teacherid: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    teachername_kh: DataTypes.STRING,
    teachername_en: DataTypes.STRING,
    gender: DataTypes.STRING,
    phone: DataTypes.STRING,
    email: DataTypes.STRING
  }, {
    tableName: "teacher_tbl",
    timestamps: false
  });
    module.exports=Teacher;