"use client";

import { useActionState, useState, useTransition } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  GraduationCap,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  createStudent,
  updateStudent,
  deleteStudent,
  toggleStudentStatus,
} from "@/actions/student";

type Student = {
  id: string;
  name: string;
  email: string;
  admissionNumber: string;
  rollNumber: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  admissionDate: string;
  isActive: boolean;
};

type Department = {
  id: string;
  name: string;
  code: string;
};

type AcademicClass = {
  id: string;
  name: string;
  departmentId: string;
  year: number;
  section: string;
  academicYear: string;
};

type Props = {
  students: Student[];
  departments: Department[];
  classes: AcademicClass[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelStyle =
  "mb-1 block text-sm font-medium text-slate-700";

// STUDENT FORM

function StudentForm({
  student,
  departments,
  classes,
  onClose,
}: {
  student: Student | null;
  departments: Department[];
  classes: AcademicClass[];
  onClose: () => void;
}) {
  const action = student
    ? updateStudent.bind(null, student.id)
    : createStudent;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [form, setForm] = useState({
    name: student?.name ?? "",
    email: student?.email ?? "",
    admissionNumber: student?.admissionNumber ?? "",
    rollNumber: student?.rollNumber ?? "",
    department: student?.departmentId ?? "",
    class: student?.classId ?? "",
    dateOfBirth: student?.dateOfBirth ?? "",
    gender: student?.gender ?? "",
    phone: student?.phone ?? "",
    address: student?.address ?? "",
    guardianName: student?.guardianName ?? "",
    guardianPhone: student?.guardianPhone ?? "",
    admissionDate:
      student?.admissionDate ??
      new Date().toISOString().slice(0, 10),
    password: "",
  });

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  const availableClasses = classes.filter(
    (item) => item.departmentId === form.department
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* Form Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {student ? "Edit Student" : "Register Student"}
            </h2>

            <p className="text-sm text-slate-500">
              Enter student personal and academic details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            disabled={isPending}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {state.success ? (
          <div className="p-8 text-center">
            <UserCheck
              size={48}
              className="mx-auto mb-4 text-green-600"
            />

            <p className="font-medium text-green-700">
              {state.message}
            </p>

            <button
              onClick={onClose}
              className="mt-5 rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form action={formAction} className="space-y-6 p-6">

            {/* Personal Information */}

            <section>
              <h3 className="mb-4 border-b pb-2 font-semibold text-slate-800">
                Personal Information
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <div>
                  <label className={labelStyle}>
                    Full Name
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={(e) =>
                      updateField("name", e.target.value)
                    }
                    placeholder="Enter student name"
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={(e) =>
                      updateField("email", e.target.value)
                    }
                    placeholder="student@example.com"
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={(e) =>
                      updateField("dateOfBirth", e.target.value)
                    }
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={(e) =>
                      updateField("gender", e.target.value)
                    }
                    className={inputStyle}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelStyle}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={(e) =>
                      updateField("phone", e.target.value)
                    }
                    maxLength={10}
                    className={inputStyle}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelStyle}>
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={(e) =>
                      updateField("address", e.target.value)
                    }
                    rows={3}
                    className={inputStyle}
                    required
                  />
                </div>
              </div>
            </section>

            {/* Academic Information */}

            <section>
              <h3 className="mb-4 border-b pb-2 font-semibold text-slate-800">
                Academic Information
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <div>
                  <label className={labelStyle}>
                    Admission Number
                  </label>
                  <input
                    name="admissionNumber"
                    value={form.admissionNumber}
                    onChange={(e) =>
                      updateField("admissionNumber", e.target.value)
                    }
                    placeholder="ADM001"
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Roll Number
                  </label>
                  <input
                    name="rollNumber"
                    value={form.rollNumber}
                    onChange={(e) =>
                      updateField("rollNumber", e.target.value)
                    }
                    placeholder="CSE001"
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Department
                  </label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        department: e.target.value,
                        class: "",
                      }))
                    }
                    className={inputStyle}
                    required
                  >
                    <option value="">Select Department</option>

                    {departments.map((department) => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name} ({department.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelStyle}>
                    Class
                  </label>
                  <select
                    name="class"
                    value={form.class}
                    onChange={(e) =>
                      updateField("class", e.target.value)
                    }
                    disabled={!form.department}
                    className={inputStyle}
                    required
                  >
                    <option value="">Select Class</option>

                    {availableClasses.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} - {item.academicYear}
                      </option>
                    ))}
                  </select>

                  {form.department &&
                    availableClasses.length === 0 && (
                      <p className="mt-1 text-xs text-red-600">
                        No classes available in this department.
                      </p>
                    )}
                </div>

                <div>
                  <label className={labelStyle}>
                    Admission Date
                  </label>
                  <input
                    type="date"
                    name="admissionDate"
                    value={form.admissionDate}
                    onChange={(e) =>
                      updateField("admissionDate", e.target.value)
                    }
                    className={inputStyle}
                    required
                  />
                </div>
              </div>
            </section>

            {/* Guardian Information */}

            <section>
              <h3 className="mb-4 border-b pb-2 font-semibold text-slate-800">
                Guardian Information
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <div>
                  <label className={labelStyle}>
                    Guardian Name
                  </label>
                  <input
                    name="guardianName"
                    value={form.guardianName}
                    onChange={(e) =>
                      updateField("guardianName", e.target.value)
                    }
                    className={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Guardian Phone
                  </label>
                  <input
                    type="tel"
                    name="guardianPhone"
                    value={form.guardianPhone}
                    onChange={(e) =>
                      updateField("guardianPhone", e.target.value)
                    }
                    maxLength={10}
                    className={inputStyle}
                    required
                  />
                </div>
              </div>
            </section>

            {/* Login Information */}

            {!student && (
              <section>
                <h3 className="mb-4 border-b pb-2 font-semibold text-slate-800">
                  Login Information
                </h3>

                <label className={labelStyle}>
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={(e) =>
                    updateField("password", e.target.value)
                  }
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  className={inputStyle}
                  required
                />

                <p className="mt-2 text-xs text-slate-500">
                  The student can log in using the registered
                  email address and password.
                </p>
              </section>
            )}

            {/* Error Message */}

            {state.message && !state.success && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {state.message}
              </div>
            )}

            {/* Form Buttons */}

            <div className="flex justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-lg border px-5 py-2 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending
                  ? "Saving..."
                  : student
                  ? "Update Student"
                  : "Register Student"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// STUDENT MANAGEMENT

export default function StudentManager({
  students,
  departments,
  classes,
}: Props) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);

  const [feedback, setFeedback] = useState(initialState);

  const [isPending, startTransition] = useTransition();

  const activeCount = students.filter(
    (student) => student.isActive
  ).length;

  const inactiveCount = students.length - activeCount;

  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      student.name,
      student.email,
      student.admissionNumber,
      student.rollNumber,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    const matchesDepartment =
      !departmentFilter ||
      student.departmentId === departmentFilter;

    const matchesClass =
      !classFilter || student.classId === classFilter;

    const matchesStatus =
      !statusFilter ||
      (statusFilter === "ACTIVE" && student.isActive) ||
      (statusFilter === "INACTIVE" && !student.isActive);

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesClass &&
      matchesStatus
    );
  });

  function handleDelete(student: Student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteStudent(student.id);
      setFeedback(result);
    });
  }

  function handleStatus(student: Student) {
    const operation = student.isActive
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${operation} ${student.name}?`
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await toggleStudentStatus(student.id);
      setFeedback(result);
    });
  }

  function clearFilters() {
    setSearch("");
    setDepartmentFilter("");
    setClassFilter("");
    setStatusFilter("");
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Student Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage student profiles, academic details and accounts.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedStudent(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Register Student
        </button>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <GraduationCap size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Students
            </p>
            <h2 className="text-2xl font-bold">
              {students.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <UserCheck size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Active Students
            </p>
            <h2 className="text-2xl font-bold">
              {activeCount}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-red-100 p-3 text-red-600">
            <UserX size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Inactive Students
            </p>
            <h2 className="text-2xl font-bold">
              {inactiveCount}
            </h2>
          </div>
        </div>
      </div>

      {/* Feedback */}

      {feedback.message && (
        <div
          role="status"
          className={`rounded-lg p-3 text-sm ${
            feedback.success
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Search and Filters */}

      <div className="rounded-xl border bg-white p-4 shadow-sm">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className={`${inputStyle} pl-10`}
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setClassFilter("");
            }}
            className={inputStyle}
          >
            <option value="">All Departments</option>

            {departments.map((department) => (
              <option
                key={department.id}
                value={department.id}
              >
                {department.name}
              </option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className={inputStyle}
          >
            <option value="">All Classes</option>

            {classes
              .filter(
                (item) =>
                  !departmentFilter ||
                  item.departmentId === departmentFilter
              )
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} - {item.academicYear}
                </option>
              ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputStyle}
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div className="mt-3 flex justify-between text-sm">
          <span className="text-slate-500">
            Showing {filteredStudents.length} of {students.length} students
          </span>

          <button
            onClick={clearFilters}
            className="text-blue-600 hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Student Table */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Student",
                  "Admission No.",
                  "Roll No.",
                  "Department",
                  "Class",
                  "Phone",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-4 font-semibold"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    <GraduationCap
                      size={36}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    No students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                          {student.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-medium text-slate-800">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {student.admissionNumber}
                    </td>

                    <td className="px-4 py-4">
                      {student.rollNumber}
                    </td>

                    <td className="px-4 py-4">
                      {student.departmentName}
                    </td>

                    <td className="px-4 py-4">
                      {student.className}
                    </td>

                    <td className="px-4 py-4">
                      {student.phone}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          student.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {student.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          title="Edit Student"
                          aria-label={`Edit ${student.name}`}
                          disabled={isPending}
                          onClick={() => {
                            setSelectedStudent(student);
                            setShowForm(true);
                          }}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={
                            student.isActive
                              ? "Deactivate Account"
                              : "Activate Account"
                          }
                          aria-label={
                            student.isActive
                              ? "Deactivate account"
                              : "Activate account"
                          }
                          disabled={isPending}
                          onClick={() => handleStatus(student)}
                          className="rounded-lg p-2 text-orange-600 hover:bg-orange-50 disabled:opacity-50"
                        >
                          <Power size={17} />
                        </button>

                        <button
                          title="Delete Student"
                          aria-label={`Delete ${student.name}`}
                          disabled={isPending}
                          onClick={() => handleDelete(student)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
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

      {/* Student Form Modal */}

      {showForm && (
        <StudentForm
          student={selectedStudent}
          departments={departments}
          classes={classes}
          onClose={() => {
            setShowForm(false);
            setSelectedStudent(null);
          }}
        />
      )}
    </div>
  );
}