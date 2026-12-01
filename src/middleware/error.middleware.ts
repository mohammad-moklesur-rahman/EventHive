
import type { ErrorRequestHandler } from "express";

import AppError from "../utils/AppError.js";

const errorMiddleware: ErrorRequestHandler = (
    error,
    _req,
    res,
    _next
) => {
    let statusCode = 500;
    let message = "Internal Server Error";

    let errors:
        |   {
                field: string;
                message: string;
            }[]
        | undefined;

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
        errors = error.errors;
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(errors && { errors })
    });
};

export default errorMiddleware;
