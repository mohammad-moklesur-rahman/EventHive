
import bcrypt from "bcrypt";
import pool from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type { z } from "zod";
import type { signupSchema } from "./auth.validation.js";

type SignupInput = z.infer<typeof signupSchema>;

interface SignupUser {
    id: number;
    name: string;
    email: string;
    role: "attendee" | "organizer";
    created_at: Date;
    updated_at: Date;
}

const signupUser = async (userData: SignupInput): Promise<SignupUser> => {
    const { name, email, password, role } = userData;

    // Check whether the email already exists
    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new AppError("Email already exists", 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        // Insert new user
        const result = await pool.query<SignupUser>(
            `INSERT INTO users (name, email, password, role)
                VALUES ($1, $2, $3, $4)
                RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashedPassword, role]
        );

        return result.rows[0]!;
    } catch (error) {
        // Handle duplicate email (PostgreSQL unique violation)
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505"
        ) {
            throw new AppError("Email already exists", 409);
        }

        throw error;
    }
};

export { signupUser };
