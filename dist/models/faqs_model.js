import pool from "../config/db.js";
const createFAQTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS faqs(
        id SERIAL PRIMARY KEY,
        faq_id  UUID DEFAULT uuid_generate_v4(),
        question          TEXT,
        answer         TEXT,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ FAQ table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating  FAQ table:", error);
    }
    finally {
        client.release();
    }
};
export default createFAQTable;
