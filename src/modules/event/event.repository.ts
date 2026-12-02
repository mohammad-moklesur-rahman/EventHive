
import pool from "../../config/db.js";

import type { PoolClient } from "pg";
import AppError from "../../utils/AppError.js";


// Event Database Type
export interface EventRow {
    id: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
}

// Create Event
export const createEventRepository = async (
    eventData: {
        title: string;
        description: string;
        category: string;
        date: string;
        location: string;
        total_seats: number;
        price: number;
        organizer_id: number;
    }
): Promise<EventRow> => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizer_id,
    } = eventData;

    const result = await pool.query<EventRow>(
        `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizer_id,
        ]
    );

    return result.rows[0]!;
};

// Get All Events with Optional Search
export const getAllEventsRepository = async (
    search?: string
): Promise<EventRow[]> => {
    const result = await pool.query<EventRow>(
        `SELECT *
         FROM events
         WHERE (
            $1::text IS NULL
            OR title ILIKE '%' || $1 || '%'
            OR description ILIKE '%' || $1 || '%'
         )
         ORDER BY created_at DESC`,
        [search || null]
    );

    return result.rows;
};

// Get Single Event with Organizer Information
export const getEventByIdRepository = async (
    id: number
) => {
    const result = await pool.query(
        `SELECT
            e.id,
            e.title,
            e.description,
            e.category,
            e.date,
            e.location,
            e.total_seats,
            e.available_seats,
            e.price,
            e.organizer_id,
            e.created_at,
            e.updated_at,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
         FROM events e
         INNER JOIN users u ON e.organizer_id = u.id
         WHERE e.id = $1`,
        [id]
    );

    return result.rows[0] || null;
};

// Update Event Repository with Seat Validation
export const updateEventRepository = async (
    id: number,
    updateData: {
        title?: string;
        description?: string;
        category?: string;
        date?: string;
        location?: string;
        total_seats?: number;
        price?: number;
    }
): Promise<EventRow | null> => {
    const client: PoolClient = await pool.connect();

    try {
        await client.query("BEGIN");

        // Lock the event row during update
        const eventResult = await client.query(
            `SELECT id, total_seats
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        // Calculate confirmed tickets sold
        let availableSeats: number | undefined;

        if (updateData.total_seats !== undefined) {
            const bookingResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                 FROM bookings
                 WHERE event_id = $1
                 AND status = 'confirmed'`,
                [id]
            );

            const sold = Number(bookingResult.rows[0].sold);

            if (updateData.total_seats < sold) {
                throw new AppError(
                    "Total seats cannot be less than confirmed bookings",
                    400
                );
            }

            availableSeats = updateData.total_seats - sold;
        }

        // Whitelisted update columns
        const allowedColumns: Record<string, string> = {
            title: "title",
            description: "description",
            category: "category",
            date: "date",
            location: "location",
            total_seats: "total_seats",
            price: "price",
        };

        const values: unknown[] = [];
        const setClauses: string[] = [];

        for (const [key, value] of Object.entries(updateData)) {
            const column = allowedColumns[key];

            if (column && value !== undefined) {
                values.push(value);
                setClauses.push(`${column} = $${values.length}`);
            }
        }

        // Update available seats only when total_seats is provided
        if (availableSeats !== undefined) {
            values.push(availableSeats);
            setClauses.push(
                `available_seats = $${values.length}`
            );
        }

        values.push(id);

        const result = await client.query<EventRow>(
            `UPDATE events
             SET ${setClauses.join(", ")}
             WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        await client.query("COMMIT");

        return result.rows[0] ?? null;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// Delete Event Repository
export const deleteEventRepository = async (
    id: number,
    organizerId: number
): Promise<boolean> => {
    const client: PoolClient = await pool.connect();

    try {
        await client.query("BEGIN");

        // Step 1: Find and lock the event
        const eventResult = await client.query(
            `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        // Step 2: Check event existence
        if (eventResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return false;
        }

        // Step 3: Check event ownership
        if (eventResult.rows[0].organizer_id !== organizerId) {
            throw new AppError("Forbidden", 403);
        }

        // Step 4: Check confirmed bookings
        const bookingResult = await client.query(
            `SELECT EXISTS (
                SELECT 1
                FROM bookings
                WHERE event_id = $1
                AND status = 'confirmed'
            ) AS has_confirmed_bookings`,
            [id]
        );

        if (bookingResult.rows[0].has_confirmed_bookings) {
            throw new AppError(
                "Cannot delete event with confirmed bookings",
                400
            );
        }

        // Step 5: Delete event
        await client.query(
            "DELETE FROM events WHERE id = $1",
            [id]
        );

        await client.query("COMMIT");

        return true;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

