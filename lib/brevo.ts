import "server-only";

// EMAIL RECIPIENT

type EmailRecipient = {
  email: string;
  name?: string;
};

// EMAIL INPUT

type SendEmailInput = {
  to: EmailRecipient[];
  subject: string;
  htmlContent: string;
  textContent?: string;
};

// EMAIL RESPONSE

type SendEmailResult = {
  success: boolean;
  message: string;
  messageId?: string;
};

// BREVO API ENDPOINT

const BREVO_API_URL =
  "https://api.brevo.com/v3/smtp/email";

// REUSABLE EMAIL FUNCTION

export async function sendEmail({
  to,
  subject,
  htmlContent,
  textContent,
}: SendEmailInput): Promise<SendEmailResult> {
  try {
    // GET ENVIRONMENT VARIABLES

    const apiKey = process.env.BREVO_API_KEY;

    const senderEmail =
      process.env.BREVO_SENDER_EMAIL;

    const senderName =
      process.env.BREVO_SENDER_NAME || "EduManage";

    // VALIDATE CONFIGURATION

    if (!apiKey || !senderEmail) {
      console.error("Brevo configuration is missing.");

      return {
        success: false,
        message: "Email service is not configured.",
      };
    }

    // VALIDATE RECIPIENTS

    if (to.length === 0) {
      return {
        success: false,
        message: "At least one recipient is required.",
      };
    }

    if (
      to.some(
        (recipient) => !recipient.email?.trim(),
      )
    ) {
      return {
        success: false,
        message: "Recipient email is required.",
      };
    }

    // VALIDATE EMAIL CONTENT

    if (!subject.trim() || !htmlContent.trim()) {
      return {
        success: false,
        message: "Email subject and content are required.",
      };
    }

    // SEND REQUEST TO BREVO

    const response = await fetch(BREVO_API_URL, {
      method: "POST",

      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },

      body: JSON.stringify({
        sender: {
          name: senderName,
          email: senderEmail,
        },

        to,

        subject,

        htmlContent,

        ...(textContent ? { textContent } : {}),
      }),

      cache: "no-store",

      signal: AbortSignal.timeout(15000),
    });

    // READ BREVO RESPONSE

    const data = await response.json().catch(
      () => null,
    );

    // HANDLE API ERROR

    if (!response.ok) {
      console.error("Brevo email request failed:", {
        status: response.status,
        code: data?.code,
      });

      return {
        success: false,
        message: `Email request failed (${response.status}).`,
      };
    }

    // SUCCESS RESPONSE

    console.log("Email accepted by Brevo.");

    return {
      success: true,
      message: "Email accepted successfully.",
      messageId: data?.messageId,
    };
  } catch (error) {
    // HANDLE NETWORK OR TIMEOUT ERRORS

    console.error(
      "Brevo email service error:",
      error instanceof Error
        ? error.name
        : "Unknown error",
    );

    return {
      success: false,
      message: "Unable to send email. Please try again.",
    };
  }
}