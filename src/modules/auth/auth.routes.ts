
import { Router } from "express";
import { signup } from "./auth.controller.js";
import { signupSchema } from "./auth.validation.js";
import validate from "../../middleware/validate.middleware.js";

const router = Router();

router.post(
    "/signup",
    validate(signupSchema),
    signup
);

export default router;
