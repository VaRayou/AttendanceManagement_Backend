const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Class = sequelize.define("Class", {
    classid: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    classname: DataTypes.STRING,
    room: DataTypes.STRING,
    teacherid: DataTypes.INTEGER
}, {
    tableName: "class_tbl",
    timestamps: false
});

module.exports = Class;