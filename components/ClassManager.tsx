
"use client";

import {
    useActionState,
    useState,
    useTransition
} from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    School
} from "lucide-react";

import {
    createClass,
    updateClass,
    deleteClass
} from "@/actions/class";

interface Department {
    id: string;
    name: string;
    code: string;
}

interface ClassData {
    id: string;
    name: string;
    departmentId: string;
    departmentName: string;
    year: number;
    section: string;
    academicYear: string;
}

const initialState = {
    success: false,
    message: ""
};

const inputStyle =
    "w-full border border-gray-300 rounded-lg px-4 py-2";

function ClassForm({
    classData,
    departments,
    onClose
}: {
    classData: ClassData | null;
    departments: Department[];
    onClose: () => void;
}) {

    const action = classData
        ? updateClass.bind(null, classData.id)
        : createClass;

    const [state, formAction, isPending] =
        useActionState(action, initialState);

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="class-form-title"
                className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
            >

                <div className="flex justify-between items-center mb-5">

                    <h2 id="class-form-title" className="text-xl font-bold">
                        {classData ? "Edit Class" : "Add Class"}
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
                                Class Name *
                            </label>

                            <input
                                id="name"
                                name="name"
                                defaultValue={classData?.name}
                                placeholder="CSE 1-A"
                                required
                                maxLength={100}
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
                                defaultValue={classData?.departmentId || ""}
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
                                <label htmlFor="year" className="block text-sm font-medium mb-1">
                                    Year *
                                </label>

                                <select
                                    id="year"
                                    name="year"
                                    defaultValue={classData?.year || ""}
                                    required
                                    className={inputStyle}
                                >
                                    <option value="">Select Year</option>
                                    <option value="1">First Year</option>
                                    <option value="2">Second Year</option>
                                    <option value="3">Third Year</option>
                                    <option value="4">Fourth Year</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="section" className="block text-sm font-medium mb-1">
                                    Section *
                                </label>

                                <input
                                    id="section"
                                    name="section"
                                    defaultValue={classData?.section}
                                    placeholder="A"
                                    required
                                    maxLength={5}
                                    className={`${inputStyle} uppercase`}
                                />
                            </div>

                        </div>

                        <div>
                            <label htmlFor="academicYear" className="block text-sm font-medium mb-1">
                                Academic Year *
                            </label>

                            <input
                                id="academicYear"
                                name="academicYear"
                                defaultValue={classData?.academicYear || "2026-2027"}
                                placeholder="2026-2027"
                                required
                                className={inputStyle}
                            />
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
                                    : classData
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

export default function ClassManager({
    classes,
    departments
}: {
    classes: ClassData[];
    departments: Department[];
}) {

    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [selected, setSelected] =
        useState<ClassData | null>(null);

    const [feedback, setFeedback] = useState(initialState);

    const [isDeleting, startTransition] = useTransition();

    const filteredClasses = classes.filter(item => {

        const matchesSearch =
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            item.departmentName.toLowerCase().includes(search.toLowerCase()) ||
            item.section.toLowerCase().includes(search.toLowerCase());

        const matchesDepartment =
            !departmentFilter ||
            item.departmentId === departmentFilter;

        return matchesSearch && matchesDepartment;
    });

    function handleDelete(item: ClassData) {

        if (!window.confirm(`Delete ${item.name}?`)) {
            return;
        }

        startTransition(async () => {
            const result = await deleteClass(item.id);
            setFeedback(result);
        });
    }

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>
                    <h1 className="text-3xl font-bold">Classes</h1>

                    <p className="text-gray-500 mt-1">
                        Manage academic classes and sections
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
                    Add Class
                </button>

            </div>

            {departments.length === 0 && (
                <p className="bg-yellow-50 text-yellow-800 p-4 rounded-lg">
                    Create a department before adding classes.
                </p>
            )}

            <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">

                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                    <School size={28} />
                </div>

                <div>
                    <p className="text-sm text-gray-500">
                        Total Classes
                    </p>

                    <h2 className="text-3xl font-bold">
                        {classes.length}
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
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Search classes..."
                            aria-label="Search classes"
                            className="w-full outline-none"
                        />

                    </div>

                    <select
                        value={departmentFilter}
                        onChange={event => setDepartmentFilter(event.target.value)}
                        aria-label="Filter by department"
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    >
                        <option value="">All Departments</option>

                        {departments.map(department => (
                            <option
                                key={department.id}
                                value={department.id}
                            >
                                {department.name}
                            </option>
                        ))}
                    </select>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-gray-50 text-gray-600">

                            <tr>
                                <th className="p-4">Class Name</th>
                                <th className="p-4">Department</th>
                                <th className="p-4">Year</th>
                                <th className="p-4">Section</th>
                                <th className="p-4">Academic Year</th>
                                <th className="p-4">Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filteredClasses.length === 0 ? (

                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-gray-500">
                                        No classes found.
                                    </td>
                                </tr>

                            ) : (

                                filteredClasses.map(item => (

                                    <tr
                                        key={item.id}
                                        className="border-t border-gray-100 hover:bg-gray-50"
                                    >

                                        <td className="p-4 font-medium">
                                            {item.name}
                                        </td>

                                        <td className="p-4">
                                            {item.departmentName}
                                        </td>

                                        <td className="p-4">
                                            Year {item.year}
                                        </td>

                                        <td className="p-4">
                                            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-md">
                                                {item.section}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            {item.academicYear}
                                        </td>

                                        <td className="p-4">

                                            <div className="flex gap-3">

                                                <button
                                                    onClick={() => {
                                                        setSelected(item);
                                                        setShowForm(true);
                                                    }}
                                                    disabled={isDeleting}
                                                    aria-label="Edit class"
                                                    className="text-blue-600 hover:bg-blue-50 p-2 rounded-md cursor-pointer"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(item)}
                                                    disabled={isDeleting}
                                                    aria-label="Delete class"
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
                <ClassForm
                    classData={selected}
                    departments={departments}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>
    );
}
