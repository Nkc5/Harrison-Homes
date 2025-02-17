
import pool from "../config/db.js";
import { Request, Response, NextFunction } from "express";
import { NotFoundError } from "../utils/customError.js";




export const createBlog = async (req : Request, res : Response, next : NextFunction) => {


    const client = await pool.connect();

    try {
        
        const {headline, sub_headline, author, date, body_text, media_url, media_type} = req.body;

        const query = `
        INSERT INTO blogs(headline, sub_headline, author, date, body_text, media_url, media_type)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *;
        `
        const {rows} = await client.query(query, [headline, sub_headline, author, date, body_text, media_url, media_type])

        res.status(201).json({
            error: false, message:"success", data: rows[0]
        })
    } catch (error) {
        console.log(error);
        next(error);
    }finally{
        client.release()
    }

}




export const getAllBlogs = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const client = await pool.connect();
  
    try {
      const query = ` 
        SELECT * FROM blogs;
      `;
  
      const project = await client.query(query);
  
      res.status(200).json({
        error: false,
        message: "success",
        data: project.rows,
      });
    } catch (error) {
      next(error);
    } finally {
      client.release();
    }
  };




  
export const getBlogByID = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const client = await pool.connect();
  
    try {
      const { id } = req.params;
  
      if (!id) {
        throw new NotFoundError("blog_id not found");
      }
  
      const query = `
      SELECT * FROM blogs
      WHERE blog_id = $1
      `;
  
      const { rows } = await client.query(query, [id]);
  
      if (rows.length === 0) {
        throw new NotFoundError("Blog not found");
      }
  
      res.status(200).json({
        error: false,
        message: "Blog fetched successfully",
        data: rows[0],
      });
    } catch (error) {
      next(error);
    } finally {
      client.release();
    }
  };






  
export const deleteBlog = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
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
    } catch (error) {
      next(error);
    } finally {
      client.release();
    }
  };
  