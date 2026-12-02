
import { z } from "zod";

// Create Event Validation
export const createEventSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title is required")
        .max(255, "Title cannot exceed 255 characters"),

    description: z
        .string()
        .trim()
        .min(1, "Description is required"),

    category: z
        .string()
        .trim()
        .min(1, "Category is required")
        .max(100, "Category cannot exceed 100 characters"),

    date: z
        .string()
        .datetime({ offset: true })
        .refine(
            (value) => new Date(value).getTime() > Date.now(),
            "Event date must be in the future"
        ),

    location: z
        .string()
        .trim()
        .min(1, "Location is required")
        .max(255, "Location cannot exceed 255 characters"),

    total_seats: z
        .number()
        .int("Total seats must be an integer")
        .positive("Total seats must be greater than zero"),

    price: z
        .number()
        .min(0, "Price cannot be negative"),
});

// Update Event Validation
export const updateEventSchema = z.object({
    title: z.string().trim().min(1).max(255).optional(),

    description: z.string().trim().min(1).optional(),

    category: z.string().trim().min(1).max(100).optional(),

    date: z
        .string()
        .datetime({ offset: true })
        .refine(
            (value) => new Date(value).getTime() > Date.now(),
            "Event date must be in the future"
        )
        .optional(),

    location: z.string().trim().min(1).max(255).optional(),

    total_seats: z
        .number()
        .int()
        .positive()
        .optional(),

    price: z.number().min(0).optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required",
    }
);

// Event ID Validation
export const eventIdSchema = z.object({
    id: z
        .string()
        .regex(/^[1-9]\d*$/, "Invalid event ID")
});

// Event Search Validation
export const eventSearchSchema = z.object({
    search: z.string().trim().optional(),
});
