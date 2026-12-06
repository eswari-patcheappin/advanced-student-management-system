import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function testBrevo() {
  try {
    const { sendEmail } = await import("../lib/brevo");

    const recipientEmail = process.env.BREVO_TEST_EMAIL;

    if (!recipientEmail) {
      throw new Error("BREVO_TEST_EMAIL is missing.");
    }

    console.log("Testing Brevo email integration...");

    const result = await sendEmail({
      to: [
        {
          email: recipientEmail,
          name: "Test User",
        },
      ],

      subject: "EduManage - Brevo Integration Test",

      htmlContent: `
        <div style="font-family: Arial; padding: 24px;">
          <h1 style="color: #2563eb;">
            Welcome to EduManage
          </h1>

          <h2>Email Integration Test</h2>

          <p>Hello,</p>

          <p>
            Our Student Management System has
            successfully connected with Brevo.
          </p>

          <p>
            This email was sent using the Brevo REST API
            from our Next.js application.
          </p>

          <hr />

          <p>Thank you,</p>
          <p><strong>EduManage Team</strong></p>
        </div>
      `,

      textContent:
        "EduManage Brevo email integration test.",
    });

    console.log("Email response:", result);

    if (!result.success) {
      process.exitCode = 1;
      return;
    }

    console.log("Brevo accepted the email successfully.");
    console.log("Check your email inbox.");

  } catch (error) {
    console.error("Brevo test failed:", error);
    process.exitCode = 1;
  }
}

testBrevo();