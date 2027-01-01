import pool from "./db";

async function testConnection() {
  try {
    const connection = await pool.getConnection();

    console.log("SUCCESS: MySQL connected!");
    console.log("Database: plc_learning_arena");

    connection.release();
    await pool.end();
  } catch (error) {
    console.error("MySQL connection failed:", error);
    process.exit(1);
  }
}

testConnection();
