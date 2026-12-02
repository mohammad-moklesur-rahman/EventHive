import pool from "../../config/db.js";
import type { z } from "zod";
import AppError from "../../utils/AppError.js";

import {
    createEventRepository,
    getAllEventsRepository,
    getEventByIdRepository,
    updateEventRepository,
    deleteEventRepository,
} from "./event.repository.js";

import type { createEventSchema, updateEventSchema } from "./event.validation.js";


// Create Event Input Type
type CreateEventInput = z.infer<typeof createEventSchema>;

// Create Event Service
export const createEvent = async (
    eventData: CreateEventInput,
    organizerId: number
) => {
    const event = await createEventRepository({
        ...eventData,
        organizer_id: organizerId,
    });

    return event;
};

// Get All Events Service
export const getAllEvents = async (
    search?: string
) => {
    const events = await getAllEventsRepository(search);

    return events;
};

// Get Single Event Service
export const getEventById = async (
    id: number
) => {
    const event = await getEventByIdRepository(id);

    if (!event) {
        throw new AppError("Event not found", 404);
    }

    return event;
};


// Update Event Service
type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const updateEvent = async (
    id: number,
    organizerId: number,
    updateData: UpdateEventInput
) => {
    // First, check whether the event exists
    const existingEvent = await getEventByIdRepository(id);

    if (!existingEvent) {
        throw new AppError("Event not found", 404);
    }

    // Then, check event ownership
    if (existingEvent.organizer_id !== organizerId) {
        throw new AppError("Forbidden", 403);
    }

    // Update event
    const updatedEvent = await updateEventRepository(
        id,
        updateData
    );

    if (!updatedEvent) {
        throw new AppError("Event not found", 404);
    }

    return updatedEvent;
};


// Delete Event Service
export const deleteEvent = async (
    id: number,
    organizerId: number
): Promise<void> => {
    const deleted = await deleteEventRepository(id, organizerId);

    if (!deleted) {
        throw new AppError("Event not found", 404);
    }
};
