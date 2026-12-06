import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/authorization";
import Subject from "@/models/Subject";
import Department from "@/models/Department";
import SubjectManager from "@/components/SubjectManager";

async function SubjectContent() {

    await connection();
    await requireRole("ADMIN");
    await connectDB();

    const [subjects, departments] = await Promise.all([
        Subject.find()
            .populate("department", "name code")
            .sort({ semester: 1, name: 1 }),

        Department.find()
            .sort({ name: 1 })
    ]);

    const formattedSubjects = subjects.map(subject => ({
        id: subject._id.toString(),
        name: subject.name,
        code: subject.code,
        departmentId: subject.department?._id.toString() || "",
        departmentName: subject.department?.name || "Unknown",
        semester: subject.semester,
        credits: subject.credits,
        type: subject.type as "THEORY" | "PRACTICAL"
    }));

    const formattedDepartments = departments.map(department => ({
        id: department._id.toString(),
        name: department.name,
        code: department.code
    }));

    return (
        <SubjectManager
            subjects={formattedSubjects}
            departments={formattedDepartments}
        />
    );
}

export default function SubjectsPage() {
    return (
        <Suspense fallback={<p>Loading subjects...</p>}>
            <SubjectContent />
        </Suspense>
    );
}