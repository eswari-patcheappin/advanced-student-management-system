import "server-only";

import {
  studyMaterialFileSchema,
} from "@/validations/studyMaterial";

export async function validateFileContent(
  file: File
): Promise<{
  success: boolean;
  message: string;
}> {
  const result =
    studyMaterialFileSchema.safeParse(file);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const buffer = Buffer.from(
    await file.slice(0, 16).arrayBuffer()
  );

  let isValid = false;

  switch (file.type) {
    case "application/pdf":
      isValid =
        buffer.subarray(0, 5).toString() === "%PDF-";
      break;

    case "image/jpeg":
      isValid =
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;
      break;

    case "image/png":
      isValid = buffer.subarray(0, 8).equals(
        Buffer.from([
          0x89,
          0x50,
          0x4e,
          0x47,
          0x0d,
          0x0a,
          0x1a,
          0x0a,
        ])
      );
      break;

    case "image/webp":
      isValid =
        buffer.subarray(0, 4).toString() === "RIFF" &&
        buffer.subarray(8, 12).toString() === "WEBP";
      break;

    default:
      isValid = false;
  }

  if (!isValid) {
    return {
      success: false,
      message:
        "File content does not match the selected file type.",
    };
  }

  return {
    success: true,
    message: "File validation successful.",
  };
}