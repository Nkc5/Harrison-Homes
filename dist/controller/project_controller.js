import pool from "../config/db.js";
import { NotFoundError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
import * as slugify from "slugify";
export async function createProjects(req, res, next) {
    const client = await pool.connect();
    try {
        const { name, short_description, long_description, address, overview, amenities, google_map, youtube_url, status, type } = req.body;
        console.log("body", req.body);
        const projectQuery = `
       INSERT INTO projects(name) 
        VALUES ($1) 
        RETURNING *;
    `;
        const { rows } = await client.query(projectQuery, [name]);
        console.log(rows);
        const project_id = rows[0].project_id;
        const slug = slugify.default(name, { lower: true });
        const detailsQuery = `
      INSERT INTO details (project_id, short_description, long_description, address, overview, amenities, google_map, status, type, slug)
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, 10) 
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
            status,
            type,
            slug
        ]);
        const uploadedFiles = req.files;
        const files = uploadedFiles?.files || [];
        const imageUrls = [];
        for (const file of files) {
            const url = await uploadToS3("projects", file);
            imageUrls.push(url);
        }
        // ✅ Extract floor image
        let floorImageUrl = null;
        if (uploadedFiles?.floor) {
            const floorFile = uploadedFiles.floor[0];
            floorImageUrl = await uploadToS3("projects/floor", floorFile);
        }
        // ✅ Insert images into the database
        const imagesQuery = `
      INSERT INTO images (project_id, image_url, floor_image)
      VALUES ($1, $2::jsonb, $3)
      RETURNING *;
    `;
        const imageResult = await client.query(imagesQuery, [
            project_id,
            JSON.stringify(imageUrls),
            floorImageUrl,
        ]);
        console.log("Images inserted:", imageResult.rows[0]);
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
            data: {
                ...rows[0],
                ...detail.rows[0],
                images: imageUrls,
                floor_image: floorImageUrl, // ✅ Include floor image in response
                videos: video.rows[0],
            },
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
        d.long_description,
        d.address,
        d.amenities,
        d.overview,
        d.status,
        d.type,
        d.slug,
        d.google_map,
        d.created_at AS details_created_at,
        d.updated_at AS details_updated_at,
        COALESCE(json_agg(DISTINCT i.image_url) FILTER (WHERE i.image_url IS NOT NULL), '[]') AS image_urls,
        COALESCE(json_agg(DISTINCT i.floor_image) FILTER (WHERE i.floor_image IS NOT NULL), '[]') AS floor_images,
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
        d.details_id, d.short_description, d.long_description, 
        d.address, d.amenities, d.overview, d.status,d.type, d.slug, d.google_map,
        d.created_at, d.updated_at;
    `;
        const project = await client.query(query);
        res.status(200).json({
            error: false,
            message: "success",
            data: project.rows.map((row) => ({
                ...row,
                image_urls: row.image_urls || [],
            })),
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
        d.long_description,
        d.address,
        d.amenities,
        d.overview,
        d.status,
        d.type,
        d.slug,
         d.google_map,
        d.created_at AS details_created_at,
        d.updated_at AS details_updated_at,
        COALESCE(json_agg(DISTINCT i.image_url) FILTER (WHERE i.image_url IS NOT NULL), '[]') AS image_urls,
        COALESCE(json_agg(DISTINCT i.floor_image) FILTER (WHERE i.floor_image IS NOT NULL), '[]') AS floor_images,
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
        d.details_id, d.short_description, d.long_description, 
        d.address, d.amenities, d.overview, d.status, d.type, d.slug,  d.google_map,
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
                image_urls: rows[0].image_urls || [],
            },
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
        const { name, short_description, long_description, address, overview, amenities, google_map, youtube_url, status, type } = req.body;
        console.log("Request Body:", req.body);
        if (!id) {
            throw new NotFoundError("Project ID is required");
        }
        const uploadedFiles = req.files;
        const files = uploadedFiles?.files || [];
        const floorFile = uploadedFiles?.floor?.[0]; // Get floor image if available
        await client.query("BEGIN");
        // ✅ Check if project exists
        const projectCheck = await client.query(`SELECT 1 FROM projects WHERE project_id = $1`, [id]);
        if (projectCheck.rows.length === 0) {
            throw new NotFoundError("Project not found");
        }
        let images = null;
        if (files.length > 0) {
            const imageUrls = [];
            for (const file of files) {
                const url = await uploadToS3("projects", file);
                imageUrls.push(url);
            }
            // ✅ Fetch existing images correctly
            const existingImagesResult = await client.query(`SELECT image_url FROM images WHERE project_id = $1`, [id]);
            let existingImages = [];
            if (existingImagesResult.rows.length > 0 &&
                existingImagesResult.rows[0].image_url) {
                existingImages = Array.isArray(existingImagesResult.rows[0].image_url)
                    ? existingImagesResult.rows[0].image_url.flat()
                    : [];
            }
            // ✅ Merge images properly
            const updatedImages = [...existingImages, ...imageUrls];
            // ✅ Update the database (Ensure image_url is JSONB)
            images = await client.query(`UPDATE images 
         SET image_url = $1::jsonb, updated_at = CURRENT_TIMESTAMP 
         WHERE project_id = $2
         RETURNING *;`, [JSON.stringify(updatedImages), id]);
        }
        // ✅ Upload and update floor image if provided
        let floorImageUrl = null;
        if (floorFile) {
            floorImageUrl = await uploadToS3("projects/floor", floorFile);
            await client.query(`UPDATE images 
         SET floor_image = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE project_id = $2`, [floorImageUrl, id]);
        }
        // ✅ Update projects table (if name is provided)
        let projectResponse = null;
        let slug;
        if (name) {
            slug = slugify.default(name, { lower: true });
            projectResponse = await client.query(`UPDATE projects
         SET name = $1, updated_at = CURRENT_TIMESTAMP
         WHERE project_id = $2
         RETURNING *;`, [name, id]);
        }
        // ✅ Update `details` table correctly
        let detailsUpdateResult = null;
        if (short_description || long_description || address || overview || amenities || google_map || status || type) {
            const updateDetailsQuery = `
        UPDATE details
        SET
          short_description = COALESCE($1, short_description),
          long_description = COALESCE($2, long_description),
          address = COALESCE($3, address),
          overview = COALESCE($4::jsonb, overview),
          amenities = COALESCE($5, amenities),
          google_map = COALESCE($6, google_map),
          status = COALESCE($7, status),
          type = COALESCE($8, type),
          slug = COALESCE($9, slug),
          updated_at = CURRENT_TIMESTAMP
        WHERE project_id = $10
        RETURNING *;
      `;
            const updateDetailsValues = [
                short_description,
                long_description,
                address,
                JSON.stringify(overview),
                amenities,
                google_map,
                status,
                type,
                slug,
                id,
            ];
            detailsUpdateResult = await client.query(updateDetailsQuery, updateDetailsValues);
            console.log("Updated Details:", detailsUpdateResult.rows);
        }
        // ✅ Update videos table (if `youtube_url` is provided)
        let videoUpdateResult = null;
        if (youtube_url) {
            const videoCheck = await client.query(`SELECT 1 FROM videos WHERE project_id = $1`, [id]);
            if (videoCheck.rows.length > 0) {
                // ✅ If video exists, update it
                videoUpdateResult = await client.query(`UPDATE videos 
           SET youtube_url = $1, updated_at = CURRENT_TIMESTAMP
           WHERE project_id = $2
           RETURNING *;`, [youtube_url, id]);
            }
            else {
                // ✅ If video does not exist, insert a new one
                videoUpdateResult = await client.query(`INSERT INTO videos (project_id, youtube_url) 
           VALUES ($1, $2) 
           RETURNING *;`, [id, youtube_url]);
            }
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Project updated successfully",
            data: {
                ...detailsUpdateResult?.rows[0],
                ...projectResponse?.rows[0],
                ...(images?.rows?.[0] ?? {}),
                floor_image: floorImageUrl, // Return floor image if updated
                videos: videoUpdateResult?.rows[0] ?? {},
            },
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
export const deleteImage = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { project_id, image_url } = req.body;
        await client.query("BEGIN");
        // Step 1: Check if project exists
        const checkProject = await client.query(`SELECT image_url FROM images WHERE project_id = $1`, [project_id]);
        if (checkProject.rows.length === 0) {
            throw new NotFoundError("Project not found");
        }
        let existingImages = checkProject.rows[0].image_url;
        // Step 2: Ensure the image exists
        if (!existingImages.includes(image_url)) {
            throw new NotFoundError("Image not found in project");
        }
        // Step 3: Remove the image from the JSONB array
        const updatedImages = existingImages.filter((img) => img !== image_url);
        // Step 4: Update the database
        const updateQuery = `
      UPDATE images
      SET image_url = $1::jsonb
      WHERE project_id = $2
      RETURNING *;
    `;
        const result = await client.query(updateQuery, [
            JSON.stringify(updatedImages),
            project_id,
        ]);
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Image deleted successfully from project",
            updatedRow: result.rows[0],
        });
    }
    catch (error) {
        await client.query("ROLLBACK");
        console.error("Error deleting image:", error);
        next(error);
    }
    finally {
        client.release();
    }
};
