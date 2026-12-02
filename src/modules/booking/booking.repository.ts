
import pool from "../../config/db.js";
import type { PoolClient } from "pg";
import AppError from "../../utils/AppError.js";

// Event data required for booking
interface EventBookingRow {
    id: number;
    date: Date;
    price: string;
    available_seats: number;
    organizer_id: number;
}

// Booking response type
export interface BookingRow {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: Date;
    updated_at: Date;
}

// Booking input data
interface CreateBookingData {
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
}

// Create Booking Repository
export const createBookingRepository = async (
    bookingData: CreateBookingData
): Promise<BookingRow> => {
    const client: PoolClient = await pool.connect();

    try {
        // Start database transaction
        await client.query("BEGIN");

        // Find and lock the event row
        const eventResult = await client.query<EventBookingRow>(
            `SELECT
                id,
                date,
                price,
                available_seats,
                organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [bookingData.event_id]
        );

        const event = eventResult.rows[0];

        // Check event existence
        if (!event) {
            throw new AppError("Event not found", 404);
        }

        // Prevent organizer from booking own event
        if (event.organizer_id === bookingData.attendee_id) {
            throw new AppError(
                "You cannot book your own event",
                403
            );
        }

        // Check whether event has already passed
        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(
                "Cannot book an event that has already passed",
                400
            );
        }

        // Check available seats
        if (event.available_seats < bookingData.tickets_booked) {
            throw new AppError(
                "Not enough available seats",
                400
            );
        }

        // Calculate total booking price
        const totalPrice =
            Number(event.price) * bookingData.tickets_booked;

        // Reduce available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1
             WHERE id = $2`,
            [bookingData.tickets_booked, bookingData.event_id]
        );

        // Insert booking
        const bookingResult = await client.query<BookingRow>(
            `INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
             )
             VALUES ($1, $2, $3, $4, 'confirmed')
             RETURNING *`,
            [
                bookingData.event_id,
                bookingData.attendee_id,
                bookingData.tickets_booked,
                totalPrice
            ]
        );

        // Complete transaction
        await client.query("COMMIT");

        return bookingResult.rows[0]!;
    } catch (error) {
        // Rollback if anything fails
        await client.query("ROLLBACK");
        throw error;
    } finally {
        // Release database connection
        client.release();
    }
};


// Booking with Event Information
export interface BookingWithEventRow {
    id: number;
    event: {
        id: number;
        title: string;
        date: string;
        location: string;
    };
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: Date;
}

// Get My Bookings Repository
export const getMyBookingsRepository = async (
    attendeeId: number
): Promise<BookingWithEventRow[]> => {

    const result = await pool.query<BookingWithEventRow>(
        `SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
         FROM bookings b
         INNER JOIN events e
            ON b.event_id = e.id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC`,
        [attendeeId]
    );

    return result.rows;
};


// Cancel Booking Repository
export const cancelBookingRepository = async (
    bookingId: number,
    attendeeId: number
): Promise<BookingRow> => {
    const client: PoolClient = await pool.connect();

    try {
        await client.query("BEGIN");

        // Step 1: Find booking first
        const initialResult = await client.query<BookingRow>(
            `SELECT *
             FROM bookings
             WHERE id = $1`,
            [bookingId]
        );

        const initialBooking = initialResult.rows[0];

        if (!initialBooking) {
            throw new AppError("Booking not found", 404);
        }

        // Step 2: Check booking ownership
        if (initialBooking.attendee_id !== attendeeId) {
            throw new AppError(
                "You are not allowed to cancel this booking",
                403
            );
        }

        // Step 3: Lock event first
        // This keeps event deletion and seat updates synchronized.
        const eventResult = await client.query<{ date: Date }>(
            `SELECT date
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [initialBooking.event_id]
        );

        const event = eventResult.rows[0];

        if (!event) {
            throw new AppError("Event not found", 404);
        }

        // Step 4: Lock booking and read latest status
        const bookingResult = await client.query<BookingRow>(
            `SELECT *
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [bookingId]
        );

        const booking = bookingResult.rows[0];

        if (!booking) {
            throw new AppError("Booking not found", 404);
        }

        // Check ownership again after locking
        if (booking.attendee_id !== attendeeId) {
            throw new AppError(
                "You are not allowed to cancel this booking",
                403
            );
        }

        // Step 5: Check booking status
        if (booking.status === "cancelled") {
            throw new AppError(
                "Booking is already cancelled",
                409
            );
        }

        // Step 6: Check event date
        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(
                "Cannot cancel booking after the event has started",
                400
            );
        }

        // Step 7: Update booking status
        const updatedBookingResult = await client.query<BookingRow>(
            `UPDATE bookings
             SET status = 'cancelled'
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );

        // Step 8: Restore available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await client.query("COMMIT");

        return updatedBookingResult.rows[0]!;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};
