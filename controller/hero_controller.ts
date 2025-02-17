
import pool from "../config/db.js";
import { Request, Response, NextFunction } from "express";




export const createHero = async (req : Request, res : Response, next : NextFunction) => {


    const client = await pool.connect();

    const file = req.file;

    try {
        
    } catch (error) {
        
    }finally{
        client.release()
    }

}
