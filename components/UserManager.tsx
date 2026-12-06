"use client";

import { useState, useTransition } from "react";

import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Search,
  Power,
  GraduationCap,
  BookOpen,
} from "lucide-react";

import { updateUserStatus } from "@/actions/user";

type UserItem = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "TEACHER" | "STUDENT";
  isActive: boolean;
  createdAt: string;
};

type Props = {
  users: UserItem[];
};

export default function UserManager({ users }: Props) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [isPending, startTransition] = useTransition();

  const [updatingId, setUpdatingId] = useState<
    string | null
  >(null);

  const [message, setMessage] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // SUMMARY COUNTS

  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.isActive
  ).length;

  const inactiveUsers = users.filter(
    (user) => !user.isActive
  ).length;

  const adminUsers = users.filter(
    (user) => user.role === "ADMIN"
  ).length;

  // SEARCH AND FILTER

  const filteredUsers = users.filter((user) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchesRole =
      role === "ALL" || user.role === role;

    const matchesStatus =
      status === "ALL" ||
      (status === "ACTIVE" && user.isActive) ||
      (status === "INACTIVE" && !user.isActive);

    return (
      matchesSearch &&
      matchesRole &&
      matchesStatus
    );
  });

  // ACTIVATE OR DEACTIVATE USER

  function handleStatusChange(user: UserItem) {
    const newStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`
    );

    if (!confirmed) return;

    setMessage(null);
    setUpdatingId(user.id);

    startTransition(async () => {
      try {
        const result = await updateUserStatus(
          user.id,
          newStatus
        );

        setMessage(result);
      } catch {
        setMessage({
          success: false,
          message:
            "Unable to update account status. Please try again.",
        });
      } finally {
        setUpdatingId(null);
      }
    });
  }

  // FORMAT DATE

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  }

  // ROLE ICON

  function getRoleIcon(userRole: UserItem["role"]) {
    switch (userRole) {
      case "ADMIN":
        return <ShieldCheck size={15} />;

      case "TEACHER":
        return <BookOpen size={15} />;

      case "STUDENT":
        return <GraduationCap size={15} />;
    }
  }

  // ROLE COLORS

  function getRoleColor(userRole: UserItem["role"]) {
    switch (userRole) {
      case "ADMIN":
        return "bg-purple-50 text-purple-700";

      case "TEACHER":
        return "bg-blue-50 text-blue-700";

      case "STUDENT":
        return "bg-orange-50 text-orange-700";
    }
  }

  const stats = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Users",
      value: activeUsers,
      icon: UserCheck,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Inactive Users",
      value: inactiveUsers,
      icon: UserX,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Administrators",
      value: adminUsers,
      icon: ShieldCheck,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          User Management
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage user accounts, roles and access status.
        </p>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>
                </div>

                <div
                  className={`rounded-xl p-3 ${stat.color}`}
                >
                  <Icon size={26} />
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {/* SUCCESS AND ERROR MESSAGE */}

      {message && (
        <div
          role={message.success ? "status" : "alert"}
          className={`rounded-lg border p-4 text-sm ${
            message.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.message}
        </div>
      )}

      {/* SEARCH AND FILTERS */}

      <div className="rounded-xl border border-slate-200 bg-white p-4">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search users"
              placeholder="Search name or email..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
            />

          </div>

          {/* ROLE FILTER */}

          <select
            aria-label="Filter by role"
            value={role}
            onChange={(event) =>
              setRole(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="TEACHER">Teacher</option>
            <option value="STUDENT">Student</option>
          </select>

          {/* STATUS FILTER */}

          <select
            aria-label="Filter by account status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

        </div>

      </div>

      {/* USER TABLE */}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        <div className="flex items-center justify-between border-b border-slate-200 p-5">

          <h2 className="font-semibold text-slate-900">
            Registered Users
          </h2>

          <span className="text-sm text-slate-500">
            {filteredUsers.length} users
          </span>

        </div>

        {filteredUsers.length === 0 ? (

          <div className="py-16 text-center">

            <Users
              size={48}
              className="mx-auto mb-4 text-slate-300"
            />

            <h3 className="font-semibold text-slate-700">
              No users found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {users.length === 0
                ? "No registered users are available."
                : "Try changing your search or filters."}
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">

                <tr>
                  <th className="px-5 py-4 font-semibold">
                    User
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Role
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Created Date
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredUsers.map((user) => (

                  <tr
                    key={user.id}
                    className="hover:bg-slate-50"
                  >

                    {/* USER DETAILS */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">

                          {user.name
                            .trim()
                            .charAt(0)
                            .toUpperCase() || "U"}

                        </div>

                        <div>
                          <p className="font-medium text-slate-900">
                            {user.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {user.email}
                          </p>
                        </div>

                      </div>

                    </td>

                    {/* ROLE */}

                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${getRoleColor(
                          user.role
                        )}`}
                      >
                        {getRoleIcon(user.role)}

                        {user.role === "ADMIN"
                          ? "Admin"
                          : user.role === "TEACHER"
                            ? "Teacher"
                            : "Student"}
                      </span>

                    </td>

                    {/* ACCOUNT STATUS */}

                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
                          user.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >

                        <span
                          className={`h-2 w-2 rounded-full ${
                            user.isActive
                              ? "bg-green-500"
                              : "bg-red-500"
                          }`}
                        />

                        {user.isActive
                          ? "Active"
                          : "Inactive"}

                      </span>

                    </td>

                    {/* CREATED DATE */}

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(user.createdAt)}
                    </td>

                    {/* ACCOUNT ACTION */}

                    <td className="px-5 py-4">

                      {user.role === "ADMIN" ? (

                        <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                          <ShieldCheck size={16} />
                          Protected Account
                        </span>

                      ) : (

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleStatusChange(user)
                          }
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.isActive
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-green-200 text-green-600 hover:bg-green-50"
                          }`}
                        >

                          <Power size={15} />

                          {isPending &&
                          updatingId === user.id
                            ? "Updating..."
                            : user.isActive
                              ? "Deactivate"
                              : "Activate"}

                        </button>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* SECURITY INFORMATION */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">

        <ShieldCheck
          size={22}
          className="shrink-0 text-blue-600"
        />

        <div>

          <h3 className="text-sm font-semibold text-blue-800">
            Account Security
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-blue-700">
            Deactivating a user prevents account access
            and invalidates existing sessions. Academic
            records remain unchanged. Administrator
            accounts are protected from status changes.
          </p>

        </div>

      </div>

    </div>
  );
}