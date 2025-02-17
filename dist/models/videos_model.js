import pool from "../config/db.js";
const createVideoTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS videos(
        id SERIAL PRIMARY KEY,
        video_id  UUID UNIQUE DEFAULT uuid_generate_v4(),
        youtube_url  varchar(255) NOT NULL,
         project_id UUID REFERENCES  projects(project_id) ON DELETE CASCADE,
        property_id  UUID REFERENCES properties(property_id) ON DELETE CASCADE,
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ image table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating image table:", error);
    }
    finally {
        client.release();
    }
};
export default createVideoTable;
