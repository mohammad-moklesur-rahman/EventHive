
import type { RequestHandler } from "express";
import AppError from "../utils/AppError.js";

type UserRole = "attendee" | "organizer";

const authorizeRoles = (...allowedRoles: UserRole[]): RequestHandler => {
    return (req, _res, next) => {
        if (!req.user) {
            next(new AppError("Unauthorized", 401));
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            next(new AppError("Forbidden", 403));
            return;
        }

        next();
    };
};

export default authorizeRoles;
