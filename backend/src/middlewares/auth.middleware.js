import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const projectAuth = async (req, res, next) => {
    try {
        let token;

        // 1️⃣  Prefer the signed httpOnly cookie (browser clients)
        if (req.signedCookies?.token) {
            token = req.signedCookies.token;
        }
        // 2️⃣  Fall back to Bearer token in Authorization header (mobile / Postman / legacy)
        else if (req.headers.authorization?.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({ message: "Not authorized, no token" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(401).json({ message: "Not authorized, user not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth middleware error:", error);
        res.status(401).json({ message: "Not authorized, token failed" });
    }
};
