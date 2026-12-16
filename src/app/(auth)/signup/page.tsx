"use client"

import { useState, type SubmitEvent } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

export default function SignupPage() {
    const router = useRouter()


    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSignup(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setError("");


        try {
            const { data, error } = await authClient.signUp.email({
                name: name.trim(),
                email: email.trim(),
                password,
            });

            if (error) {
                setError(error.message || "Failed to create account");
                return;
            }

            if (data) {
                router.push("/");
                router.refresh();
            }
        } catch (err) {
            console.error("Signup failed:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-950 px-4">
            <form
                onSubmit={handleSignup}
                className="w-full max-w-md space-y-5 rounded-xl border border-gray-800 bg-gray-900 p-8"
            >
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Create an account
                    </h1>
                    <p className="mt-2 text-sm text-gray-400">
                        Sign up to start building your knowledge base.
                    </p>
                </div>

                <div>
                    <label htmlFor="name" className="mb-2 block text-sm text-white">
                        Name
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                        autoComplete="name"
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-white outline-none"
                        placeholder="Your name"
                    />
                </div>

                <div>
                    <label htmlFor="email" className="mb-2 block text-sm text-white">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        autoComplete="email"
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-white outline-none"
                        placeholder="you@example.com"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="mb-2 block text-sm text-white">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        className="w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-white outline-none"
                        placeholder="Minimum 8 characters"
                    />
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-400">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 p-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Creating account..." : "Create account"}
                </button>
            </form>
        </main>
    );
}
