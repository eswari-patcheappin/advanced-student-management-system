import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";

export default function Unauthorized() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">

            <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full text-gray-900">

                <h1 className="text-6xl font-bold text-red-600">
                    403
                </h1>

                <h2 className="text-2xl font-bold mt-4">
                    Access Denied
                </h2>

                <p className="text-gray-500 mt-3">
                    You do not have permission to access this page.
                </p>

                <div className="flex justify-center items-center gap-4 mt-6">

                    <Link
                        href="/dashboard"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                        Dashboard
                    </Link>

                    <LogoutButton />

                </div>
            </div>
        </div>
    );
}