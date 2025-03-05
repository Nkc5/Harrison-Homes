import pool from "../config/db.js";
import { NotFoundError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
export async function createTestimonial(req, res, next) {
    const client = await pool.connect();
    try {
        const { headline, description, customer_name } = req.body;
        const files = req.files;
        const customerImage = files["customer_image"]
            ? files["customer_image"][0]
            : null;
        const propertyImages = files["property_image"] || [];
        let customerImageUrl = null;
        if (customerImage) {
            customerImageUrl = await uploadToS3("testimonials", customerImage);
        }
        const propertyImageUrls = [];
        for (const propertyImage of propertyImages) {
            const url = await uploadToS3("testimonials", propertyImage);
            propertyImageUrls.push(url);
        }
        const query = `
     INSERT INTO testimonials (headline, customer_name, description, customer_thumbnail, image_urls)
  VALUES ($1, $2, $3, $4, $5::jsonb) 
  RETURNING *;
    `;
        const detail = await client.query(query, [
            headline,
            customer_name,
            description,
            customerImageUrl,
            JSON.stringify(propertyImageUrls),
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
export const updateTestimonial = async (req, res, next) => {
    const { id } = req.params;
    const { headline, description, customer_name } = req.body;
    const client = await pool.connect();
    const files = req.files;
    const customerImage = files?.["customer_image"]?.[0] || null;
    const propertyImages = files?.["property_image"] || [];
    let customerImageUrl = null;
    if (customerImage) {
        customerImageUrl = await uploadToS3("testimonials", customerImage);
    }
    let propertyImageUrls = null;
    if (propertyImages.length > 0) {
        propertyImageUrls = [];
        for (const propertyImage of propertyImages) {
            const url = await uploadToS3("testimonials", propertyImage);
            propertyImageUrls.push(url);
        }
    }
    try {
        await client.query("BEGIN"); // Start transaction
        const query = `
      UPDATE testimonials
      SET 
          headline = COALESCE($1, headline),  
          description = COALESCE($2, description),
          customer_name = COALESCE($3, customer_name),
          customer_thumbnail = COALESCE($4, customer_thumbnail),
          image_urls = COALESCE($5::jsonb, image_urls),
          updated_at = CURRENT_TIMESTAMP
      WHERE testimonial_id = $6
      RETURNING *;
    `;
        const values = [
            headline || null,
            description || null,
            customer_name || null,
            customerImageUrl || null,
            propertyImageUrls ? JSON.stringify(propertyImageUrls) : null,
            id
        ];
        const result = await client.query(query, values);
        if (result.rowCount === 0) {
            throw new NotFoundError("Testimonial not found");
        }
        await client.query("COMMIT"); // Commit transaction
        res.status(200).json({
            message: "Testimonial updated successfully",
            testimonial: result.rows[0],
        });
    }
    catch (error) {
        await client.query("ROLLBACK"); // Rollback on error
        console.error(error);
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
