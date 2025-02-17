import pool from '../config/db.js';
const createUserTable = async () => {
    const client = await pool.connect();
    try {
        const query = `
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        mobile BIGINT  NOT NULL,
        role VARCHAR(100) DEFAULT 'USER',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ Users table created successfully");
    }
    catch (error) {
        console.error('❌ Error creating users table:', error);
    }
    finally {
        client.release();
    }
};
export default createUserTable;
