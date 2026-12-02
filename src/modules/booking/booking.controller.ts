
import type { RequestHandler } from "express";

import { createBooking, getMyBookings, } from "./booking.service.js";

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

// ============================================
// Get My Bookings Controller
// ============================================
const getMyBookingsController: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        const bookings = await getMyBookings(req.user!.id);

        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: bookings,
        });
    } catch (error) {
        next(error);
    }
};


export {
    createBookingController,
    getMyBookingsController,
};
