import pool from "../config/db.js";
import { uploadToS3 } from "../config/multer.js";
import { NotFoundError } from "../utils/customError.js";
export const createHero = async (req, res, next) => {
    const client = await pool.connect();
    const files = Array.isArray(req.files)
        ? req.files
        : Object.values(req.files || {}).flat();
    const imageUrls = [];
    const { hero_type } = req.body;
    try {
        for (const file of files) {
            const url = await uploadToS3("heros", file);
            imageUrls.push(url);
        }
        const imagesQuery = `
        INSERT INTO heros (image_urls, hero_type)
        VALUES ($1::jsonb, $2)
        RETURNING *;
      `;
        const imageResult = await client.query(imagesQuery, [
            JSON.stringify(imageUrls),
            hero_type,
        ]);
        console.log("Hero created:", imageResult.rows[0]);
        res.status(201).json({
            error: false,
            message: "success",
            data: imageResult.rows[0],
        });
    }
    catch (error) {
        console.error("Error creating hero:", error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const getAllHero = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = `
    SELECT 
        id, 
        hero_id, 
        hero_type, 
        image_urls, 
        created_at, 
        updated_at
      FROM heros;
  `;
        const { rows } = await client.query(query);
        res.status(200).json({
            error: false,
            message: "success",
            data: rows,
        });
    }
    catch (error) {
        console.error(error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const getHeroByID = async (req, res, next) => {
    const client = await pool.connect();
    const { id } = req.params;
    try {
        const query = `
      SELECT 
          id, 
          hero_id, 
          hero_type, 
          image_urls, 
          created_at, 
          updated_at
        FROM heros
        WHERE hero_id = $1;
    `;
        const { rows } = await client.query(query, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("hero not found");
        }
        res.status(200).json({
            error: false,
            message: "success",
            data: rows,
        });
    }
    catch (error) {
        console.error(error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const deleteHero = async (req, res, next) => {
    const client = await pool.connect();
    const { id } = req.params;
    try {
        const query = `
        DELETE FROM heros
        WHERE hero_id = $1; 
    `;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            throw new NotFoundError("hero not found");
        }
        res.status(200).json({
            error: false,
            message: "Hero deleted successfully",
            data: result.rows[0],
        });
    }
    catch (error) {
        console.error(error);
        next(error);
    }
    finally {
        client.release();
    }
};
