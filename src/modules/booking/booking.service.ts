import type { z } from "zod";

import type { createBookingSchema } from "./booking.validation.js";

import {
    createBookingRepository,
    getMyBookingsRepository,
} from "./booking.repository.js";

import type {
    BookingRow,
} from "./booking.repository.js";

type CreateBookingInput = z.infer<typeof createBookingSchema>;

const createBooking = async (
    bookingData: CreateBookingInput,
    attendeeId: number
): Promise<BookingRow> => {
    const booking = await createBookingRepository({
        event_id: bookingData.event_id,
        attendee_id: attendeeId,
        tickets_booked: bookingData.tickets_booked,
    });

    return booking;
};


// Service function to get bookings for a specific attendee
const getMyBookings = async (attendeeId: number) => {
    const bookings = await getMyBookingsRepository(attendeeId);

    return bookings;
};

export {
    createBooking,
    getMyBookings,
};
