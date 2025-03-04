import pool from "../config/db.js";
const createBlogTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS blogs(
        id SERIAL PRIMARY KEY,
        blog_id  UUID UNIQUE DEFAULT uuid_generate_v4(),
        headline  VARCHAR(255),
        sub_headline  VARCHAR(255),
        author  VARCHAR(100),
        date     DATE,
        body_text   VARCHAR(255),
       video_url    VARCHAR(255),
        image_url  JSONB NOT NULL DEFAULT '[]'::JSONB,
        type    VARCHAR(255),
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ blogs table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating blog table:", error);
    }
    finally {
        client.release();
    }
};
export default createBlogTable;
