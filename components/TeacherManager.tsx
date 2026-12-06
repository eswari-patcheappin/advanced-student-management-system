
"use client";

import {
  useState,
  useActionState,
  useTransition,
} from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Power,
  Users,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  createTeacher,
  updateTeacher,
  deleteTeacher,
  toggleTeacherStatus,
} from "@/actions/teacher";

interface Department {
  id: string;
  name: string;
  code: string;
}

interface TeacherData {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  departmentId: string;
  departmentName: string;
  phone: string;
  designation: string;
  qualification: string;
  joiningDate: string;
  isActive: boolean;
}

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full border border-gray-300 rounded-lg px-4 py-2";

function TeacherForm({
  teacher,
  departments,
  onClose,
}: {
  teacher: TeacherData | null;
  departments: Department[];
  onClose: () => void;
}) {
  const action = teacher
    ? updateTeacher.bind(null, teacher.id)
    : createTeacher;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [values, setValues] = useState({
    name: teacher?.name || "",
    email: teacher?.email || "",
    employeeId: teacher?.employeeId || "",
    department: teacher?.departmentId || "",
    phone: teacher?.phone || "",
    designation: teacher?.designation || "",
    qualification: teacher?.qualification || "",
    joiningDate: teacher?.joiningDate || "",
    password: "",
  });

  function updateField(
    field: keyof typeof values,
    value: string
  ) {
    setValues(previous => ({
      ...previous,
      [field]: value,
    }));
  }

  const fields = [
    {
      name: "name",
      label: "Teacher Name",
      type: "text",
      placeholder: "Arun Kumar",
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      placeholder: "teacher@school.com",
    },
    {
      name: "employeeId",
      label: "Employee ID",
      type: "text",
      placeholder: "EMP001",
    },
    {
      name: "phone",
      label: "Phone",
      type: "tel",
      placeholder: "9876543210",
    },
    {
      name: "designation",
      label: "Designation",
      type: "text",
      placeholder: "Assistant Professor",
    },
    {
      name: "qualification",
      label: "Qualification",
      type: "text",
      placeholder: "M.E. Computer Science",
    },
    {
      name: "joiningDate",
      label: "Joining Date",
      type: "date",
      placeholder: "",
    },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="teacher-form-title"
        className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-5">
          <h2 id="teacher-form-title" className="text-xl font-bold">
            {teacher ? "Edit Teacher" : "Add Teacher"}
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
          <form action={formAction} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map(field => (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="block text-sm font-medium mb-1"
                  >
                    {field.label} *
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={values[field.name]}
                    onChange={e =>
                      updateField(field.name, e.target.value)
                    }
                    required
                    className={inputStyle}
                  />
                </div>
              ))}

              <div>
                <label
                  htmlFor="department"
                  className="block text-sm font-medium mb-1"
                >
                  Department *
                </label>

                <select
                  id="department"
                  name="department"
                  value={values.department}
                  onChange={e =>
                    updateField("department", e.target.value)
                  }
                  required
                  className={inputStyle}
                >
                  <option value="">Select Department</option>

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
            </div>

            {!teacher && (
              <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                <h3 className="font-semibold text-blue-800">
                  Login Account
                </h3>

                <p className="text-sm text-blue-700">
                  A teacher login account will be created using
                  the email and password provided.
                </p>

                <label
                  htmlFor="password"
                  className="block text-sm font-medium"
                >
                  Initial Password *
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={values.password}
                  onChange={e =>
                    updateField("password", e.target.value)
                  }
                  minLength={8}
                  required
                  placeholder="Enter a strong password"
                  className={`${inputStyle} bg-white`}
                />
              </div>
            )}

            {state.message && (
              <p
                role="alert"
                className="bg-red-50 text-red-600 p-3 rounded-lg text-sm"
              >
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
                  : teacher
                    ? "Update Teacher"
                    : "Create Teacher"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function TeacherManager({
  teachers,
  departments,
}: {
  teachers: TeacherData[];
  departments: Department[];
}) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [selected, setSelected] =
    useState<TeacherData | null>(null);

  const [feedback, setFeedback] = useState(initialState);

  const [isPending, startTransition] = useTransition();

  const activeCount = teachers.filter(
    teacher => teacher.isActive
  ).length;

  const stats = [
    {
      title: "Total Teachers",
      value: teachers.length,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Teachers",
      value: activeCount,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Inactive Teachers",
      value: teachers.length - activeCount,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
  ];

  const filteredTeachers = teachers.filter(teacher => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      teacher.name.toLowerCase().includes(query) ||
      teacher.email.toLowerCase().includes(query) ||
      teacher.employeeId.toLowerCase().includes(query);

    const matchesDepartment =
      !departmentFilter ||
      teacher.departmentId === departmentFilter;

    const matchesStatus =
      !statusFilter ||
      (statusFilter === "ACTIVE" && teacher.isActive) ||
      (statusFilter === "INACTIVE" && !teacher.isActive);

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesStatus
    );
  });

  function handleDelete(teacher: TeacherData) {
    if (
      !window.confirm(
        `Delete ${teacher.name} and their login account?`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteTeacher(teacher.id);
      setFeedback(result);
    });
  }

  function handleStatus(teacher: TeacherData) {
    const action = teacher.isActive
      ? "Deactivate"
      : "Activate";

    if (!window.confirm(`${action} ${teacher.name}?`)) {
      return;
    }

    startTransition(async () => {
      const result = await toggleTeacherStatus(teacher.id);
      setFeedback(result);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Teachers</h1>

          <p className="text-gray-500 mt-1">
            Manage teaching staff and login accounts
          </p>
        </div>

        <button
          disabled={departments.length === 0 || isPending}
          onClick={() => {
            setSelected(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          <Plus size={20} />
          Add Teacher
        </button>
      </div>

      {departments.length === 0 && (
        <p className="bg-yellow-50 text-yellow-800 p-4 rounded-lg">
          Create a department before adding teachers.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map(stat => (
          <div
            key={stat.title}
            className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4"
          >
            <div className={`p-3 rounded-xl ${stat.color}`}>
              <stat.icon size={26} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                {stat.title}
              </p>

              <h2 className="text-3xl font-bold">
                {stat.value}
              </h2>
            </div>
          </div>
        ))}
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
              placeholder="Search teachers..."
              aria-label="Search teachers"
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
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="border border-gray-300 rounded-lg px-4 py-2"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-4">Employee ID</th>
                <th className="p-4">Teacher</th>
                <th className="p-4">Department</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-gray-500"
                  >
                    No teachers found.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map(teacher => (
                  <tr
                    key={teacher.id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium">
                      {teacher.employeeId}
                    </td>

                    <td className="p-4">
                      <div className="font-medium">
                        {teacher.name}
                      </div>

                      <div className="text-xs text-gray-500">
                        {teacher.email}
                      </div>
                    </td>

                    <td className="p-4">
                      {teacher.departmentName}
                    </td>

                    <td className="p-4">
                      {teacher.designation}
                    </td>

                    <td className="p-4">
                      {teacher.phone}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-md text-xs font-medium ${
                          teacher.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {teacher.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelected(teacher);
                            setShowForm(true);
                          }}
                          disabled={isPending}
                          aria-label="Edit teacher"
                          title="Edit"
                          className="text-blue-600 hover:bg-blue-50 p-2 rounded-md cursor-pointer"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleStatus(teacher)}
                          disabled={isPending}
                          aria-label={
                            teacher.isActive
                              ? "Deactivate teacher"
                              : "Activate teacher"
                          }
                          title={
                            teacher.isActive
                              ? "Deactivate"
                              : "Activate"
                          }
                          className="text-orange-600 hover:bg-orange-50 p-2 rounded-md cursor-pointer"
                        >
                          <Power size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(teacher)}
                          disabled={isPending}
                          aria-label="Delete teacher"
                          title="Delete"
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
        <TeacherForm
          teacher={selected}
          departments={departments}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
