
import { z } from "zod";

// Create Booking Validation
export const createBookingSchema = z.object({
    event_id: z.number().int().positive(
        "Event ID must be a positive integer"
    ),

    tickets_booked: z.number().int().positive(
        "Tickets booked must be a positive integer"
    ),
});

// Booking ID Validation
export const bookingIdSchema = z.object({
    id: z.string().regex(
        /^[1-9]\d*$/,
        "Invalid booking ID"
    ),
});
