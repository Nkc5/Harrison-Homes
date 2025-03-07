import pool from "../config/db.js";
import { NotFoundError, BadRequestError } from "../utils/customError.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "dotenv";
config();
export async function createUser(req, res, next) {
    const client = await pool.connect();
    try {
        const { name, email, password, mobile, role } = req.body;
        const hanshedPassword = await bcrypt.hash(password, 10);
        const query = `
        INSERT INTO users(name, email, password, mobile, role)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
        `;
        const { rows } = await client.query(query, [
            name,
            email,
            hanshedPassword,
            mobile,
            role,
        ]);
        res.status(201).json({
            error: false,
            message: "user created successfully",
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
}
export async function loginUser(req, res, next) {
    const client = await pool.connect();
    try {
        const { email, password } = req.body;
        const userExist = await client.query(`SELECT * FROM users WHERE email = $1`, [email]);
        if (userExist.rowCount === 0) {
            throw new NotFoundError("user does not exists");
        }
        const comparePassword = await bcrypt.compare(password, userExist.rows[0].password);
        if (!comparePassword) {
            throw new BadRequestError("password is invalid");
        }
        const user = userExist.rows[0];
        const token = jwt.sign({ id: user.user_id, role: user.role }, process.env.JWT_SECRET);
        res.status(200).json({
            error: false,
            message: "user login successfully",
            token,
            user: {
                id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role,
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
export async function getAllUsers(req, res, next) {
    const client = await pool.connect();
    try {
        const query = `
        SELECT * FROM users;
        `;
        const { rows } = await client.query(query);
        res.status(200).json({
            error: false,
            message: "success",
            data: rows,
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
export async function getUserByID(req, res, next) {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const query = `
        SELECT * FROM users
        WHERE user_id = $1
        `;
        const { rows } = await client.query(query, [id]);
        res.status(200).json({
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
}
export async function updateUser(req, res, next) {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const { name, email, password, mobile, role } = req.body;
        const userExists = await client.query(`SELECT * FROM users WHERE user_id = $1`, [id]);
        console.log(userExists);
        if (userExists.rows.length === 0) {
            throw new NotFoundError("user not found");
        }
        const query = `
        UPDATE users
        SET
          name = COALESCE($1, name),
          email = COALESCE($2, email),
          password = COALESCE($3, password),
          mobile = COALESCE($4, mobile),
          role = COALESCE($5, role),
          updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $6
        RETURNING *;
        `;
        let hash;
        if (password) {
            hash = await bcrypt.hash(password, 10);
        }
        const { rows } = await client.query(query, [
            name,
            email,
            hash,
            mobile,
            role,
            id,
        ]);
        res.status(200).json({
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
}
export async function deleteUser(req, res, next) {
    const client = await pool.connect();
    try {
        const { id } = req.params;
        const query = `
        DELETE FROM users
        WHERE user_id = $1
        `;
        const { rows } = await client.query(query, [id]);
        res.status(200).json({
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
}
export async function logoutUser(req, res, next) {
    const client = await pool.connect();
    try {
        const token = req.headers["authorization"]?.split(" ")[1];
        if (token) {
            await client.query("INSERT INTO invalidated_tokens (token) VALUES ($1)", [
                token,
            ]);
            res.status(200).send({
                error: false,
                message: "logout successfully",
            });
        }
        else {
            throw new BadRequestError("No token provided");
        }
    }
    catch (error) {
        console.log(error);
        next(error);
    }
    finally {
        client.release();
    }
}
