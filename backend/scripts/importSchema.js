require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const buatKoneksi = () => {
  const config = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT) || 3306,
    multipleStatements: true,
  };
  if (process.env.DB_SSL === "true") {
    config.ssl = { minVersion: "TLSv1.2", rejectUnauthorized: true };
  }
  return mysql.createConnection(config);
};

const main = async () => {
  const connection = await buatKoneksi();
  try {
    const schemaPath = path.join(__dirname, "../database/schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");
    await connection.query(sql);
    console.log("Schema berhasil diimpor");
  } finally {
    await connection.end();
  }
};

main().catch((err) => {
  console.error("Gagal mengimpor schema:", err.message);
  process.exitCode = 1;
});
