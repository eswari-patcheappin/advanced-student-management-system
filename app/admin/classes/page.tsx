import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import Class from "@/models/Class";
import Department from "@/models/Department";
import ClassManager from "@/components/ClassManager";

async function ClassContent() {

    await connection();
    await requireRole("ADMIN");
    await connectDB();

    const [classes, departments] = await Promise.all([
        Class.find()
            .populate("department", "name code")
            .sort({ name: 1 }),

        Department.find()
            .sort({ name: 1 })
    ]);

    const formattedClasses = classes.map(item => ({
        id: item._id.toString(),
        name: item.name,
        departmentId: item.department?._id.toString() || "",
        departmentName: item.department?.name || "Unknown",
        year: item.year,
        section: item.section,
        academicYear: item.academicYear
    }));

    const formattedDepartments = departments.map(item => ({
        id: item._id.toString(),
        name: item.name,
        code: item.code
    }));

    return (
        <ClassManager
            classes={formattedClasses}
            departments={formattedDepartments}
        />
    );
}

export default function ClassesPage() {
    return (
        <Suspense fallback={<p>Loading classes...</p>}>
            <ClassContent />
        </Suspense>
    );
}