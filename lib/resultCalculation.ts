export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT";

export type SubjectResultStatus =
  | "PASS"
  | "FAIL"
  | "ABSENT";

export type SubjectMarks = {
  maxMarks: number;
  passingMarks: number;
  marksObtained: number | null;
  attendanceStatus: AttendanceStatus;
};

// CALCULATE INDIVIDUAL SUBJECT RESULT

export function calculateSubjectResult(
  marks: SubjectMarks
): SubjectResultStatus {
  const {
    maxMarks,
    passingMarks,
    marksObtained,
    attendanceStatus,
  } = marks;

  if (
    !Number.isInteger(maxMarks) ||
    maxMarks < 1 ||
    maxMarks > 100
  ) {
    throw new Error("Invalid maximum marks.");
  }

  if (
    !Number.isInteger(passingMarks) ||
    passingMarks < 1 ||
    passingMarks > maxMarks
  ) {
    throw new Error("Invalid passing marks.");
  }

  if (attendanceStatus === "ABSENT") {
    if (marksObtained !== null) {
      throw new Error(
        "Absent students cannot have marks."
      );
    }

    return "ABSENT";
  }

  if (attendanceStatus !== "PRESENT") {
    throw new Error("Invalid attendance status.");
  }

  if (marksObtained === null) {
    throw new Error(
      "Marks are required for present students."
    );
  }

  if (
    !Number.isInteger(marksObtained) ||
    marksObtained < 0 ||
    marksObtained > maxMarks
  ) {
    throw new Error(
      `Marks must be between 0 and ${maxMarks}.`
    );
  }

  return marksObtained >= passingMarks
    ? "PASS"
    : "FAIL";
}

// CALCULATE OVERALL STUDENT RESULT

export function calculateOverallResult(
  subjects: SubjectMarks[]
) {
  if (subjects.length === 0) {
    throw new Error(
      "At least one subject is required."
    );
  }

  let totalMarks = 0;
  let totalMaxMarks = 0;

  let passedSubjects = 0;
  let failedSubjects = 0;
  let absentSubjects = 0;

  for (const subject of subjects) {
    const resultStatus =
      calculateSubjectResult(subject);

    totalMaxMarks += subject.maxMarks;

    totalMarks += subject.marksObtained ?? 0;

    if (resultStatus === "PASS") {
      passedSubjects++;
    } else if (resultStatus === "FAIL") {
      failedSubjects++;
    } else {
      absentSubjects++;
    }
  }

  const percentage = Number(
    ((totalMarks / totalMaxMarks) * 100).toFixed(2)
  );

  const overallResult: "PASS" | "FAIL" =
    failedSubjects === 0 &&
    absentSubjects === 0
      ? "PASS"
      : "FAIL";

  return {
    totalSubjects: subjects.length,
    totalMarks,
    totalMaxMarks,
    percentage,
    passedSubjects,
    failedSubjects,
    absentSubjects,
    overallResult,
  };
}