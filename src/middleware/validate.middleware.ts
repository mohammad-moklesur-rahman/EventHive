
import type { RequestHandler } from "express";
import { z } from "zod";

import AppError from "../utils/AppError.js";

type ValidationSource = "body" | "query" | "params";

const validate = (
    schema: z.ZodType,
    source: ValidationSource = "body"
): RequestHandler => {
    return (req, _res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.length
                    ? issue.path.join(".")
                    : source,
                message: issue.message,
            }));

            return next(
                new AppError(
                    "Validation Error",
                    400,
                    errors
                )
            );
        }

        Object.defineProperty(req, source, {
            value: result.data,
            writable: true,
            enumerable: true,
            configurable: true,
        });

        next();
    };
};

export default validate;
