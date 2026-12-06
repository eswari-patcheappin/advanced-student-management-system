import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { connectDB } from "@/lib/mongodb";
import { requireStudent } from "@/lib/studentAuthorization";
import cloudinary from "@/lib/cloudinary";

import Student from "@/models/Student";
import User from "@/models/User";
import Department from "@/models/Department";
import Class from "@/models/Class";

import StudentProfile from "@/components/StudentProfile";

// GENERATE AUTHENTICATED PROFILE IMAGE URL

function getProfileImageUrl(
  publicId: string,
  studentId: string
): string {
  if (!publicId) return "";

  // VERIFY IMAGE BELONGS TO THE STUDENT

  const allowedPrefix =
    `edumanage/student-profiles/${studentId}/`;

  if (!publicId.startsWith(allowedPrefix)) {
    return "";
  }

  try {
    return cloudinary.utils.private_download_url(
      publicId,
      "webp",
      {
        resource_type: "image",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
        attachment: false,
      }
    );
  } catch {
    console.error("Unable to generate profile image URL.");
    return "";
  }
}

// STUDENT PROFILE CONTENT

async function ProfileContent() {
  await connection();

  // VERIFY STUDENT AUTHORIZATION

  const { student } = await requireStudent();

  // CONNECT DATABASE

  await connectDB();

  // FETCH LOGGED-IN STUDENT DETAILS

  const profile = await Student.findById(student._id)
    .populate({
      path: "user",
      model: User,
      select: "name email role isActive",
    })
    .populate({
      path: "department",
      model: Department,
      select: "name",
    })
    .populate({
      path: "class",
      model: Class,
      select: "name year section academicYear",
    })
    .lean();

  // CHECK PROFILE EXISTS

  if (!profile || !profile.user) {
    notFound();
  }

  // GENERATE PROFILE IMAGE URL

  const profileImageUrl = getProfileImageUrl(
    profile.profileImage ?? "",
    student._id.toString()
  );

  // CONVERT DATABASE DATA INTO PLAIN OBJECT

  const formattedStudent = {
    name: profile.user.name ?? "",

    email: profile.user.email ?? "",

    phone: profile.phone ?? "",

    gender: profile.gender
      ? profile.gender.charAt(0).toUpperCase() +
        profile.gender.slice(1).toLowerCase()
      : "",

    dateOfBirth: profile.dateOfBirth
      ? new Date(profile.dateOfBirth).toISOString()
      : "",

    address: profile.address ?? "",

    admissionNumber: profile.admissionNumber ?? "",

    rollNumber: profile.rollNumber ?? "",

    departmentName:
      profile.department?.name ?? "Not assigned",

    className:
      profile.class?.name ?? "Not assigned",

    academicYear:
      profile.class?.academicYear ?? "",

    guardianName: profile.guardianName ?? "",

    guardianPhone: profile.guardianPhone ?? "",

    admissionDate: profile.admissionDate
      ? new Date(profile.admissionDate).toISOString()
      : "",

    isActive: profile.user.isActive === true,

    profileImageUrl: profileImageUrl,
  };

  // RENDER STUDENT PROFILE COMPONENT

  return (
    <StudentProfile student={formattedStudent} />
  );
}

// STUDENT PROFILE PAGE

export default function StudentProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">

          <p className="text-sm text-slate-500">
            Loading your profile...
          </p>

        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}