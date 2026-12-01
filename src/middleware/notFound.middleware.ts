
import type { RequestHandler } from "express";

import AppError from "../utils/AppError.js";

const notFoundMiddleware: RequestHandler = (
    req,
    _res,
    next
) => {
    next(
        new AppError(
            `Route ${req.originalUrl} not found`,
            404
        )
    );
};

export default notFoundMiddleware;
