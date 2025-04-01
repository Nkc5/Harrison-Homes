import pool from "../config/db.js";
import { NotFoundError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
import * as slugify from "slugify";
export async function createProperty(req, res, next) {
    const client = await pool.connect();
    try {
        const { name, short_description, long_description, property_status, address, overview, amenities, google_map, youtube_url, status, type, } = req.body;
        const propertyQuery = `
       INSERT INTO properties(name, property_status) 
        VALUES ($1, $2) 
        RETURNING *;
        `;
        const { rows } = await client.query(propertyQuery, [name, property_status]);
        console.log(rows);
        const property_id = rows[0].property_id;
        const slug = slugify.default(name, { lower: true });
        const detailsQuery = `
     INSERT INTO details (property_id, short_description, long_description, address, overview, amenities, google_map, status, type, slug)
    VALUES ($1, $2, $3, $4, $5::jsonb, $6,  $7, $8, $9, $10) 
     RETURNING *;
    `;
        const detail = await client.query(detailsQuery, [
            property_id,
            short_description,
            long_description,
            address,
            JSON.stringify(overview),
            amenities,
            google_map,
            status,
            type,
            slug,
        ]);
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        const imageUrls = [];
        for (const file of files) {
            const url = await uploadToS3("properties", file);
            imageUrls.push(url);
        }
        const imagesQuery = `
    INSERT INTO images (property_id, image_url)
    VALUES ($1, $2::jsonb)
    RETURNING *;
  `;
        const imageResult = await client.query(imagesQuery, [
            property_id,
            JSON.stringify(imageUrls),
        ]);
        console.log("Image inserted:", imageResult.rows[0]);
        console.log("details", detail.rows[0]);
        let video;
        if (youtube_url) {
            video = await client.query(`INSERT INTO videos(property_id, youtube_url) VALUES ($1, $2) RETURNING *`, [property_id, youtube_url]);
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
                videos: video.rows[0],
            },
        });
    }
    catch (error) {
        console.log(error);
        next(error);
    }
    finally {
        client.release();
    }
}
export const getAllProperties = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = `
      SELECT
        p.property_id,
        p.name AS property_name,
        p.property_status ,
        p.created_at AS property_created_at,
        p.updated_at AS property_updated_at,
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
        COALESCE(json_agg(DISTINCT v.youtube_url) FILTER (WHERE v.youtube_url IS NOT NULL), '[]') AS youtube_urls  
      FROM
        properties p
      LEFT JOIN
        details d ON p.property_id = d.property_id
      LEFT JOIN
        images i ON p.property_id = i.property_id
      LEFT JOIN
        videos v ON p.property_id = v.property_id
     GROUP BY  
        p.property_id, p.name, p.property_status, p.created_at, p.updated_at, 
        d.details_id, d.short_description, d.long_description, 
        d.address, d.amenities, d.overview, d.status, d.google_map,   d.type, d.slug,
        d.created_at, d.updated_at;
    `;
        const property = await client.query(query);
        res.status(200).json({
            error: false,
            message: "success",
            data: property.rows.map((row) => ({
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
export const getPropertyByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { slug } = req.params;
        if (!slug) {
            throw new NotFoundError("property slug not found");
        }
        const query = `
    SELECT
      p.property_id,
      p.name AS property_name,
      p.property_status,
      p.created_at AS property_created_at,
      p.updated_at AS property_updated_at,
      d.details_id,
      d.short_description,
      d.long_description,
      d.address,
      d.amenities,
      d.overview,
      d.status,
      d.google_map,
      d.type,
      d.slug,
      d.created_at AS details_created_at,
      d.updated_at AS details_updated_at,
      COALESCE(json_agg(DISTINCT i.image_url) FILTER (WHERE i.image_url IS NOT NULL), '[]') AS image_urls,
      COALESCE(json_agg(DISTINCT v.youtube_url) FILTER (WHERE v.youtube_url IS NOT NULL), '[]') AS youtube_urls  
    FROM
      properties p
    LEFT JOIN
      details d ON p.property_id = d.property_id
    LEFT JOIN
      images i ON p.property_id = i.property_id
    LEFT JOIN
      videos v ON p.property_id = v.property_id
     WHERE d.slug = $1 
   GROUP BY  
      p.property_id, p.name, p.property_status, p.created_at, p.updated_at, 
      d.details_id, d.short_description, d.long_description, 
      d.address, d.amenities, d.overview, d.status, d.google_map, d.type, d.slug,
      d.created_at, d.updated_at;
  `;
        const { rows } = await client.query(query, [slug]);
        if (rows.length === 0) {
            throw new NotFoundError("property not found");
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
export const updateProperty = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const { name, property_status, short_description, long_description, address, amenities, overview, google_map, youtube_url, status, // ✅ Added to match `createProperty`
        type, // ✅ Added to match `createProperty`
         } = req.body;
        console.log("Update Request Body:", req.body);
        if (!id) {
            throw new NotFoundError("Property ID is required");
        }
        await client.query("BEGIN");
        // Check if property exists
        const propertyCheck = await client.query(`SELECT * FROM properties WHERE property_id = $1`, [id]);
        if (propertyCheck.rows.length === 0) {
            throw new NotFoundError("Property not found");
        }
        // ✅ Update `properties` table
        let propertyResponse;
        let slug;
        if (name || property_status) {
            slug = slugify.default(name, { lower: true });
            propertyResponse = await client.query(`UPDATE properties 
         SET 
         name = COALESCE($1, name), 
         property_status = COALESCE($2, property_status), 
         updated_at = CURRENT_TIMESTAMP
         WHERE property_id = $3
         RETURNING *`, [name, property_status, id]);
        }
        // ✅ Update `details` table
        let detailsUpdateResult;
        if (long_description ||
            address ||
            amenities ||
            short_description ||
            overview ||
            overview ||
            google_map ||
            status ||
            type) {
            const updateDetailsQuery = `
        UPDATE details
        SET
          short_description  = COALESCE($1, short_description),
          long_description = COALESCE($2, long_description),
          address = COALESCE($3, address),
          amenities = COALESCE($4, amenities),
          overview = COALESCE($5::jsonb, overview),
          google_map = COALESCE($6, google_map),
          status = COALESCE($7, status), 
          "type" = COALESCE($8, "type"),
          slug = COALESCE($9, "slug"),
          updated_at = CURRENT_TIMESTAMP
        WHERE property_id = $10
        RETURNING *;
      `;
            detailsUpdateResult = await client.query(updateDetailsQuery, [
                short_description,
                long_description,
                address,
                amenities,
                JSON.stringify(overview),
                google_map,
                status,
                type,
                slug,
                id,
            ]);
        }
        // ✅ Update images (if new images are provided)
        let images = null;
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        if (files.length > 0) {
            const imageUrls = [];
            for (const file of files) {
                const url = await uploadToS3("properties", file);
                imageUrls.push(url);
            }
            // Fetch existing images
            const existingImagesResult = await client.query(`SELECT image_url FROM images WHERE property_id = $1`, [id]);
            let existingImages = [];
            if (existingImagesResult.rows.length > 0 &&
                existingImagesResult.rows[0].image_url) {
                existingImages = Array.isArray(existingImagesResult.rows[0].image_url)
                    ? existingImagesResult.rows[0].image_url.flat()
                    : [];
            }
            // Merge images and update
            const updatedImages = [...existingImages, ...imageUrls];
            images = await client.query(`UPDATE images
         SET image_url = $1::jsonb, updated_at = CURRENT_TIMESTAMP
         WHERE property_id = $2
         RETURNING *;`, [JSON.stringify(updatedImages), id]);
        }
        // ✅ Update video URL if provided
        let video = null;
        if (youtube_url) {
            video = await client.query(`UPDATE videos
         SET youtube_url = $1, updated_at = CURRENT_TIMESTAMP
         WHERE property_id = $2
         RETURNING *;`, [youtube_url, id]);
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Property updated successfully",
            data: {
                ...propertyResponse?.rows[0],
                ...detailsUpdateResult?.rows[0],
                images: images?.rows[0]?.image_url || [],
                videos: video?.rows[0] || null,
            },
        });
    }
    catch (error) {
        await client.query("ROLLBACK");
        console.error("Error updating property:", error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const deleteProperty = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const deleteDetailsQuery = `
      DELETE FROM details
      WHERE property_id = $1;
`;
        await client.query(deleteDetailsQuery, [id]);
        const deleteProjectQuery = `
        DELETE FROM properties
        WHERE property_id=$1;
`;
        const result = await client.query(deleteProjectQuery, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("Property not found");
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
        const { property_id, image_url } = req.body;
        await client.query("BEGIN");
        // Step 1: Check if project exists
        const checkProject = await client.query(`SELECT image_url FROM images WHERE property_id = $1`, [property_id]);
        if (checkProject.rows.length === 0) {
            throw new NotFoundError("Property not found");
        }
        let existingImages = checkProject.rows[0].image_url;
        // Step 2: Ensure the image exists
        if (!existingImages.includes(image_url)) {
            throw new NotFoundError("Image not found in property");
        }
        // Step 3: Remove the image from the JSONB array
        const updatedImages = existingImages.filter((img) => img !== image_url);
        // Step 4: Update the database
        const updateQuery = `
      UPDATE images
      SET image_url = $1::jsonb
      WHERE property_id = $2
      RETURNING *;
    `;
        const result = await client.query(updateQuery, [
            JSON.stringify(updatedImages),
            property_id,
        ]);
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Image deleted successfully from property",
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
