import mysql from "mysql2/promise";
import config from "./config.js";

const pool = mysql.createPool({
  host: config.db.host,
  user: config.db.username,
  password: config.db.password,
  database: config.db.database,
  connectionLimit: 10,
});

export default pool;
