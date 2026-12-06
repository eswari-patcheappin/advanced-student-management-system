import mongoose from "mongoose";

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDB() {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        throw new Error("MONGODB_URI is not defined");
    }

    if (mongoose.connection.readyState === 1) {
        console.log("Using existing MongoDB connection");
        return;
    }

    try {
        if (!connectionPromise) {
            connectionPromise = mongoose.connect(MONGODB_URI);
        }

        await connectionPromise;
        connectionPromise = null;

        console.log("MongoDB Connected Successfully!");

    } catch (error) {
        connectionPromise = null;
        console.error("MongoDB connection failed:", error);
        throw error;
    }
}