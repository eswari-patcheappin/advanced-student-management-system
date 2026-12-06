import StatCard from "@/components/StatCard";
import { requireRole } from "@/lib/authorization";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Department from "@/models/Department";
import { connectDB } from "@/lib/mongodb";
import Class from "@/models/Class";
import Teacher from "@/models/Teacher";
import Student from "@/models/Student";

import {
  GraduationCap,
  Users,
  Building2,
  School,
  PlusCircle,
} from "lucide-react";

async function AdminContent() {
  await connection();

  const session = await requireRole("ADMIN");
  await connectDB();

  const departmentCount = await Department.countDocuments();
  const classCount = await Class.countDocuments();
  const teacherCount = await Teacher.countDocuments();
  const studentCount = await Student.countDocuments();

  const quickActions = [
    { name: "Manage Students", href: "/admin/students" },
    { name: "Manage Teachers", href: "/admin/teachers" },
    { name: "Manage Departments", href: "/admin/departments" },
    { name: "Manage Classes", href: "/admin/classes" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>

        <p className="text-gray-500 mt-1">Welcome back, {session.user.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Students"
          value={studentCount}
          icon={GraduationCap}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Total Teachers"
          value={teacherCount}
          icon={Users}
          color="bg-green-100 text-green-600"
        />

        <StatCard
          title="Departments"
          value={departmentCount}
          icon={Building2}
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Total Classes"
          value={classCount}
          icon={School}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      <section className="bg-white p-6 rounded-xl border border-gray-200">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 border border-gray-200 p-4 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors"
            >
              <PlusCircle size={20} className="text-blue-600" />

              {item.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function Admin() {
  return (
    <Suspense fallback={<p>Loading dashboard...</p>}>
      <AdminContent />
    </Suspense>
  );
}
