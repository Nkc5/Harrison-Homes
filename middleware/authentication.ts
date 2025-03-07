import { Request, Response, NextFunction } from "express";
import { UnauthorizedError, ForbiddenError } from "../utils/customError.js";
import jwt from "jsonwebtoken";
import { config } from "dotenv";
import pool from "../config/db.js";

config();

const secretKey = process.env.JWT_SECRET as string;

interface AuthenticatedRequest extends Request {
  user?: {};
}

const checkAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {

    const { "x-auth": auth = true } = req.headers;

    console.log("auth", auth);

    if (!auth || auth === "false") {
      return next();
    }

    
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new UnauthorizedError("No token provided");
    }

    const result = await pool.query(
      "SELECT 1 FROM invalidated_tokens WHERE token = $1",
      [token]
    );

    if (result.rows.length > 0) {
      throw new UnauthorizedError("Token has been invalidated.");
    }

    jwt.verify(token, secretKey, (err, decoded) => {
      if (err) {
        console.error("Token verification error:", err);
        if (err.name === "TokenExpiredError") {
          throw new UnauthorizedError("Token expired! Please login");
        } else if (err.name === "JsonWebTokenError") {
          throw new ForbiddenError("Invalid token");
        }
        throw new ForbiddenError("Failed to authenticate token");
      }

      req.user = decoded;
      next();
    });
  } catch (error) {
    next(error);
  }
};


export default checkAuth;