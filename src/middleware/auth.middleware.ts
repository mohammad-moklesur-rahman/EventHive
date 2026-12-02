
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

interface JwtPayload {
    id: number;
    role: "attendee" | "organizer";
}

const authMiddleware: RequestHandler = (req, _res, next) => {
    try {
        const authorization = req.headers.authorization;

        // Check whether token exists
        if (!authorization) {
            throw new AppError("Unauthorized", 401);
        }

        // Support Bearer token and raw token
        const token = authorization.startsWith("Bearer ")
            ? authorization.slice(7).trim()
            : authorization.trim();

        if (!token) {
            throw new AppError("Unauthorized", 401);
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Verify JWT token
        const decoded = jwt.verify(token, secret);

        // Validate payload
        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "number" ||
            !Number.isInteger(decoded.id) ||
            decoded.id <= 0 ||
            (decoded.role !== "attendee" &&
                decoded.role !== "organizer")
        ) {
            throw new AppError("Unauthorized", 401);
        }

        // Attach authenticated user to request
        req.user = {
            id: decoded.id,
            role: decoded.role,
        };

        next();
    } catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }

        if (
            error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.NotBeforeError
        ) {
            next(new AppError("Unauthorized", 401));
            return;
        }

        next(error);
    }
};

export default authMiddleware;
