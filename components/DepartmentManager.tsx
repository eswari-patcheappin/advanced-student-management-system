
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
    Building2
} from "lucide-react";

import {
    createDepartment,
    updateDepartment,
    deleteDepartment
} from "@/actions/department";

interface Department {
    id: string;
    name: string;
    code: string;
    description: string;
}

const initialState = {
    success: false,
    message: ""
};

function DepartmentForm({
    department,
    onClose
}: {
    department: Department | null;
    onClose: () => void;
}) {
    const action = department
        ? updateDepartment.bind(null, department.id)
        : createDepartment;

    const [state, formAction, isPending] = useActionState(
        action,
        initialState
    );

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="department-form-title"
                className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6"
            >
                <div className="flex justify-between items-center mb-5">

                    <h2
                        id="department-form-title"
                        className="text-xl font-bold"
                    >
                        {department
                            ? "Edit Department"
                            : "Add Department"}
                    </h2>

                    <button
                        onClick={onClose}
                        disabled={isPending}
                        aria-label="Close"
                        className="text-gray-500 hover:text-gray-900 cursor-pointer"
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
                                Department Name *
                            </label>

                            <input
                                id="name"
                                name="name"
                                defaultValue={department?.name}
                                required
                                maxLength={100}
                                placeholder="Computer Science"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                            />
                        </div>

                        <div>
                            <label htmlFor="code" className="block text-sm font-medium mb-1">
                                Department Code *
                            </label>

                            <input
                                id="code"
                                name="code"
                                defaultValue={department?.code}
                                required
                                maxLength={10}
                                placeholder="CSE"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 uppercase"
                            />
                        </div>

                        <div>
                            <label htmlFor="description" className="block text-sm font-medium mb-1">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                defaultValue={department?.description}
                                maxLength={500}
                                rows={3}
                                placeholder="Enter department description"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                            />
                        </div>

                        {state.message && (
                            <p role="alert" className="text-sm bg-red-50 text-red-600 p-3 rounded-lg">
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
                                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                            >
                                {isPending
                                    ? "Saving..."
                                    : department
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

export default function DepartmentManager({
    departments
}: {
    departments: Department[];
}) {
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [selected, setSelected] =
        useState<Department | null>(null);

    const [feedback, setFeedback] = useState(initialState);

    const [isDeleting, startTransition] = useTransition();

    const filteredDepartments = departments.filter(
        (department) =>
            department.name.toLowerCase().includes(search.toLowerCase()) ||
            department.code.toLowerCase().includes(search.toLowerCase())
    );

    function handleDelete(department: Department) {
        if (!window.confirm(
            `Delete ${department.name}?`
        )) {
            return;
        }

        startTransition(async () => {
            const result = await deleteDepartment(department.id);
            setFeedback(result);
        });
    }

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>
                    <h1 className="text-3xl font-bold">
                        Departments
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage academic departments
                    </p>
                </div>

                <button
                    onClick={() => {
                        setSelected(null);
                        setShowForm(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                    <Plus size={20} />
                    Add Department
                </button>

            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">

                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                    <Building2 size={28} />
                </div>

                <div>
                    <p className="text-gray-500 text-sm">
                        Total Departments
                    </p>

                    <h2 className="text-3xl font-bold">
                        {departments.length}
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

            <div className="bg-white rounded-xl border border-gray-200">

                <div className="p-4 border-b border-gray-200">

                    <div className="flex items-center gap-3 border border-gray-300 rounded-lg px-4 py-2 max-w-md">

                        <Search size={20} className="text-gray-400" />

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search departments..."
                            aria-label="Search departments"
                            className="w-full outline-none"
                        />

                    </div>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-gray-50 text-gray-600">

                            <tr>
                                <th className="p-4">Code</th>
                                <th className="p-4">Department Name</th>
                                <th className="p-4">Description</th>
                                <th className="p-4">Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filteredDepartments.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-10 text-center text-gray-500">
                                        No departments found.
                                    </td>
                                </tr>
                            ) : (
                                filteredDepartments.map((department) => (
                                    <tr
                                        key={department.id}
                                        className="border-t border-gray-100 hover:bg-gray-50"
                                    >

                                        <td className="p-4">
                                            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-md font-medium">
                                                {department.code}
                                            </span>
                                        </td>

                                        <td className="p-4 font-medium">
                                            {department.name}
                                        </td>

                                        <td className="p-4 text-gray-500">
                                            {department.description || "—"}
                                        </td>

                                        <td className="p-4">

                                            <div className="flex gap-3">

                                                <button
                                                    onClick={() => {
                                                        setSelected(department);
                                                        setShowForm(true);
                                                    }}
                                                    disabled={isDeleting}
                                                    aria-label="Edit department"
                                                    className="text-blue-600 hover:bg-blue-50 p-2 rounded-md cursor-pointer"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(department)}
                                                    disabled={isDeleting}
                                                    aria-label="Delete department"
                                                    className="text-red-600 hover:bg-red-50 p-2 rounded-md cursor-pointer disabled:opacity-50"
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
                <DepartmentForm
                    department={selected}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>
    );
}
