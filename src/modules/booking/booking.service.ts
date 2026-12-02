
import type { z } from "zod";

import type { createBookingSchema } from "./booking.validation.js";

import {
    getMyBookingsRepository,
    type BookingWithEventRow,
    createBookingRepository,
    type BookingRow,
    cancelBookingRepository
} from "./booking.repository.js";

// Infer booking input type from Zod schema
type CreateBookingInput = z.infer<typeof createBookingSchema>;

// Create Booking Service
const createBooking = async (
    bookingData: CreateBookingInput,
    attendeeId: number
): Promise<BookingRow> => {
    return await createBookingRepository({
        event_id: bookingData.event_id,
        attendee_id: attendeeId,
        tickets_booked: bookingData.tickets_booked
    });
};

// Get My Bookings Service
const getMyBookings = async (
    attendeeId: number
): Promise<BookingWithEventRow[]> => {
    return await getMyBookingsRepository(attendeeId);
};


// Cancel Booking Service
const cancelBooking = async (
    bookingId: number,
    attendeeId: number
): Promise<BookingRow> => {
    return await cancelBookingRepository(
        bookingId,
        attendeeId
    );
};


export { createBooking, getMyBookings, cancelBooking };
