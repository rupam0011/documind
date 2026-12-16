"use client"
import { authClient } from '@/lib/auth-client';
import { useRouter } from 'next/navigation'
import { useState, type SubmitEvent } from 'react'

export default function Loginge() {

    const router = useRouter()

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("")

    async function handleLogin(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const { data, error } = await authClient.signIn.email({
                email: email.trim(),
                password,
            });

            if (error) {
                setError(error.message || "Failed to login to account");
                return;
            }

            if(data){
                router.push("/dashboard");
                router.refresh();
            }
        }catch(err){
            console.error("Login failed:", err);
            setError("Something went wrong. Please try again.");
        }finally{
            setLoading(false);
        }
    }

    return (
         <main className="flex min-h-screen items-center justify-center bg-gray-950 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-xl border border-gray-800 bg-gray-900 p-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Sign in to access your knowledge base.
          </p>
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
            autoComplete="current-password"
            className="w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-white outline-none"
            placeholder="Your password"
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
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}