import { Suspense } from "react";
import { connection } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";

import User from "@/models/User";
import UserManager from "@/components/UserManager";

// USER MANAGEMENT CONTENT

async function UsersContent() {
  await connection();

  // VERIFY ADMIN AUTHORIZATION

  await requireRole("ADMIN");

  // CONNECT DATABASE

  await connectDB();

  // FETCH ALL USERS

  const users = await User.find()
    .select("name email role isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();

  // CONVERT MONGODB DOCUMENTS INTO PLAIN OBJECTS

  const formattedUsers = users.map((user) => ({
    id: user._id.toString(),

    name: user.name ?? "",

    email: user.email ?? "",

    role: user.role as
      | "ADMIN"
      | "TEACHER"
      | "STUDENT",

    isActive: user.isActive === true,

    createdAt: user.createdAt
      ? new Date(user.createdAt).toISOString()
      : "",
  }));

  // RENDER USER MANAGEMENT COMPONENT

  return (
    <UserManager users={formattedUsers} />
  );
}

// ADMIN USERS PAGE

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">

          <p className="text-sm text-slate-500">
            Loading users...
          </p>

        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}