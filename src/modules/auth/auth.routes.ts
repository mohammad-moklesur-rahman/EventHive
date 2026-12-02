
import { Router } from "express";
import {
    signup,
    login,
} from "./auth.controller.js";

import {
    signupSchema,
    loginSchema,
} from "./auth.validation.js";

import validate from "../../middleware/validate.middleware.js";

const router = Router();

// Signup
router.post(
    "/signup",
    validate(signupSchema),
    signup
);

// Login
router.post(
    "/login",
    validate(loginSchema),
    login
);

export default router;
