import pool from "../config/db.js";
const createHeroTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS heros(
        id SERIAL PRIMARY KEY,
        hero_id  UUID UNIQUE DEFAULT uuid_generate_v4(),
       image_urls JSONB NOT NULL DEFAULT '[]'::JSONB,
        hero_type  varchar(255),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ hero table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating hero table:", error);
    }
    finally {
        client.release();
    }
};
export default createHeroTable;
