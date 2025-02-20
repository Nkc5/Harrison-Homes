import pool from "../config/db.js";
const createUserTable = async () => {
    const client = await pool.connect();
    try {
        await client.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
            CREATE TYPE user_role AS ENUM ('superAdmin', 'admin', 'user');
          END IF;
        END $$;
      `);
        const query = `
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                user_id  UUID DEFAULT uuid_generate_v4(),
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                mobile BIGINT NOT NULL, 
                role user_role DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await client.query(query);
        console.log("✅ Users table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating users table:", error);
    }
    finally {
        client.release();
    }
};
export default createUserTable;
