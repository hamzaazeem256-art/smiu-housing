"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getSession, type SessionData } from "@/lib/auth";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);

  useEffect(() => {
    setSession(getSession());
  }, [pathname]);

  const logout = () => {
    clearSession();
    setSession(null);
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-20 w-full border-b border-indigo-100/80 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-base font-bold text-transparent sm:text-lg"
        >
          SMIU Society Management System
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-sm sm:gap-3">
          {!session ? (
            <>
              <Link
                href="/login"
                className={`rounded-xl px-3 py-1.5 transition ${
                  pathname === "/login"
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={`rounded-xl px-3 py-1.5 transition ${
                  pathname === "/register"
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                Register
              </Link>
            </>
          ) : (
            <>
              {session.user.role === "admin" && (
                <Link
                  href="/admin"
                  className={`rounded-xl px-3 py-1.5 transition ${
                    pathname === "/admin"
                      ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white"
                      : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  }`}
                >
                  Admin Portal
                </Link>
              )}
              <Link
                href="/user"
                className={`rounded-xl px-3 py-1.5 transition ${
                  pathname === "/user"
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                Resident Portal
              </Link>
              <span className="max-w-32 truncate text-slate-600 sm:max-w-none">{session.user.name}</span>
              <button
                onClick={logout}
                className="rounded-xl bg-red-500 px-3 py-1.5 text-white transition hover:bg-red-600"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
