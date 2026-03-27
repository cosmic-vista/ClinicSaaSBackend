import express from "express";
import { register, login, googleLogin, logout, getMe } from "../controllers/auth.controller.js";
import { registerValidators, loginValidators } from "../middlewares/validators/auth.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { projectAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", registerValidators, validate, register);
router.post("/login", loginValidators, validate, login);
router.post("/google", googleLogin);
router.post("/logout", logout);           // clears the cookie
router.get("/me", projectAuth, getMe); // returns the logged-in user

export default router;