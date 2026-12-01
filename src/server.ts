
import "dotenv/config";

import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
    try {
        // Test Database Connection
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL connected successfully!");

        // Start Express Server
        app.listen(PORT, () => {
            console.log(
                `EventHive server running on port ${PORT}`
            );
        });

    } catch (error) {
        console.error("Failed to start server:", error);

        process.exit(1);
    }
};

void startServer();
