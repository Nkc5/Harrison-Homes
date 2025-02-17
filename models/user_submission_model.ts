
import pool from '../config/db.js';



const createUserSubmissionTable = async () => {
    const client = await pool.connect();

    try {
        const query = `
        CREATE TABLE IF NOT EXISTS user_submissions(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        mobile BIGINT  NOT NULL,
        message VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `
        await client.query(query);
        console.log("✅ User submission table created successfully");
    } catch (error) {
        console.error('❌ Error creating user submission table:', error);
    }
    finally{
        client.release(); 
    }
}


export default createUserSubmissionTable;