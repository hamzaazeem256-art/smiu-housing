"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState<"resident" | "admin">("resident");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await apiRequest("/auth/register", "POST", { name, email, password, role, contact });
      setMessage("Registration successful. Please login.");
      setTimeout(() => router.push("/login"), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  };

  return (
    <section className="glass-panel mx-auto max-w-lg p-6 sm:p-7">
      <h1 className="bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
        Create Account
      </h1>
      <p className="mt-1 text-sm text-slate-600">Register as admin or resident.</p>
      <form onSubmit={onSubmit} className="mt-5 grid gap-4">
        <input
          type="text"
          placeholder="Full Name"
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Contact Number"
          className="field"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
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
        <select
          className="field"
          value={role}
          onChange={(e) => setRole(e.target.value as "resident" | "admin")}
        >
          <option value="resident">Resident</option>
          <option value="admin">Admin</option>
        </select>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-600">{message}</p>}
        <button className="btn-primary w-full">Register</button>
      </form>
    </section>
  );
}
