import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
export async function createProjects(req, res, next) {
    const client = await pool.connect();
    try {
        const { name, short_description, description, address, details, amenities, } = req.body;
        const projectQuery = `
       INSERT INTO projects(name) 
        VALUES ($1) 
        RETURNING *;
        `;
        const { rows } = await client.query(projectQuery, [name]);
        console.log(rows);
        const project_id = rows[0].project_id;
        const detailsQuery = `
     INSERT INTO details (project_id, short_description, description, address, details, amenities)
  VALUES ($1, $2, $3, $4, $5, $6) 
  RETURNING *;
    `;
        const detail = await client.query(detailsQuery, [
            project_id,
            short_description,
            description,
            address,
            details,
            amenities,
        ]);
        console.log("details", detail.rows[0]);
        res.status(201).json({
            error: false,
            message: "success",
            data: { ...rows[0], ...detail.rows[0] },
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
}
export const getAllProjects = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = ` 
       SELECT 
        p.project_id,
        p.name AS project_name,
        p.created_at AS project_created_at,
        p.updated_at AS project_updated_at,
        d.details_id,
        d.short_description,
        d.description,
        d.address,
        d.amenities,
        d.details,
        d.status,
        d.created_at AS details_created_at,
        d.updated_at AS details_updated_at
      FROM 
        projects p
      LEFT JOIN 
        details d
      ON 
        p.project_id = d.project_id;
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
export const getProjectByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("project_id not found");
        }
        const query = `
    SELECT 
        p.project_id,
        p.name AS project_name,
        p.created_at AS project_created_at,
        p.updated_at AS project_updated_at,
        d.details_id,
        d.short_description,
        d.description,
        d.address,
        d.amenities,
        d.details,
        d.status,
        d.created_at AS details_created_at,
        d.updated_at AS details_updated_at
      FROM 
        projects p
      LEFT JOIN 
        details d
      ON 
        p.project_id = d.project_id
      WHERE 
        p.project_id = $1;
    `;
        const { rows } = await client.query(query, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("Project not found");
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
        console.log("body", req.body);
        // Validate project ID
        if (!id) {
            throw new NotFoundError("Project ID is required");
        }
        // Validate that at least one field is provided for update
        if (!name &&
            !description &&
            !address &&
            !details &&
            !amenities &&
            !short_description) {
            throw new BadRequestError("At least one field must be provided for update");
        }
        await client.query("BEGIN");
        // Check if the project exists
        const projectCheck = await client.query(`SELECT * FROM projects WHERE project_id = $1`, [id]);
        if (projectCheck.rows.length === 0) {
            throw new NotFoundError("Project not found");
        }
        // Update projects table (if name is provided)
        let projectResponse;
        if (name) {
            projectResponse = await client.query(`UPDATE projects
         SET name = $1, updated_at = CURRENT_TIMESTAMP
         WHERE project_id = $2`, [name, id]);
        }
        let detailsUpdateResult;
        // Update details table (if any detail fields are provided)
        if (description || address || details || amenities || short_description) {
            const updateDetailsQuery = `
        UPDATE details
        SET
          description = COALESCE($1, description),
          address = COALESCE($2, address),
          details = COALESCE($3, details),
          amenities = COALESCE($4, amenities),
          short_description = COALESCE($5, short_description),
          updated_at = CURRENT_TIMESTAMP
        WHERE project_id = $6
        RETURNING *;
      `;
            const updateDetailsValues = [
                description,
                address,
                details,
                amenities,
                short_description,
                id,
            ];
            detailsUpdateResult = await client.query(updateDetailsQuery, updateDetailsValues);
            console.log("Updated Details:", detailsUpdateResult.rows);
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Project updated successfully",
            data: { ...detailsUpdateResult?.rows[0], ...projectResponse?.rows[0] }, // You can include updated data here if needed
        });
    }
    catch (error) {
        await client.query("ROLLBACK");
        console.error("Error updating project:", error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const deleteProject = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const deleteDetailsQuery = `
      DELETE FROM details
      WHERE project_id = $1;
`;
        await client.query(deleteDetailsQuery, [id]);
        const deleteProjectQuery = `
        DELETE FROM projects
        WHERE project_id=$1;
`;
        const result = await client.query(deleteProjectQuery, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("Project not found");
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Project and associated details deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
