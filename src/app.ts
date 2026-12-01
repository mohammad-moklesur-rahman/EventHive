
import express from "express";

import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

// ============================================
// Global Middleware
// ============================================

app.use(express.json());

// ============================================
// Health Check
// ============================================

app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running",
    });
});

// ============================================
// 404 Middleware
// ============================================

app.use(notFoundMiddleware);

// ============================================
// Global Error Handler
// ============================================

app.use(errorMiddleware);

export default app;
