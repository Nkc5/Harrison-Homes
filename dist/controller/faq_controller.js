import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
export const createFAQ = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { question, answer } = req.body;
        const query = `
        INSERT INTO faqs(question, answer)
        VALUES ($1, $2)
        RETURNING *;
        `;
        const { rows } = await client.query(query, [question, answer]);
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
export const getAllFAQs = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = ` 
        SELECT * FROM faqs;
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
export const getFAQByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("blog_id not found");
        }
        const query = `
      SELECT * FROM faqs
      WHERE faq_id = $1
      `;
        const { rows } = await client.query(query, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("faq not found");
        }
        res.status(200).json({
            error: false,
            message: "faq fetched successfully",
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
export const updateFAQ = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("id is mandatory");
        }
        const { question, answer } = req.body;
        if (!question && !answer) {
            throw new BadRequestError("At least one field must be provided for update");
        }
        await client.query("BEGIN");
        const ifExist = await client.query(`SELECT * FROM blogs WHERE faq_id = $1`, [id]);
        if (ifExist.rows.length === 0) {
            throw new NotFoundError("faq not found");
        }
        const query = `
    UPDATE faqs
    SET
      question = COALESCE($1, question),
      answer = COALESCE($2, answer),,
      updated_at = CURRENT_TIMESTAMP
      WHERE faq_id = $3
      RETURNING *;
    `;
        await client.query("COMMIT");
        const { rows } = await client.query(query, [question, answer, id]);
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
export const deleteFAQ = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const query = `
          DELETE FROM faqs
          WHERE faq_id=$1;
  `;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("faq not found");
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "faq deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
