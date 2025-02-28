import pool from "../config/db.js";
const createBlogTypeTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS blogs_type(
        id SERIAL PRIMARY KEY,
        blog_type_id  UUID UNIQUE DEFAULT uuid_generate_v4(),
        type    VARCHAR(255),
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ blogs type table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating blog type table:", error);
    }
    finally {
        client.release();
    }
};
export default createBlogTypeTable;
