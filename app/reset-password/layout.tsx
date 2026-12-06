import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
    title: "Reset Password | EduManage",
    description: "Reset your EduManage account password.",
    referrer: "no-referrer",
    robots: {
        index: false,
        follow: false
    }
};

export default function ResetPasswordLayout({
    children
}: {
    children: ReactNode;
}) {
    return <>{children}</>;
}