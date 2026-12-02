
import { Router } from "express";

import authMiddleware from "../../middleware/auth.middleware.js";
import authorizeRoles from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.middleware.js";

import {
    createEventSchema,
    updateEventSchema,
    eventIdSchema,
    eventSearchSchema,
} from "./event.validation.js";

import {
    createEventController,
    getAllEventsController,
    getEventByIdController,
    updateEventController,
    deleteEventController,
} from "./event.controller.js";

const router = Router();

// Create Event - Organizer Only
router.post(
    "/",
    authMiddleware,
    authorizeRoles("organizer"),
    validate(createEventSchema),
    createEventController
);

// Get All Events - Public
router.get(
    "/",
    validate(eventSearchSchema, "query"),
    getAllEventsController
);

// Get Single Event - Public
router.get(
    "/:id",
    validate(eventIdSchema, "params"),
    getEventByIdController
);

// Update Event - Organizer Only
router.patch(
    "/:id",
    authMiddleware,
    authorizeRoles("organizer"),
    validate(eventIdSchema, "params"),
    validate(updateEventSchema),
    updateEventController
);

// Delete Event - Organizer Only
router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("organizer"),
    validate(eventIdSchema, "params"),
    deleteEventController
);



export default router;
