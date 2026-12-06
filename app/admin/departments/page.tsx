import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import Department from "@/models/Department";
import DepartmentManager from "@/components/DepartmentManager";

async function DepartmentContent() {
    await connection();

    await requireRole("ADMIN");
    await connectDB();

    const departments = await Department.find()
        .sort({ name: 1 });

    const formattedDepartments = departments.map(
        (department) => ({
            id: department._id.toString(),
            name: department.name,
            code: department.code,
            description: department.description || ""
        })
    );

    return (
        <DepartmentManager
            departments={formattedDepartments}
        />
    );
}

export default function DepartmentsPage() {
    return (
        <Suspense fallback={<p>Loading departments...</p>}>
            <DepartmentContent />
        </Suspense>
    );
}