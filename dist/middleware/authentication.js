import { UnauthorizedError, ForbiddenError } from "../utils/customError.js";
import jwt from "jsonwebtoken";
import { config } from "dotenv";
config();
const secretKey = process.env.JWT_SECRET;
const checkAuth = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            throw new UnauthorizedError("No token provided");
        }
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error("Token verification error:", err);
                if (err.name === "TokenExpiredError") {
                    throw new UnauthorizedError("Token expired! Please login");
                }
                else if (err.name === "JsonWebTokenError") {
                    throw new ForbiddenError("Invalid token");
                }
                throw new ForbiddenError("Failed to authenticate token");
            }
            req.user = decoded;
            next();
        });
    }
    catch (error) {
        next(error);
    }
};
