import { DefaultSession } from "next-auth";
import "next-auth/jwt";

type Role = "ADMIN" | "TEACHER" | "STUDENT";

declare module "next-auth" {
    interface User {
        role: Role;
        sessionVersion: number;
    }

    interface Session {
        user: {
            id: string;
            role: Role;
            sessionVersion: number;
        } & DefaultSession["user"];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id?: string;
        role?: Role;
        sessionVersion?: number;
    }
}