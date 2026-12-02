
import type { RequestHandler } from "express";

import {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
} from "./event.service.js";

// Create Event Controller
export const createEventController: RequestHandler = async (
    req,
    res
) => {
    const event = await createEvent(
        req.body,
        req.user!.id
    );

    res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event,
    });
};

// Get All Events Controller
export const getAllEventsController: RequestHandler = async (
    req,
    res
) => {
    const search = req.query.search as string | undefined;

    const events = await getAllEvents(search);

    res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: events,
    });
};

// Get Single Event Controller
export const getEventByIdController: RequestHandler = async (
    req,
    res
) => {
    const id = Number(req.params.id);

    const event = await getEventById(id);

    res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: event,
    });
};


// Update Event Controller
export const updateEventController: RequestHandler = async (
    req,
    res
) => {
    const id = Number(req.params.id);

    const event = await updateEvent(
        id,
        req.user!.id,
        req.body
    );

    res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: event,
    });
};


// Delete Event Controller
export const deleteEventController: RequestHandler = async (
    req,
    res
) => {
    const id = Number(req.params.id);

    await deleteEvent(
        id,
        req.user!.id
    );

    res.status(200).json({
        success: true,
        message: "Event deleted successfully",
        data: null,
    });
};
