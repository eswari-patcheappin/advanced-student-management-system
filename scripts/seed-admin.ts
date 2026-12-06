import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { connectDB } from "../lib/mongodb";
import { hashPassword } from "../lib/password";
import User from "../models/User";

loadEnvConfig(process.cwd());

async function seedAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (
            !name ||
            !email ||
            !password ||
            password.length < 12 ||
            password === "REPLACE_WITH_A_STRONG_UNIQUE_PASSWORD"
        ) {
            throw new Error("Invalid Admin credentials in .env.local");
        }

        await connectDB();

        await User.init();

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log("An account with this email already exists.");
            return;
        }

        const passwordHash = await hashPassword(password);

        await User.create({
            name,
            email,
            passwordHash,
            role: "ADMIN",
            isActive: true
        });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedAdmin();