import pool from "../config/db.js";
const createLatestProjectTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS latest_projects(
        id SERIAL PRIMARY KEY,
        latest_project_id  UUID DEFAULT uuid_generate_v4(),
        name          VARCHAR(255),
        video_url       JSONB NOT NULL DEFAULT '[]'::JSONB,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ latest project table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating latest project table:", error);
    }
    finally {
        client.release();
    }
};
export default createLatestProjectTable;
