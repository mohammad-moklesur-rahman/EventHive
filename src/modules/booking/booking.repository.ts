
import pool from "../../config/db.js";
import type { PoolClient } from "pg";
import AppError from "../../utils/AppError.js";

interface EventBookingRow {
    id: number;
    title: string;
    date: Date;
    location: string;
    price: string;
    available_seats: number;
    organizer_id: number;
}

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

interface CreateBookingData {
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
}

const createBookingRepository = async (
    bookingData: CreateBookingData
): Promise<BookingRow> => {
    const client: PoolClient = await pool.connect();

    try {
        await client.query("BEGIN");

        const {
            event_id,
            attendee_id,
            tickets_booked,
        } = bookingData;

        // Step 1: Find and lock the event
        const eventResult = await client.query<EventBookingRow>(
            `SELECT
                id,
                title,
                date,
                location,
                price,
                available_seats,
                organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [event_id]
        );

        const event = eventResult.rows[0];

        if (!event) {
            throw new AppError("Event not found", 404);
        }

        // Step 2: Prevent organizer from booking own event
        if (event.organizer_id === attendee_id) {
            throw new AppError("You cannot book your own event", 403);
        }

        // Step 3: Check event date
        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError("Cannot book an event that has already passed", 400);
        }

        // Step 4: Check available seats
        if (event.available_seats < tickets_booked) {
            throw new AppError("Not enough available seats", 400);
        }

        // Step 5: Calculate total price
        const totalPrice =
            Number(event.price) * tickets_booked;

        // Step 6: Reduce available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        // Step 7: Create booking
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
                event_id,
                attendee_id,
                tickets_booked,
                totalPrice,
            ]
        );

        await client.query("COMMIT");

        return bookingResult.rows[0]!;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export { createBookingRepository };
