
import { Router } from "express";

import authMiddleware from "../../middleware/auth.middleware.js";
import authorizeRoles from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.middleware.js";

import {
    createBookingSchema,
} from "./booking.validation.js";

import {
    createBookingController,
    getMyBookingsController,
} from "./booking.controller.js";

const router = Router();

// ============================================
// Get My Bookings
// GET /api/v1/bookings
// ============================================

router.get(
    "/",
    authMiddleware,
    authorizeRoles("attendee", "organizer"),
    getMyBookingsController
);

// ============================================
// Create Booking
// POST /api/v1/bookings
// ============================================

router.post(
    "/",
    authMiddleware,
    authorizeRoles("attendee", "organizer"),
    validate(createBookingSchema),
    createBookingController
);

export default router;
