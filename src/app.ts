
/// <reference path="./types/express.d.ts" />

import express from "express";

import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";

import authRoutes from "./modules/auth/auth.routes.js";
import eventRoutes from "./modules/event/event.routes.js";
import bookingRoutes from "./modules/booking/booking.routes.js";

import authMiddleware from "./middleware/auth.middleware.js";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running",
    });
});

// Authentication Routes
app.use("/api/v1/auth", authRoutes);

// Temporary Authentication Test Route
app.get(
    "/api/v1/auth/test",
    authMiddleware,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Authentication successful",
            user: req.user,
        });
    }
);

// Event Routes
app.use("/api/v1/events", eventRoutes);

// Booking Routes
app.use("/api/v1/bookings", bookingRoutes);

// Not Found Middleware
app.use(notFoundMiddleware);

// Global Error Middleware
app.use(errorMiddleware);

export default app;
