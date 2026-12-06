import assert from "node:assert/strict";

import {
  calculateSubjectResult,
  calculateOverallResult,
} from "../lib/resultCalculation";

// TEST PASS

assert.equal(
  calculateSubjectResult({
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: 85,
    attendanceStatus: "PRESENT",
  }),
  "PASS"
);

// TEST FAIL

assert.equal(
  calculateSubjectResult({
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: 25,
    attendanceStatus: "PRESENT",
  }),
  "FAIL"
);

// TEST ABSENT

assert.equal(
  calculateSubjectResult({
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: null,
    attendanceStatus: "ABSENT",
  }),
  "ABSENT"
);

// TEST INVALID MARKS

assert.throws(() =>
  calculateSubjectResult({
    maxMarks: 50,
    passingMarks: 20,
    marksObtained: 75,
    attendanceStatus: "PRESENT",
  })
);

// TEST OVERALL RESULT

const result = calculateOverallResult([
  {
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: 85,
    attendanceStatus: "PRESENT",
  },
  {
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: 78,
    attendanceStatus: "PRESENT",
  },
  {
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: 65,
    attendanceStatus: "PRESENT",
  },
  {
    maxMarks: 100,
    passingMarks: 35,
    marksObtained: 90,
    attendanceStatus: "PRESENT",
  },
]);

assert.equal(result.totalMarks, 318);
assert.equal(result.totalMaxMarks, 400);
assert.equal(result.percentage, 79.5);
assert.equal(result.overallResult, "PASS");

console.log(result);

console.log("All result calculation tests passed.");