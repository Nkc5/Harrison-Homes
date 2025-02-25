import pool from "../config/db.js";
const createTestimonialTable = async () => {
    const client = await pool.connect();
    try {
        // Ensure the UUID extension is available
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        const query = `
        CREATE TABLE IF NOT EXISTS testimonials(
        id SERIAL PRIMARY KEY,
        testimonial_id    UUID UNIQUE DEFAULT uuid_generate_v4(),
        customer_name       VARCHAR(100),
        headline       VARCHAR(100),
        description       VARCHAR(255),
        customer_thumbnail  JSONB NOT NULL DEFAULT '[]'::JSONB,
         image_urls JSONB NOT NULL DEFAULT '[]'::JSONB,
          created_at      TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,
        updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        await client.query(query);
        console.log("✅ testimonial table created successfully");
    }
    catch (error) {
        console.error("❌ Error creating testimonial table:", error);
    }
    finally {
        client.release();
    }
};
export default createTestimonialTable;
