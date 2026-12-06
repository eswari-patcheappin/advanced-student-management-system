import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { verifyPassword } from "@/lib/password";

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
    role: z.enum(["ADMIN", "TEACHER", "STUDENT"])
});

export const { handlers, auth, signIn, signOut } = NextAuth({

    session: {
        strategy: "jwt"
    },

    pages: {
        signIn: "/login"
    },

    providers: [
        Credentials({

            credentials: {
                email: {},
                password: {},
                role: {}
            },

            async authorize(credentials) {

                // 1. Validate login credentials
                const result = loginSchema.safeParse(credentials);

                if (!result.success) {
                    return null;
                }

                const { email, password, role } = result.data;

                // 2. Connect to MongoDB
                await connectDB();

                // 3. Find active user with selected role
                const user = await User.findOne({
                    email: email.toLowerCase(),
                    role: role,
                    isActive: true
                }).select("+passwordHash");

                if (!user) {
                    return null;
                }

                // 4. Verify password
                const isValid = await verifyPassword(
                    password,
                    user.passwordHash
                );

                if (!isValid) {
                    return null;
                }

                // 5. Return authenticated user
                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    sessionVersion: user.sessionVersion ?? 0
                };
            }
        })
    ],

    callbacks: {

        // JWT Callback
        async jwt({ token, user }) {

            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.sessionVersion = user.sessionVersion;
            }

            return token;
        },

        // Session Callback
        async session({ session, token }) {

            session.user.id = token.id as string;

            session.user.role = token.role as
                "ADMIN" | "TEACHER" | "STUDENT";

            session.user.sessionVersion =
                token.sessionVersion ?? -1;

            return session;
        }
    }
});