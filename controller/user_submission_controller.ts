import { Request, Response, NextFunction } from "express";
import pool from "../config/db.js";

export const createUserSubmission = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const client = await pool.connect();

  try {
    const { first_name, last_name, email, mobile, message } = req.body;

    const query = `
        INSERT INTO user_submissions(first_name, last_name, email, mobile, message)
        VALUES ($1, $2, $3, $4, $5)
         RETURNING *;
        `;
    const  {rows}  = await client.query(query, [first_name, last_name, email, mobile, message]);
    console.log(rows)
    res.status(201).json({
      error: false,
      message: "success",
      data: rows[0],
    });
  } catch (error) {
    console.log(error);
    next(error);
  } finally {
    client.release();
  }
};




export const getAllUserSubmission = async (req : Request, res: Response, next : NextFunction) => {

    const client = await pool.connect();

    try {
        
        const query = `
        SELECT * FROM user_submissions
         ORDER BY created_at DESC;
        `
        const {rows} = await client.query(query);


        res.status(200).json({
            error: false,
            message:"success",
            data:rows
        })

    } catch (error) {
        console.log(error);
        next(error);
    }finally{
        client.release();
    }

}



