"use client";

import {
  useActionState,
  useState,
  useTransition,
} from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Users,
  School,
  CheckCircle,
} from "lucide-react";

import {
  createTeachingAssignment,
  updateTeachingAssignment,
  deleteTeachingAssignment,
} from "@/actions/teachingAssignment";

type TeachingAssignment = {
  id: string;
  teacherId: string;
  teacherName: string;
  employeeId: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  semester: number;
  academicYear: string;
};

type Teacher = {
  id: string;
  name: string;
  employeeId: string;
  departmentName: string;
  isActive: boolean;
};

type AcademicClass = {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  year: number;
  academicYear: string;
};

type Subject = {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  semester: number;
};

type Props = {
  assignments: TeachingAssignment[];
  teachers: Teacher[];
  classes: AcademicClass[];
  subjects: Subject[];
};

const initialState = {
  success: false,
  message: "",
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

const labelStyle =
  "mb-1 block text-sm font-medium text-slate-700";

// ASSIGNMENT FORM

function AssignmentForm({
  assignment,
  teachers,
  classes,
  subjects,
  onClose,
}: {
  assignment: TeachingAssignment | null;
  teachers: Teacher[];
  classes: AcademicClass[];
  subjects: Subject[];
  onClose: () => void;
}) {
  const action = assignment
    ? updateTeachingAssignment.bind(null, assignment.id)
    : createTeachingAssignment;

  const [state, formAction, isPending] =
    useActionState(action, initialState);

  const [teacherId, setTeacherId] = useState(
    assignment?.teacherId ?? ""
  );

  const [classId, setClassId] = useState(
    assignment?.classId ?? ""
  );

  const [subjectId, setSubjectId] = useState(
    assignment?.subjectId ?? ""
  );

  const selectedClass = classes.find(
    (item) => item.id === classId
  );

  const selectedSubject = subjects.find(
    (item) => item.id === subjectId
  );

  const availableTeachers = teachers.filter(
    (teacher) =>
      teacher.isActive ||
      teacher.id === assignment?.teacherId
  );

  const availableSubjects = subjects.filter(
    (subject) =>
      selectedClass &&
      subject.departmentId === selectedClass.departmentId &&
      Math.ceil(subject.semester / 2) === selectedClass.year
  );

  const semester = selectedSubject?.semester ?? "";

  const academicYear =
    selectedClass?.academicYear ?? "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* Header */}

        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {assignment
                ? "Edit Teaching Assignment"
                : "Assign Teacher"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Assign a teacher to a class and subject.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close form"
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {state.success ? (
          <div className="p-8 text-center">
            <CheckCircle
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
          <form
            action={formAction}
            className="space-y-5 p-6"
          >

            {/* Teacher */}

            <div>
              <label
                htmlFor="teacher"
                className={labelStyle}
              >
                Select Teacher
              </label>

              <select
                id="teacher"
                name="teacher"
                value={teacherId}
                onChange={(e) =>
                  setTeacherId(e.target.value)
                }
                className={inputStyle}
                required
              >
                <option value="">Select Teacher</option>

                {availableTeachers.map((teacher) => (
                  <option
                    key={teacher.id}
                    value={teacher.id}
                    disabled={!teacher.isActive}
                  >
                    {teacher.name} - {teacher.employeeId}
                    {" "}({teacher.departmentName})
                    {!teacher.isActive ? " - Inactive" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Class */}

            <div>
              <label
                htmlFor="class"
                className={labelStyle}
              >
                Select Class
              </label>

              <select
                id="class"
                name="class"
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setSubjectId("");
                }}
                className={inputStyle}
                required
              >
                <option value="">Select Class</option>

                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.academicYear}
                  </option>
                ))}
              </select>
            </div>

            {/* Class Information */}

            {selectedClass && (
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
                <p>
                  Department: {selectedClass.departmentName}
                </p>

                <p>Year: {selectedClass.year}</p>

                <p>
                  Available Semesters:{" "}
                  {selectedClass.year * 2 - 1} and{" "}
                  {selectedClass.year * 2}
                </p>
              </div>
            )}

            {/* Subject */}

            <div>
              <label
                htmlFor="subject"
                className={labelStyle}
              >
                Select Subject
              </label>

              <select
                id="subject"
                name="subject"
                value={subjectId}
                onChange={(e) =>
                  setSubjectId(e.target.value)
                }
                disabled={!classId}
                className={inputStyle}
                required
              >
                <option value="">Select Subject</option>

                {availableSubjects.map((subject) => (
                  <option
                    key={subject.id}
                    value={subject.id}
                  >
                    {subject.name} ({subject.code}) -
                    Semester {subject.semester}
                  </option>
                ))}
              </select>

              {classId &&
                availableSubjects.length === 0 && (
                  <p className="mt-2 text-xs text-red-600">
                    No matching subjects available for this
                    class department and year.
                  </p>
                )}
            </div>

            {/* Semester & Academic Year */}

            <div className="grid grid-cols-2 gap-4">

              <div>
                <label
                  htmlFor="semester"
                  className={labelStyle}
                >
                  Semester
                </label>

                <input
                  id="semester"
                  name="semester"
                  value={semester}
                  readOnly
                  placeholder="Automatic"
                  className={`${inputStyle} bg-slate-100`}
                />
              </div>

              <div>
                <label
                  htmlFor="academicYear"
                  className={labelStyle}
                >
                  Academic Year
                </label>

                <input
                  id="academicYear"
                  name="academicYear"
                  value={academicYear}
                  readOnly
                  placeholder="Automatic"
                  className={`${inputStyle} bg-slate-100`}
                />
              </div>
            </div>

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
                disabled={
                  isPending ||
                  !teacherId ||
                  !classId ||
                  !subjectId ||
                  !availableTeachers.some(
                    (teacher) =>
                      teacher.id === teacherId &&
                      teacher.isActive
                  )
                }
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending
                  ? "Saving..."
                  : assignment
                  ? "Update Assignment"
                  : "Assign Teacher"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// MAIN COMPONENT

export default function TeachingAssignmentManager({
  assignments,
  teachers,
  classes,
  subjects,
}: Props) {
  const [search, setSearch] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [selectedAssignment, setSelectedAssignment] =
    useState<TeachingAssignment | null>(null);

  const [feedback, setFeedback] =
    useState(initialState);

  const [isPending, startTransition] = useTransition();

  const assignedTeachers = new Set(
    assignments.map((item) => item.teacherId)
  ).size;

  const assignedClasses = new Set(
    assignments.map((item) => item.classId)
  ).size;

  const filteredAssignments = assignments.filter(
    (item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        item.teacherName,
        item.employeeId,
        item.className,
        item.subjectName,
        item.subjectCode,
      ].some((value) =>
        value.toLowerCase().includes(query)
      );

      const matchesTeacher =
        !teacherFilter ||
        item.teacherId === teacherFilter;

      const matchesClass =
        !classFilter ||
        item.classId === classFilter;

      const matchesSemester =
        !semesterFilter ||
        item.semester === Number(semesterFilter);

      return (
        matchesSearch &&
        matchesTeacher &&
        matchesClass &&
        matchesSemester
      );
    }
  );

  function handleDelete(item: TeachingAssignment) {
    const confirmed = window.confirm(
      `Remove ${item.teacherName}'s assignment for ${item.subjectName}?`
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteTeachingAssignment(
        item.id
      );

      setFeedback(result);
    });
  }

  function clearFilters() {
    setSearch("");
    setTeacherFilter("");
    setClassFilter("");
    setSemesterFilter("");
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Teaching Assignments
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage teacher, class and subject relationships.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedAssignment(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Assign Teacher
        </button>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <BookOpen size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Assignments
            </p>

            <h2 className="text-2xl font-bold">
              {assignments.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <Users size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Assigned Teachers
            </p>

            <h2 className="text-2xl font-bold">
              {assignedTeachers}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
            <School size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Assigned Classes
            </p>

            <h2 className="text-2xl font-bold">
              {assignedClasses}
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

      {/* Search & Filters */}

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
              placeholder="Search assignments..."
              aria-label="Search assignments"
              className={`${inputStyle} pl-10`}
            />
          </div>

          <select
            value={teacherFilter}
            onChange={(e) =>
              setTeacherFilter(e.target.value)
            }
            aria-label="Filter by teacher"
            className={inputStyle}
          >
            <option value="">All Teachers</option>

            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) =>
              setClassFilter(e.target.value)
            }
            aria-label="Filter by class"
            className={inputStyle}
          >
            <option value="">All Classes</option>

            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} - {item.academicYear}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) =>
              setSemesterFilter(e.target.value)
            }
            aria-label="Filter by semester"
            className={inputStyle}
          >
            <option value="">All Semesters</option>

            {Array.from(
              { length: 8 },
              (_, index) => index + 1
            ).map((semester) => (
              <option key={semester} value={semester}>
                Semester {semester}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex justify-between text-sm">
          <span className="text-slate-500">
            Showing {filteredAssignments.length} of{" "}
            {assignments.length} assignments
          </span>

          <button
            onClick={clearFilters}
            className="text-blue-600 hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Assignment Table */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {[
                  "Teacher",
                  "Class",
                  "Subject",
                  "Semester",
                  "Academic Year",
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

              {filteredAssignments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    <BookOpen
                      size={36}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    No teaching assignments found.
                  </td>
                </tr>
              ) : (
                filteredAssignments.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-medium text-slate-800">
                        {item.teacherName}
                      </p>

                      <p className="text-xs text-slate-500">
                        {item.employeeId}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      {item.className}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium">
                        {item.subjectName}
                      </p>

                      <p className="text-xs text-slate-500">
                        {item.subjectCode}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                        Semester {item.semester}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {item.academicYear}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          title="Edit Assignment"
                          aria-label="Edit assignment"
                          disabled={isPending}
                          onClick={() => {
                            setSelectedAssignment(item);
                            setShowForm(true);
                          }}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Delete Assignment"
                          aria-label="Delete assignment"
                          disabled={isPending}
                          onClick={() => handleDelete(item)}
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

      {/* Assignment Modal */}

      {showForm && (
        <AssignmentForm
          assignment={selectedAssignment}
          teachers={teachers}
          classes={classes}
          subjects={subjects}
          onClose={() => {
            setShowForm(false);
            setSelectedAssignment(null);
          }}
        />
      )}
    </div>
  );
}