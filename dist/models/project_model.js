import pool from "../config/db.js";
const createProjectTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS projects(
        id SERIAL PRIMARY KEY,
        project_id    UUID UNIQUE DEFAULT uuid_generate_v4(),
        name       VARCHAR(100) UNIQUE,
          created_at      TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ Project table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating project table:", error);
    }
    finally {
        client.release();
    }
};
export default createProjectTable;
