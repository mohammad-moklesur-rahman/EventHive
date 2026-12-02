
import type { RequestHandler } from "express";

import { createBooking } from "./booking.service.js";

// ============================================
// Create Booking Controller
// ============================================

const createBookingController: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        const booking = await createBooking(
            req.body,
            req.user!.id
        );

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: booking,
        });
    } catch (error) {
        next(error);
    }
};

export {
    createBookingController,
};
