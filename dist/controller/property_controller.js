import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
export async function createProperty(req, res, next) {
    const client = await pool.connect();
    try {
        const { name, short_description, description, address, details, amenities, } = req.body;
        const propertyQuery = `
       INSERT INTO properties(name) 
        VALUES ($1) 
        RETURNING *;
        `;
        const { rows } = await client.query(propertyQuery, [name]);
        console.log(rows);
        const property_id = rows[0].property_id;
        const detailsQuery = `
     INSERT INTO details (property_id, short_description, description, address, details, amenities)
    VALUES ($1, $2, $3, $4, $5, $6) 
     RETURNING *;
    `;
        const detail = await client.query(detailsQuery, [
            property_id,
            short_description,
            description,
            address,
            details,
            amenities,
        ]);
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        const imageUrls = [];
        for (const file of files) {
            const url = await uploadToS3("properties", file);
            imageUrls.push(url);
            const imagesQuery = `
          INSERT INTO images (property_id, image_url)
          VALUES ($1, $2)
          RETURNING *;
        `;
            const imageResult = await client.query(imagesQuery, [property_id, url]);
            console.log("Image inserted:", imageResult.rows[0]);
        }
        console.log("details", detail.rows[0]);
        res.status(201).json({
            error: false,
            message: "success",
            data: { ...rows[0], ...detail.rows[0], images: imageUrls },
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
        p.createt_at AS property_created_at,
        p.updated_at AS property_updated_at,
        d.details_id,
        d.short_description,
        d.description,
        d.address,
        d.amenities,
        d.details,
        d.status,
        d.created_at AS details_created_at,
        d.updated_at AS details_updated_at,
        json_agg(i.image_url) AS image_urls  
      FROM
        properties p
      LEFT JOIN
        details d ON p.property_id = d.property_id
      LEFT JOIN
        images i ON p.property_id = i.property_id
      GROUP BY  
        p.property_id, p.name, p.createt_at, p.updated_at, d.details_id, d.short_description, 
        d.description, d.address, d.amenities, d.details, d.status, d.created_at, d.updated_at;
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
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("property_id not found");
        }
        const query = `
    SELECT 
        p.property_id,
        p.name AS property_name,
        p.createt_at AS property_created_at,
        p.updated_at AS property_updated_at,
        d.details_id,
        d.short_description,
        d.description,
        d.address,
        d.amenities,
        d.details,
        d.status,
        d.created_at AS details_created_at,
        d.updated_at AS details_updated_at,
         json_agg(i.image_url) AS image_urls  
      FROM
        properties p
      LEFT JOIN
        details d ON p.property_id = d.property_id
      LEFT JOIN
        images i ON p.property_id = i.property_id
         WHERE 
        p.property_id = $1
      GROUP BY  
        p.property_id, p.name, p.createt_at, p.updated_at, d.details_id, d.short_description, 
        d.description, d.address, d.amenities, d.details, d.status, d.created_at, d.updated_at;
    `;
        const { rows } = await client.query(query, [id]);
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
        const { name, short_description, description, address, amenities, details, } = req.body;
        console.log("body", req.body);
        if (!id) {
            throw new NotFoundError("Property ID is required");
        }
        if (!name && !description && !address && !amenities) {
            throw new BadRequestError("At least one field must be provided for update");
        }
        await client.query("BEGIN");
        const propertyCheck = await client.query(`SELECT * FROM properties WHERE property_id = $1`, [id]);
        if (propertyCheck.rows.length === 0) {
            throw new NotFoundError("Property not found");
        }
        let propertyResponse;
        if (name) {
            propertyResponse = await client.query(`UPDATE properties
         SET name = $1, updated_at = CURRENT_TIMESTAMP
         WHERE property_id = $2
         RETURNING *`, [name, id]);
        }
        let detailsUpdateResult;
        if (description || address || amenities || short_description || details) {
            const updateDetailsQuery = `
        UPDATE details
        SET
          short_description  = COALESCE($1, short_description),
          description = COALESCE($2, description),
          address = COALESCE($3, address),
          amenities = COALESCE($4, amenities),
          details = COALESCE($5, details),
          updated_at = CURRENT_TIMESTAMP
        WHERE property_id = $6
        RETURNING *;
      `;
            const updateDetailsValues = [
                short_description,
                description,
                address,
                amenities,
                details,
                id,
            ];
            detailsUpdateResult = await client.query(updateDetailsQuery, updateDetailsValues);
            console.log("Updated Details:", detailsUpdateResult.rows);
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Property updated successfully",
            data: { ...detailsUpdateResult?.rows[0], ...propertyResponse?.rows[0] },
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
