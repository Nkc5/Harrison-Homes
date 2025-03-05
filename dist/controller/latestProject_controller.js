import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
export const createLatestProject = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { name, video_url } = req.body;
        if (!Array.isArray(video_url) || video_url.length === 0) {
            throw new Error("Invalid video_url: Must be a non-empty array");
        }
        await client.query("BEGIN");
        const insertedRecords = [];
        for (const video of video_url) {
            const query = `
        INSERT INTO latest_projects(name, video_url)
        VALUES ($1, $2)
        RETURNING *;
      `;
            const { rows } = await client.query(query, [name, video]);
            insertedRecords.push(rows[0]);
        }
        await client.query("COMMIT");
        res.status(201).json({
            error: false,
            message: "Success",
            data: insertedRecords,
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
export const getAllLatestProjects = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = ` 
        SELECT * FROM latest_projects;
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
export const getLatestProjectByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("latest project id not found");
        }
        const query = `
      SELECT * FROM latest_projects
      WHERE latest_project_id = $1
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
export const updateLatestProject = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("id is mandatory");
        }
        const { name, video_url } = req.body;
        if (!name && !video_url) {
            throw new BadRequestError("At least one field must be provided for update");
        }
        await client.query("BEGIN");
        const ifExist = await client.query(`SELECT * FROM latest_projects WHERE latest_project_id = $1`, [id]);
        if (ifExist.rows.length === 0) {
            throw new NotFoundError("latest_project not found");
        }
        const query = `
    UPDATE latest_projects
    SET
      name = COALESCE($1, name),
      video_url = COALESCE($2,  video_url),
       updated_at = CURRENT_TIMESTAMP
      WHERE latest_project_id = $3
      RETURNING *;
    `;
        await client.query("COMMIT");
        const { rows } = await client.query(query, [name, video_url, id]);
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
export const deleteLatestProject = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const query = `
          DELETE FROM latest_projects
          WHERE latest_project_id=$1;
  `;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("latest project not found");
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "latest project deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
