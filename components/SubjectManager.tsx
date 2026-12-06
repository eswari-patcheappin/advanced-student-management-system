
"use client";

import {
    useState,
    useActionState,
    useTransition
} from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    BookOpen
} from "lucide-react";

import {
    createSubject,
    updateSubject,
    deleteSubject
} from "@/actions/subject";

interface Department {
    id: string;
    name: string;
    code: string;
}

interface SubjectData {
    id: string;
    name: string;
    code: string;
    departmentId: string;
    departmentName: string;
    semester: number;
    credits: number;
    type: "THEORY" | "PRACTICAL";
}

const initialState = {
    success: false,
    message: ""
};

const inputStyle =
    "w-full border border-gray-300 rounded-lg px-4 py-2";

const semesters = Array.from(
    { length: 8 },
    (_, index) => index + 1
);

function SubjectForm({
    subject,
    departments,
    onClose
}: {
    subject: SubjectData | null;
    departments: Department[];
    onClose: () => void;
}) {

    const action = subject
        ? updateSubject.bind(null, subject.id)
        : createSubject;

    const [state, formAction, isPending] =
        useActionState(action, initialState);

    const [values, setValues] = useState({
        name: subject?.name || "",
        code: subject?.code || "",
        department: subject?.departmentId || "",
        semester: String(subject?.semester || ""),
        credits: String(subject?.credits || 3),
        type: subject?.type || "THEORY"
    });

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="subject-form-title"
                className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
            >

                <div className="flex justify-between items-center mb-5">

                    <h2 id="subject-form-title" className="text-xl font-bold">
                        {subject ? "Edit Subject" : "Add Subject"}
                    </h2>

                    <button
                        onClick={onClose}
                        disabled={isPending}
                        aria-label="Close"
                        className="cursor-pointer"
                    >
                        <X size={22} />
                    </button>

                </div>

                {state.success ? (

                    <div className="space-y-4">

                        <p className="bg-green-50 text-green-700 p-3 rounded-lg">
                            {state.message}
                        </p>

                        <button
                            onClick={onClose}
                            className="w-full bg-blue-600 text-white py-2 rounded-lg cursor-pointer"
                        >
                            Done
                        </button>

                    </div>

                ) : (

                    <form action={formAction} className="space-y-4">

                        <div>
                            <label htmlFor="name" className="block text-sm font-medium mb-1">
                                Subject Name *
                            </label>

                            <input
                                id="name"
                                name="name"
                                value={values.name}
                                onChange={e => setValues({
                                    ...values,
                                    name: e.target.value
                                })}
                                placeholder="Database Management Systems"
                                required
                                maxLength={100}
                                className={inputStyle}
                            />
                        </div>

                        <div>
                            <label htmlFor="code" className="block text-sm font-medium mb-1">
                                Subject Code *
                            </label>

                            <input
                                id="code"
                                name="code"
                                value={values.code}
                                onChange={e => setValues({
                                    ...values,
                                    code: e.target.value.toUpperCase()
                                })}
                                placeholder="CS301"
                                required
                                maxLength={15}
                                className={inputStyle}
                            />
                        </div>

                        <div>
                            <label htmlFor="department" className="block text-sm font-medium mb-1">
                                Department *
                            </label>

                            <select
                                id="department"
                                name="department"
                                value={values.department}
                                onChange={e => setValues({
                                    ...values,
                                    department: e.target.value
                                })}
                                required
                                className={inputStyle}
                            >
                                <option value="">
                                    Select Department
                                </option>

                                {departments.map(department => (
                                    <option
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name} ({department.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">

                            <div>
                                <label htmlFor="semester" className="block text-sm font-medium mb-1">
                                    Semester *
                                </label>

                                <select
                                    id="semester"
                                    name="semester"
                                    value={values.semester}
                                    onChange={e => setValues({
                                        ...values,
                                        semester: e.target.value
                                    })}
                                    required
                                    className={inputStyle}
                                >
                                    <option value="">Select Semester</option>

                                    {semesters.map(semester => (
                                        <option key={semester} value={semester}>
                                            Semester {semester}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="credits" className="block text-sm font-medium mb-1">
                                    Credits *
                                </label>

                                <input
                                    id="credits"
                                    name="credits"
                                    type="number"
                                    min={1}
                                    max={10}
                                    step={1}
                                    value={values.credits}
                                    onChange={e => setValues({
                                        ...values,
                                        credits: e.target.value
                                    })}
                                    required
                                    className={inputStyle}
                                />
                            </div>

                        </div>

                        <div>
                            <label htmlFor="type" className="block text-sm font-medium mb-1">
                                Subject Type *
                            </label>

                            <select
                                id="type"
                                name="type"
                                value={values.type}
                                onChange={e => setValues({
                                    ...values,
                                    type: e.target.value as "THEORY" | "PRACTICAL"
                                })}
                                required
                                className={inputStyle}
                            >
                                <option value="THEORY">Theory</option>
                                <option value="PRACTICAL">Practical</option>
                            </select>
                        </div>

                        {state.message && (
                            <p role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                                {state.message}
                            </p>
                        )}

                        <div className="flex justify-end gap-3">

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isPending}
                                className="border border-gray-300 px-4 py-2 rounded-lg cursor-pointer"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isPending}
                                className="bg-blue-600 text-white px-5 py-2 rounded-lg disabled:opacity-50 cursor-pointer"
                            >
                                {isPending
                                    ? "Saving..."
                                    : subject
                                        ? "Update"
                                        : "Create"}
                            </button>

                        </div>

                    </form>

                )}

            </div>

        </div>
    );
}

export default function SubjectManager({
    subjects,
    departments
}: {
    subjects: SubjectData[];
    departments: Department[];
}) {

    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [semesterFilter, setSemesterFilter] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [selected, setSelected] =
        useState<SubjectData | null>(null);

    const [feedback, setFeedback] = useState(initialState);

    const [isDeleting, startTransition] = useTransition();

    const filteredSubjects = subjects.filter(subject => {

        const query = search.trim().toLowerCase();

        const matchesSearch =
            subject.name.toLowerCase().includes(query) ||
            subject.code.toLowerCase().includes(query);

        const matchesDepartment =
            !departmentFilter ||
            subject.departmentId === departmentFilter;

        const matchesSemester =
            !semesterFilter ||
            String(subject.semester) === semesterFilter;

        return (
            matchesSearch &&
            matchesDepartment &&
            matchesSemester
        );
    });

    function handleDelete(subject: SubjectData) {

        if (!window.confirm(`Delete ${subject.name}?`)) {
            return;
        }

        startTransition(async () => {
            const result = await deleteSubject(subject.id);
            setFeedback(result);
        });
    }

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>
                    <h1 className="text-3xl font-bold">
                        Subjects
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage academic subjects and curriculum
                    </p>
                </div>

                <button
                    disabled={departments.length === 0 || isDeleting}
                    onClick={() => {
                        setSelected(null);
                        setShowForm(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                    <Plus size={20} />
                    Add Subject
                </button>

            </div>

            {departments.length === 0 && (
                <p className="bg-yellow-50 text-yellow-800 p-4 rounded-lg">
                    Create a department before adding subjects.
                </p>
            )}

            <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">

                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                    <BookOpen size={28} />
                </div>

                <div>
                    <p className="text-sm text-gray-500">
                        Total Subjects
                    </p>

                    <h2 className="text-3xl font-bold">
                        {subjects.length}
                    </h2>
                </div>

            </div>

            {feedback.message && (
                <p
                    role="status"
                    className={`p-3 rounded-lg ${
                        feedback.success
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                    }`}
                >
                    {feedback.message}
                </p>
            )}

            <div className="bg-white border border-gray-200 rounded-xl">

                <div className="p-4 flex flex-wrap gap-4 border-b border-gray-200">

                    <div className="flex items-center gap-3 border border-gray-300 rounded-lg px-4 py-2 flex-1 min-w-48">

                        <Search size={20} className="text-gray-400" />

                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search subjects..."
                            aria-label="Search subjects"
                            className="w-full outline-none"
                        />

                    </div>

                    <select
                        value={departmentFilter}
                        onChange={e => setDepartmentFilter(e.target.value)}
                        aria-label="Filter by department"
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    >
                        <option value="">All Departments</option>

                        {departments.map(department => (
                            <option
                                key={department.id}
                                value={department.id}
                            >
                                {department.code}
                            </option>
                        ))}
                    </select>

                    <select
                        value={semesterFilter}
                        onChange={e => setSemesterFilter(e.target.value)}
                        aria-label="Filter by semester"
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    >
                        <option value="">All Semesters</option>

                        {semesters.map(semester => (
                            <option key={semester} value={semester}>
                                Semester {semester}
                            </option>
                        ))}
                    </select>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="p-4">Code</th>
                                <th className="p-4">Subject Name</th>
                                <th className="p-4">Department</th>
                                <th className="p-4">Semester</th>
                                <th className="p-4">Credits</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredSubjects.length === 0 ? (

                                <tr>
                                    <td colSpan={7} className="p-10 text-center text-gray-500">
                                        No subjects found.
                                    </td>
                                </tr>

                            ) : (

                                filteredSubjects.map(subject => (

                                    <tr
                                        key={subject.id}
                                        className="border-t border-gray-100 hover:bg-gray-50"
                                    >

                                        <td className="p-4">
                                            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-md font-medium">
                                                {subject.code}
                                            </span>
                                        </td>

                                        <td className="p-4 font-medium">
                                            {subject.name}
                                        </td>

                                        <td className="p-4">
                                            {subject.departmentName}
                                        </td>

                                        <td className="p-4">
                                            Semester {subject.semester}
                                        </td>

                                        <td className="p-4">
                                            {subject.credits}
                                        </td>

                                        <td className="p-4">

                                            <span className={`px-3 py-1 rounded-md text-xs font-medium ${
                                                subject.type === "THEORY"
                                                    ? "bg-purple-50 text-purple-700"
                                                    : "bg-green-50 text-green-700"
                                            }`}>
                                                {subject.type === "THEORY"
                                                    ? "Theory"
                                                    : "Practical"}
                                            </span>

                                        </td>

                                        <td className="p-4">

                                            <div className="flex gap-3">

                                                <button
                                                    onClick={() => {
                                                        setSelected(subject);
                                                        setShowForm(true);
                                                    }}
                                                    disabled={isDeleting}
                                                    aria-label="Edit subject"
                                                    className="text-blue-600 hover:bg-blue-50 p-2 rounded-md cursor-pointer"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(subject)}
                                                    disabled={isDeleting}
                                                    aria-label="Delete subject"
                                                    className="text-red-600 hover:bg-red-50 p-2 rounded-md cursor-pointer"
                                                >
                                                    <Trash2 size={18} />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {showForm && (
                <SubjectForm
                    subject={selected}
                    departments={departments}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>
    );
}
