
import { z } from "zod";

export const signupSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Name is required")
        .max(150, "Name cannot exceed 150 characters"),

    email: z
        .string()
        .trim()
        .email("Please provide a valid email"),

    password: z
        .string()
        .min(6, "Password must be at least 6 characters"),

    role: z
        .enum(["attendee", "organizer"])
        .optional()
        .default("attendee"),
});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please provide a valid email"),

    password: z
        .string()
        .min(1, "Password is required"),
});
