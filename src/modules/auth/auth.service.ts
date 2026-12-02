
import bcrypt from "bcrypt";
import pool from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import generateToken from "../../utils/jwt.js";
import type { z } from "zod";
import type {
    signupSchema,
    loginSchema,
} from "./auth.validation.js";

type SignupInput = z.infer<typeof signupSchema>;
type LoginInput = z.infer<typeof loginSchema>;

interface SignupUser {
    id: number;
    name: string;
    email: string;
    role: "attendee" | "organizer";
    created_at: Date;
    updated_at: Date;
}

interface LoginUser {
    id: number;
    name: string;
    email: string;
    password: string;
    role: "attendee" | "organizer";
}

const signupUser = async (userData: SignupInput): Promise<SignupUser> => {
    const { name, email, password, role } = userData;

    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new AppError("Email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query<SignupUser>(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashedPassword, role]
        );

        return result.rows[0]!;
    } catch (error) {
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

// Login Service
const loginUser = async (userData: LoginInput) => {
    const { email, password } = userData;

    // Find user by email
    const result = await pool.query<LoginUser>(
        `SELECT id, name, email, password, role
         FROM users
         WHERE email = $1`,
        [email]
    );

    const user = result.rows[0];

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    // Compare password
    const isPasswordMatched = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordMatched) {
        throw new AppError("Invalid email or password", 401);
    }

    // Generate JWT
    const token = generateToken({
        id: user.id,
        role: user.role,
    });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export { signupUser, loginUser };
