import pool from "../config/db.js";
import { NotFoundError } from "../utils/customError.js";
export async function createTestimonial(req, res, next) {
    const client = await pool.connect();
    try {
        const { headline, description, customer_name, customer_thumbnail, image_url, } = req.body;
        const query = `
     INSERT INTO testimonials (headline, customer_name, description, customer_thumbnail, image_url)
  VALUES ($1, $2, $3, $4, $5) 
  RETURNING *;
    `;
        const detail = await client.query(query, [
            headline,
            customer_name,
            description,
            customer_thumbnail,
            image_url,
        ]);
        console.log("details", detail.rows[0]);
        res.status(201).json({
            error: false,
            message: "success",
            data: detail.rows[0],
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
}
export const getAllTestimonial = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = ` 
    SELECT * FROM testimonials;
    `;
        const project = await client.query(query);
        res.status(200).json({
            error: false,
            message: "success",
            data: project.rows,
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
export const getTestimonialByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("project_id not found");
        }
        const query = `
    SELECT * FROM testimonials
    WHERE testimonial_id = $1;
    `;
        const { rows } = await client.query(query, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("Testimonial not found");
        }
        res.status(200).json({
            error: false,
            message: "success",
            data: rows[0],
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
export const updateProject = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const { name, description, address, details, amenities, short_description, } = req.body;
        if (!id) {
            throw new NotFoundError("id not found");
        }
        await client.query("BEGIN");
        const { rows } = await client.query(`SELECT * FROM projects WHERE project_id = $1`, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("Project not found");
        }
        const projectUpdates = [];
        const projectValues = [];
        let valueIndex = 1;
        if (name !== undefined) {
            projectUpdates.push(`name = $${valueIndex}`);
            projectValues.push(name);
            valueIndex++;
        }
        if (projectUpdates.length > 0) {
            const updateProjectQuery = `
        UPDATE projects
        SET ${projectUpdates.join(", ")}, updated_at = CURRENT_TIMESTAMP
        WHERE project_id = $${valueIndex}
      `;
            projectValues.push(id);
            await client.query(updateProjectQuery, projectValues);
        }
        // Dynamically construct the UPDATE query for details table
        const detailsUpdates = [];
        const detailsValues = [];
        valueIndex = 1;
        if (short_description !== undefined) {
            detailsUpdates.push(`short_description = $${valueIndex}`);
            detailsValues.push(short_description);
            valueIndex++;
        }
        if (description !== undefined) {
            detailsUpdates.push(`description = $${valueIndex}`);
            detailsValues.push(description);
            valueIndex++;
        }
        if (address !== undefined) {
            detailsUpdates.push(`address = $${valueIndex}`);
            detailsValues.push(address);
            valueIndex++;
        }
        if (details !== undefined) {
            detailsUpdates.push(`details = $${valueIndex}`);
            detailsValues.push(details);
            valueIndex++;
        }
        if (amenities !== undefined) {
            detailsUpdates.push(`amenities = $${valueIndex}`);
            detailsValues.push(amenities);
            valueIndex++;
        }
        if (detailsUpdates.length > 0) {
            const updateDetailsQuery = `
        UPDATE details
        SET ${detailsUpdates.join(", ")}, updated_at = CURRENT_TIMESTAMP
        WHERE project_id = $${valueIndex}
      `;
            detailsValues.push(id);
            await client.query(updateDetailsQuery, detailsValues);
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Project and details updated successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
export const deleteTestimonial = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const query = `
      DELETE FROM testimonials
      WHERE testimonial_id = $1;
`;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("Testimonial not found");
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Testimonial  deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
