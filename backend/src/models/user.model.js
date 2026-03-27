import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true, // lowercase before save
            trim: true,
        },
        password: {
            type: String,
            // Required only for local provider — enforced via pre-validate hook
        },
        role: {
            type: String,
            enum: ["admin", "doctor", "patient"],
            default: "patient",
        },
        provider: {
            type: String,
            enum: ["local", "google"],
            default: "local",
        },
        googleId: {
            type: String,
        },
    },
    { timestamps: true }
);

// Enforce password required for local provider only
userSchema.pre("validate", function () {
    if (this.provider === "local" && !this.password) {
        this.invalidate("password", "Password is required for local accounts");
    }
});

const User = mongoose.model("User", userSchema);
export default User;