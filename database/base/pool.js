require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: (process.env.PGPORT ? Number(process.env.PGPORT) : undefined) || 5432,
  database: process.env.PGDATABASE || "cafe_management",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "postgres",
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

module.exports = pool;