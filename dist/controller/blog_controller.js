import pool from "../config/db.js";
import { NotFoundError } from "../utils/customError.js";
import { uploadToS3 } from "../config/multer.js";
import * as slugify from "slugify";
export const createBlog = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { headline, sub_headline, author, date, body_text, type, blog_id } = req.body;
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        const imageUrls = [];
        if (files.length > 0) {
            for (const file of files) {
                const url = await uploadToS3("blogs", file);
                imageUrls.push(url);
            }
            const queryImage = `
       UPDATE blogs
      SET
      image_url= COALESCE($1, image_url)
      WHERE blog_id = $2
      RETURNING *;
      `;
            const image = await client.query(queryImage, [
                JSON.stringify(imageUrls),
                blog_id,
            ]);
            res.status(201).json({
                error: false,
                message: "success",
                data: image.rows,
            });
        }
        if (headline || sub_headline || author || date || type) {
            const slug = slugify.default(headline, { lower: true });
            const query = `
      INSERT INTO blogs (headline, sub_headline, author, date, type, slug)
      VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *;
      `;
            const { rows } = await client.query(query, [
                headline,
                sub_headline,
                author,
                date,
                type,
                slug,
            ]);
            res.status(201).json({
                error: false,
                message: "success",
                data: rows[0],
            });
        }
        if (body_text) {
            const query = `
      UPDATE blogs
      SET
      body_text= COALESCE($1, body_text),
      updated_at = CURRENT_TIMESTAMP
      WHERE blog_id = $2
      RETURNING *;
      `;
            const { rows } = await client.query(query, [body_text, blog_id]);
            res.status(201).json({
                error: false,
                message: "success",
                data: rows[0],
            });
        }
    }
    catch (error) {
        console.log(error);
        next(error);
    }
    finally {
        client.release();
    }
};
export const getAllBlogs = async (req, res, next) => {
    const client = await pool.connect();
    try {
        // Get page and limit from query parameters (default to page 1 and limit 10)
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 6;
        const offset = (page - 1) * limit;
        // Query for blogs with pagination
        const query = ` 
        SELECT * FROM blogs
        ORDER BY created_at DESC
        LIMIT $1 OFFSET $2;
      `;
        const countQuery = `SELECT COUNT(*) FROM blogs;`;
        // Fetch blogs
        const blogs = await client.query(query, [limit, offset]);
        // Fetch total count for pagination metadata
        const totalCountResult = await client.query(countQuery);
        const totalCount = parseInt(totalCountResult.rows[0].count);
        res.status(200).json({
            error: false,
            message: "success",
            data: blogs.rows,
            pagination: {
                total: totalCount,
                page,
                limit,
                totalPages: Math.ceil(totalCount / limit),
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
export const getBlogByID = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { slug } = req.params;
        if (!slug) {
            throw new NotFoundError("slug not found");
        }
        const query = `
      SELECT * FROM blogs
      WHERE slug = $1
      `;
        const { rows } = await client.query(query, [slug]);
        if (rows.length === 0) {
            throw new NotFoundError("Blog not found");
        }
        res.status(200).json({
            error: false,
            message: "Blog fetched successfully",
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
export const updateBlog = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        if (!id) {
            throw new NotFoundError("id is mandatory");
        }
        const { headline, sub_headline, author, date, body_text, type } = req.body;
        await client.query("BEGIN");
        const ifExist = await client.query(`SELECT * FROM blogs WHERE blog_id = $1`, [id]);
        if (ifExist.rows.length === 0) {
            throw new NotFoundError("Blog not found");
        }
        const files = Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat();
        let updatedImages;
        if (files.length > 0) {
            const imageUrls = [];
            for (const file of files) {
                const url = await uploadToS3("blogs", file);
                imageUrls.push(url);
            }
            // ✅ Fetch existing images correctly
            const existingImagesResult = await client.query(`SELECT image_url FROM blogs WHERE blog_id = $1`, [id]);
            let existingImages = [];
            if (existingImagesResult.rows.length > 0 &&
                existingImagesResult.rows[0].image_url) {
                existingImages = Array.isArray(existingImagesResult.rows[0].image_url)
                    ? existingImagesResult.rows[0].image_url.flat()
                    : [];
            }
            // ✅ Merge images properly
            updatedImages = [...existingImages, ...imageUrls];
        }
        let slug;
        if (headline) {
            slug = slugify.default(headline, { lower: true });
        }
        const query = `
    UPDATE blogs
    SET
      headline = COALESCE($1, headline),
      sub_headline = COALESCE($2, sub_headline),
      author = COALESCE($3, author),
      date = COALESCE($4, date),
      body_text= COALESCE($5, body_text),
      type= COALESCE($6, type),
      image_url= COALESCE($7::jsonb, image_url),
      slug = COALESCE ($8, slug)
      updated_at = CURRENT_TIMESTAMP
      WHERE blog_id = $9
      RETURNING *;
    `;
        await client.query("COMMIT");
        const { rows } = await client.query(query, [
            headline,
            sub_headline,
            author,
            date,
            body_text,
            type,
            JSON.stringify(updatedImages),
            slug,
            id,
        ]);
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
export const deleteBlog = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        await client.query("BEGIN");
        const query = `
          DELETE FROM blogs
          WHERE blog_id=$1;
  `;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            throw new NotFoundError("Blog not found");
        }
        await client.query("COMMIT");
        res.status(200).json({
            error: false,
            message: "Blog deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        client.release();
    }
};
export const createBlogType = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { type } = req.body;
        const query = `
        INSERT INTO blogs_type(type)
        VALUES ($1)
        RETURNING *;
        `;
        const { rows } = await client.query(query, [type]);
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
export const getAllBlogsType = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const query = ` 
        SELECT * FROM blogs_type;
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
export const getBlogTypeById = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const query = `
        SELECT * FROM blogs_type
        WHERE blog_type_id = $1;
        `;
        const { rows } = await client.query(query, [id]);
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
export const updateBlogType = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const { type } = req.body;
        const query = `
        UPDATE blogs_type
        SET
          type = COALESCE($1, type)
           WHERE blog_type_id = $2
         RETURNING *;
        `;
        const { rows } = await client.query(query, [type, id]);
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
export const deleteBlogType = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const query = `
        DELETE FROM blogs_type
          WHERE blog_type_id=$1;
        `;
        const { rows } = await client.query(query, [id]);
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
