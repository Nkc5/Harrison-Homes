import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
export const createService = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { name, short_description, long_description } = req.body;
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        const imageUrls = [];
        for (const file of files) {
            const url = await uploadToS3("blogs", file);
            imageUrls.push(url);
        }
        const query = `
        INSERT INTO services(name, short_description, long_description, image_urls)
        VALUES ($1, $2, $3, $4::jsonb)
        RETURNING *;
        `;
        const { rows } = await client.query(query, [
            name,
            short_description,
            long_description,
            JSON.stringify(imageUrls),
        ]);
        res.status(201).json({
            error: false,
            message: "success",
            data: rows[0],
        });
    }
    catch (error) {
        console.log(error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const getAllServices = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = ` 
        SELECT * FROM services;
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
export const getServiceByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("id not found");
        }
        const query = `
      SELECT * FROM services
      WHERE service_id = $1
      `;
        const { rows } = await client.query(query, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("Blog not found");
        }
        res.status(200).json({
            error: false,
            message: "latest project fetched successfully",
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
export const updateService = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("id is mandatory");
        }
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        const { name, short_description, long_description } = req.body;
        if (!name && !short_description && !long_description && files.length < 0) {
            throw new BadRequestError("At least one field must be provided for update");
        }
        await client.query("BEGIN");
        const ifExist = await client.query(`SELECT * FROM services WHERE service_id = $1`, [id]);
        if (ifExist.rows.length === 0) {
            throw new NotFoundError("service not found");
        }
        const imageUrls = ifExist.rows[0].image_urls || [];
        if (files.length > 0) {
            for (const file of files) {
                const url = await uploadToS3("blogs", file);
                imageUrls.push(url);
            }
        }
        const query = `
    UPDATE services
    SET
      name = COALESCE($1, name),
      short_description = COALESCE($2, short_description),
      long_description = COALESCE($3, long_description),
      image_urls = CASE WHEN $4::jsonb IS NOT NULL THEN $4::jsonb ELSE image_urls END,
       updated_at = CURRENT_TIMESTAMP
      WHERE service_id = $5
      RETURNING *;
    `;
        const { rows } = await client.query(query, [
            name,
            short_description,
            long_description,
            files.length > 0 ? JSON.stringify(imageUrls) : null,
            id,
        ]);
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "success",
            data: rows[0],
        });
    }
    catch (error) {
        await client.query("ROLLBACK");
        console.log(error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const deleteService = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const query = `
          DELETE FROM services
          WHERE service_id=$1;
  `;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("service not found");
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "service deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
