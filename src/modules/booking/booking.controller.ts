
import type { RequestHandler } from "express";
import { createBooking, getMyBookings, cancelBooking } from "./booking.service.js";

// Create Booking Controller
const createBookingController: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        // Create booking using logged-in user's ID
        const booking = await createBooking(
            req.body,
            req.user!.id
        );

        // Send success response
        res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: booking
        });
    } catch (error) {
        next(error);
    }
};


// Get My Bookings Controller
const getMyBookingsController: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        // Get bookings of logged-in user
        const bookings = await getMyBookings(req.user!.id);

        // Send response
        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: bookings
        });
    } catch (error) {
        next(error);
    }
};


// Cancel Booking Controller
const cancelBookingController: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        // Get booking ID from URL params
        const bookingId = Number(req.params.id);

        // Cancel booking for logged-in user
        const booking = await cancelBooking(
            bookingId,
            req.user!.id
        );

        // Send success response
        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: booking
        });
    } catch (error) {
        next(error);
    }
};


export { createBookingController, getMyBookingsController, cancelBookingController};
