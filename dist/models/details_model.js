import pool from "../config/db.js";
const createDetailsTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        // Create ENUM type if it doesn't exist
        await client.query(`
    DO $$ 
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'type_enum') THEN
          CREATE TYPE type_enum AS ENUM ('Upcoming', 'Ongoing', 'Completed');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_enum') THEN
          CREATE TYPE status_enum AS ENUM ('Approved', 'Pending', 'Rejected');
        END IF;
      END $$;
  `);
        const query = `
        CREATE TABLE IF NOT EXISTS details(
        id SERIAL PRIMARY KEY,
       project_id    UUID UNIQUE, 
       property_id   UUID UNIQUE, 
       FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
        FOREIGN KEY (property_id) REFERENCES properties(property_id) ON DELETE CASCADE,
        details_id      UUID DEFAULT uuid_generate_v4(),
        short_description   VARCHAR(255),
        long_description     TEXT,
        address         VARCHAR(255),
        amenities       TEXT,
        overview           JSONB NOT NULL DEFAULT '[]'::JSONB,
        google_map         TEXT,
        type type_enum DEFAULT 'Upcoming'::type_enum,
         status status_enum ,
         slug       Text,
          created_at      TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ details table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating details table:", error);
    }
    finally {
        client.release();
    }
};
export default createDetailsTable;
