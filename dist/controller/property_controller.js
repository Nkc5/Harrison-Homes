import pool from "../config/db.js";
import { NotFoundError } from "../utils/customError.js";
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
        console.log("details", detail.rows[0]);
        res.status(201).json({
            error: false,
            message: "success",
            data: { ...rows[0], ...detail.rows[0] },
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
        d.createt_at AS details_created_at,
        d.updated_at AS details_updated_at
      FROM 
        properties p
      LEFT JOIN 
        details d
      ON 
        p.property_id = d.property_id;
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
        d.createt_at AS details_created_at,
        d.updated_at AS details_updated_at
      FROM 
        properties p
      LEFT JOIN 
        details d
      ON 
        p.property_id = d.property_id
      WHERE 
        p.property_id = $1;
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
        const { name, description, address, details, amenities, short_description, } = req.body;
        if (!id) {
            throw new NotFoundError("id not found");
        }
        await client.query("BEGIN");
        const { rows } = await client.query(`SELECT * FROM projects WHERE project_id = $1`, [id]);
        if (rows.length === 0) {
            throw new NotFoundError("Project not found");
        }
        const projectUpdates = [];
        const projectValues = [];
        let valueIndex = 1;
        if (name !== undefined) {
            projectUpdates.push(`name = $${valueIndex}`);
            projectValues.push(name);
            valueIndex++;
        }
        if (projectUpdates.length > 0) {
            const updateProjectQuery = `
        UPDATE projects
        SET ${projectUpdates.join(", ")}, updated_at = CURRENT_TIMESTAMP
        WHERE project_id = $${valueIndex}
      `;
            projectValues.push(id);
            await client.query(updateProjectQuery, projectValues);
        }
        // Dynamically construct the UPDATE query for details table
        const detailsUpdates = [];
        const detailsValues = [];
        valueIndex = 1;
        if (short_description !== undefined) {
            detailsUpdates.push(`short_description = $${valueIndex}`);
            detailsValues.push(short_description);
            valueIndex++;
        }
        if (description !== undefined) {
            detailsUpdates.push(`description = $${valueIndex}`);
            detailsValues.push(description);
            valueIndex++;
        }
        if (address !== undefined) {
            detailsUpdates.push(`address = $${valueIndex}`);
            detailsValues.push(address);
            valueIndex++;
        }
        if (details !== undefined) {
            detailsUpdates.push(`details = $${valueIndex}`);
            detailsValues.push(details);
            valueIndex++;
        }
        if (amenities !== undefined) {
            detailsUpdates.push(`amenities = $${valueIndex}`);
            detailsValues.push(amenities);
            valueIndex++;
        }
        if (detailsUpdates.length > 0) {
            const updateDetailsQuery = `
        UPDATE details
        SET ${detailsUpdates.join(", ")}, updated_at = CURRENT_TIMESTAMP
        WHERE project_id = $${valueIndex}
      `;
            detailsValues.push(id);
            await client.query(updateDetailsQuery, detailsValues);
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Project and details updated successfully",
        });
    }
    catch (error) {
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
