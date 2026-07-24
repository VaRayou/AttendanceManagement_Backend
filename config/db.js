require("dotenv").config();
const { Sequelize } = require("sequelize");

const dialect = process.env.DB_DIALECT || "sqlite";

const sequelize =
  dialect === "mysql"
    ? new Sequelize(
        process.env.DB_NAME || "attendent_db",
        process.env.DB_USER || "root",
        process.env.DB_PASSWORD || "@devaraja",
        {
          host: process.env.DB_HOST || "127.0.0.1",
          port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
          dialect: "mysql",
          logging: false,
          timezone: "+07:00",
          pool: {
            max: 5,
            min: 0,
            acquire: 10000,
            idle: 10000,
          },
        },
      )
    : new Sequelize({
        dialect: "sqlite",
        storage: process.env.SQLITE_STORAGE || "database.sqlite",
        logging: false,
      });

console.log(`ℹ️ Sequelize database dialect: ${dialect}`);
if (dialect === "sqlite") {
  console.log(`ℹ️ SQLite storage file: ${process.env.SQLITE_STORAGE || "database.sqlite"}`);
}

module.exports = sequelize;
