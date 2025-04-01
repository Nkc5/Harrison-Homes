import pool from "../config/db.js";
const createPropertTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'property_status_enum') THEN
          CREATE TYPE property_status_enum AS ENUM ('Occupied', 'Available');
        END IF;
      END $$;
    `);
        const query = `
        CREATE TABLE IF NOT EXISTS properties(
        id     SERIAL PRIMARY KEY,
        property_id   UUID UNIQUE DEFAULT uuid_generate_v4(),
        name       VARCHAR(100) UNIQUE,
      property_status property_status_enum NOT NULL DEFAULT 'Available',  
        created_at      TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ Property table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating property table:", error);
    }
    finally {
        client.release();
    }
};
export default createPropertTable;
