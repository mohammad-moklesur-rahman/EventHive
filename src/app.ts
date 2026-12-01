
import express from "express";
import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running",
    });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);

// Not Found and Error Middleware
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
