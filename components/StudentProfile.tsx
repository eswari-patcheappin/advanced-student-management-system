import {
  UserRound,
  GraduationCap,
  Users,
  ShieldCheck,
  CalendarDays,
  Mail,
} from "lucide-react";

import ProfileImageUpload from "@/components/ProfileImageUpload";

type StudentProfileData = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  admissionNumber: string;
  rollNumber: string;
  departmentName: string;
  className: string;
  academicYear: string;
  guardianName: string;
  guardianPhone: string;
  admissionDate: string;
  isActive: boolean;
  profileImageUrl: string;
};

type Props = {
  student: StudentProfileData;
};

// FORMAT DATE

function formatDate(value: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

// REUSABLE INFORMATION FIELD

function InfoField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words font-medium text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  );
}

// STUDENT PROFILE

export default function StudentProfile({
  student,
}: Props) {
  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View your personal and academic information
          and manage your profile photo.
        </p>
      </div>

      {/* PROFILE HEADER */}

      <div className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="flex flex-col items-center gap-8 md:flex-row">

          {/* PROFILE IMAGE UPLOAD */}

          <div className="shrink-0">

            <ProfileImageUpload
              studentName={student.name}
              imageUrl={student.profileImageUrl}
            />

          </div>

          {/* STUDENT BASIC DETAILS */}

          <div className="min-w-0 flex-1 text-center md:text-left">

            <h2 className="break-words text-2xl font-bold text-slate-900">
              {student.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {student.departmentName}
            </p>

            <p className="mt-2 flex items-center justify-center gap-2 break-all text-sm text-slate-500 md:justify-start">
              <Mail size={16} />
              {student.email}
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                Student
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  student.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {student.isActive
                  ? "Active"
                  : "Inactive"}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* PERSONAL INFORMATION */}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">

          <UserRound
            size={22}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Personal Information
          </h2>

        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

          <InfoField
            label="Full Name"
            value={student.name}
          />

          <InfoField
            label="Email Address"
            value={student.email}
          />

          <InfoField
            label="Phone Number"
            value={student.phone}
          />

          <InfoField
            label="Gender"
            value={student.gender}
          />

          <InfoField
            label="Date of Birth"
            value={formatDate(student.dateOfBirth)}
          />

          <div className="md:col-span-2">

            <InfoField
              label="Address"
              value={student.address}
            />

          </div>

        </div>

      </section>

      {/* ACADEMIC INFORMATION */}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">

          <GraduationCap
            size={24}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Academic Information
          </h2>

        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

          <InfoField
            label="Admission Number"
            value={student.admissionNumber}
          />

          <InfoField
            label="Roll Number"
            value={student.rollNumber}
          />

          <InfoField
            label="Department"
            value={student.departmentName}
          />

          <InfoField
            label="Class"
            value={student.className}
          />

          <InfoField
            label="Academic Year"
            value={student.academicYear}
          />

        </div>

      </section>

      {/* GUARDIAN INFORMATION */}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">

          <Users
            size={22}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Guardian Information
          </h2>

        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

          <InfoField
            label="Guardian Name"
            value={student.guardianName}
          />

          <InfoField
            label="Guardian Phone Number"
            value={student.guardianPhone}
          />

        </div>

      </section>

      {/* ADMISSION INFORMATION */}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">

          <CalendarDays
            size={22}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Admission Information
          </h2>

        </div>

        <InfoField
          label="Admission Date"
          value={formatDate(student.admissionDate)}
        />

      </section>

      {/* ACCOUNT INFORMATION */}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">

          <ShieldCheck
            size={22}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Account Information
          </h2>

        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

          <InfoField
            label="Account Role"
            value="Student"
          />

          <InfoField
            label="Account Status"
            value={
              student.isActive ? "Active" : "Inactive"
            }
          />

        </div>

      </section>

      {/* INFORMATION NOTE */}

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">

        <p className="text-sm text-blue-700">
          You can upload, change or remove your profile
          photo. If any other information in your profile
          is incorrect, please contact your administrator
          to update it.
        </p>

      </div>

    </div>
  );
}