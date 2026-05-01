"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { saveSession, SessionUser } from "@/lib/auth";

type LoginResponse = {
  token: string;
  user: SessionUser;
  message: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest<LoginResponse>("/auth/login", "POST", { email, password });
      saveSession({ token: data.token, user: data.user });
      router.push(data.user.role === "admin" ? "/admin" : "/user");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass-panel mx-auto max-w-md p-6 sm:p-7">
      <h1 className="bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
        Login
      </h1>
      <p className="mt-1 text-sm text-slate-600">Use your admin or resident account credentials.</p>
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <input
          type="email"
          placeholder="Email"
          className="field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </section>
  );
}
