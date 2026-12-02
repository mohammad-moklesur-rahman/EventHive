
import type { RequestHandler } from "express";
import { signupUser, loginUser } from "./auth.service.js";

const signup: RequestHandler = async (req, res) => {
    const user = await signupUser(req.body);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: user,
    });
};

const login: RequestHandler = async (req, res) => {
    const result = await loginUser(req.body);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
    });
};

export { signup, login };
