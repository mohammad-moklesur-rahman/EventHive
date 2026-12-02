
import { Router } from "express";

import authMiddleware from "../../middleware/auth.middleware.js";
import authorizeRoles from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.middleware.js";

import { createBookingSchema, bookingIdSchema } from "./booking.validation.js";
import { createBookingController, getMyBookingsController, cancelBookingController } from "./booking.controller.js";

const router = Router();

//Get My Bookings
router.get(
    "/",
    authMiddleware,
    getMyBookingsController
);

//  Book Event Tickets
router.post(
    "/",
    authMiddleware,
    authorizeRoles("attendee", "organizer"),
    validate(createBookingSchema),
    createBookingController
);


// Cancel Booking
router.patch(
    "/:id/cancel",
    authMiddleware,
    validate(bookingIdSchema, "params"),
    cancelBookingController
);


export default router;
