const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Attendance = sequelize.define("Attendance", {
    attendanceid: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentid: DataTypes.INTEGER,
    classid: DataTypes.INTEGER,
    subjectid: DataTypes.INTEGER,
    teacherid: DataTypes.INTEGER,
    attendent_date: DataTypes.DATE, // Fixed: sequelize.DATE -> DataTypes.DATE
    attendent_status: DataTypes.STRING   
}, {
    tableName: "attendance_tbl",
    timestamps: false
});

module.exports = Attendance;