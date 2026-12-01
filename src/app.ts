
import express from "express";

const app = express();

// Middleware
app.use(express.json());

// Health Check
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running",
    });
});

export default app;
