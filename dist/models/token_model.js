import pool from "../config/db.js";
const createTokenTable = async () => {
    const client = await pool.connect();
    try {
        const query = `
        CREATE TABLE IF NOT EXISTS invalidated_tokens(
        token TEXT PRIMARY KEY,
        expiry TIMESTAMP WITH TIME ZONE NULL
        )
        `;
        await client.query(query);
        console.log("✅ token table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating token table:", error);
    }
    finally {
        client.release();
    }
};
export default createTokenTable;
