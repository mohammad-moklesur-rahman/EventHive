
import type { z } from "zod";
import AppError from "../../utils/AppError.js";

import {
    createEventRepository,
    getAllEventsRepository,
    getEventByIdRepository,
} from "./event.repository.js";

import type { createEventSchema } from "./event.validation.js";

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
