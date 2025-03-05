import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
export async function createProjects(req, res, next) {
    const client = await pool.connect();
    try {
        const { name, short_description, long_description, address, overview, amenities, google_map, youtube_url, status } = req.body;
        const projectQuery = `
       INSERT INTO projects(name) 
        VALUES ($1) 
        RETURNING *;
        `;
        const { rows } = await client.query(projectQuery, [name]);
        console.log(rows);
        const project_id = rows[0].project_id;
        const detailsQuery = `
     INSERT INTO details (project_id, short_description, long_description, address, overview, amenities, google_map, status)
  VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8) 
  RETURNING *;
    `;
        const detail = await client.query(detailsQuery, [
            project_id,
            short_description,
            long_description,
            address,
            JSON.stringify(overview),
            amenities,
            google_map,
            status
        ]);
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        const imageUrls = [];
        for (const file of files) {
            const url = await uploadToS3("projects", file);
            imageUrls.push(url);
        }
        const imagesQuery = `
    INSERT INTO images (project_id, image_url)
    VALUES ($1, $2::jsonb)
    RETURNING *;
  `;
        const imageResult = await client.query(imagesQuery, [project_id, JSON.stringify(imageUrls)]);
        console.log("Image inserted:", imageResult.rows[0]);
        console.log("details", detail.rows[0]);
        let video;
        if (youtube_url) {
            video = await client.query(`INSERT INTO videos(project_id, youtube_url) VALUES ($1, $2) RETURNING *`, [project_id, youtube_url]);
        }
        else {
            video = { rows: [] };
        }
        res.status(201).json({
            error: false,
            message: "success",
            data: { ...rows[0], ...detail.rows[0], images: imageUrls, videos: video.rows[0] },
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
        d.updated_at AS details_updated_at,
        COALESCE(json_agg(DISTINCT i.image_url) FILTER (WHERE i.image_url IS NOT NULL), '[]') AS image_urls,
        COALESCE(json_agg(DISTINCT v.youtube_url) FILTER (WHERE v.youtube_url IS NOT NULL), '[]') AS youtube_urls  
      FROM
        projects p
      LEFT JOIN
        details d ON p.project_id = d.project_id
      LEFT JOIN
        images i ON p.project_id = i.project_id
      LEFT JOIN
        videos v ON p.project_id = v.project_id
     GROUP BY  
        p.project_id, p.name, p.created_at, p.updated_at, 
        d.details_id, d.short_description, d.description, 
        d.address, d.amenities, d.details, d.status, 
        d.created_at, d.updated_at;
    `;
        const project = await client.query(query);
        res.status(200).json({
            error: false,
            message: "success",
            data: project.rows.map(row => ({
                ...row,
                image_urls: row.image_urls || []
            }))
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
        d.updated_at AS details_updated_at,
        COALESCE(json_agg(DISTINCT i.image_url) FILTER (WHERE i.image_url IS NOT NULL), '[]') AS image_urls,
        COALESCE(json_agg(DISTINCT v.youtube_url) FILTER (WHERE v.youtube_url IS NOT NULL), '[]') AS youtube_urls  
      FROM
        projects p
      LEFT JOIN
        details d ON p.project_id = d.project_id
      LEFT JOIN
        images i ON p.project_id = i.project_id
      LEFT JOIN
        videos v ON p.project_id = v.project_id
       WHERE p.project_id = $1  
     GROUP BY  
        p.project_id, p.name, p.created_at, p.updated_at, 
        d.details_id, d.short_description, d.description, 
        d.address, d.amenities, d.details, d.status, 
        d.created_at, d.updated_at;
    `;
        const { rows } = await client.query(query, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("Project not found");
        }
        res.status(200).json({
            error: false,
            message: "success",
            data: {
                ...rows[0],
                image_urls: rows[0].image_urls || []
            }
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
