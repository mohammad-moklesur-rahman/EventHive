
import "dotenv/config";

import { Pool } from "pg";

// ============================================
// PostgreSQL Connection Pool
// ============================================

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// ============================================
// Pool Error Handler
// ============================================

pool.on("error", (error) => {
    console.error("Unexpected database error:", error);
});

export default pool;
