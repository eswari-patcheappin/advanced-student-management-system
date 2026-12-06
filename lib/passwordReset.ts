import "server-only";

import { randomBytes, createHash } from "node:crypto";

export const RESET_TOKEN_EXPIRY_MINUTES = 15;

export function hashResetToken(token: string): string {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}

export function generateResetToken() {
    const token = randomBytes(32).toString("hex");

    const tokenHash = hashResetToken(token);

    const expiresAt = new Date(
        Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000
    );

    return {
        token,
        tokenHash,
        expiresAt
    };
}