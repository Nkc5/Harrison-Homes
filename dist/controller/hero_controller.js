import pool from "../config/db.js";
export const createHero = async (req, res, next) => {
    const client = await pool.connect();
    const file = req.file;
    try {
    }
    catch (error) {
    }
    finally {
        client.release();
    }
};
