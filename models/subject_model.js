const {DataTypes}=require("sequelize");
const sequelize=require("../config/db");
  const Subject = sequelize.define("Subject", {
    subjectid: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    subjectname: DataTypes.STRING,
    description: DataTypes.STRING
  }, {
    tableName: "subject_tbl",
    timestamps: false
  });

    module.exports=Subject;