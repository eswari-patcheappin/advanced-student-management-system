import "server-only";

type WelcomeEmailInput = {
  name: string;
  email: string;
  role: "STUDENT" | "TEACHER";
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function welcomeEmailTemplate({
  name,
  email,
  role,
}: WelcomeEmailInput) {
  const roleName =
    role === "STUDENT" ? "Student" : "Teacher";

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);

  return {
    subject: `Welcome to EduManage - ${roleName} Account`,

    htmlContent: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        overflow: hidden;
      ">

        <div style="
          background-color: #2563eb;
          color: white;
          padding: 24px;
          text-align: center;
        ">
          <h1>EduManage</h1>
          <p>Student Management System</p>
        </div>

        <div style="padding: 24px; color: #334155;">

          <h2>Welcome, ${safeName}!</h2>

          <p>
            Your ${roleName.toLowerCase()} account
            has been created successfully.
          </p>

          <div style="
            background-color: #f1f5f9;
            padding: 16px;
            border-radius: 8px;
          ">
            <p><strong>Name:</strong> ${safeName}</p>

            <p><strong>Email:</strong> ${safeEmail}</p>

            <p><strong>Role:</strong> ${roleName}</p>

            <p><strong>Status:</strong> Active</p>
          </div>

          <p>
            You can now access your EduManage portal
            using the login credentials provided by
            your administrator.
          </p>

          <p>
            If you need assistance, please contact
            your school administrator.
          </p>

          <p>Thank you,</p>

          <p><strong>EduManage Team</strong></p>

        </div>

        <div style="
          background-color: #f1f5f9;
          padding: 16px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        ">
          This is an automated email from EduManage.
          Please do not reply.
        </div>

      </div>
    `,

    textContent: `
Welcome, ${name}!

Your ${roleName} account has been created successfully.

Name: ${name}
Email: ${email}
Role: ${roleName}
Status: Active

Please use the login credentials provided by
your administrator.

Thank you,
EduManage Team
    `.trim(),
  };
}