import pool from "../config/db.js";
const createServiceTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS services(
        id SERIAL PRIMARY KEY,
        service_id   UUID DEFAULT uuid_generate_v4(),
        name         VARCHAR(255),
        short_description   VARCHAR(255),
        long_description     VARCHAR(255),
        image_urls JSONB NOT NULL DEFAULT '[]'::JSONB,
          created_at      TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ services table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating services table:", error);
    }
    finally {
        client.release();
    }
};
export default createServiceTable;
