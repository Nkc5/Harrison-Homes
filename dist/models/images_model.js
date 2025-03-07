import pool from "../config/db.js";
const createImageTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS images(
        id SERIAL PRIMARY KEY,
        image_id  UUID UNIQUE DEFAULT uuid_generate_v4(),
        image_url  JSONB NOT NULL DEFAULT '[]'::JSONB,
        floor_image  Text,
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
export default createImageTable;
