
import type { RequestHandler } from "express";
import { signupUser } from "./auth.service.js";

const signup: RequestHandler = async (req, res) => {
    const user = await signupUser(req.body);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: user,
    });
};

export { signup };
