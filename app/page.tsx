import Link from "next/link";

export default function Home() {
  return (
    <section className="glass-panel space-y-6 p-6 sm:p-8">
      <h1 className="bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-3xl font-bold text-transparent sm:text-4xl">
        Society Management Portal
      </h1>
      <p className="max-w-3xl text-slate-600">
        Welcome to the SMIU Society Maintanance Management System. Residents can view maintenance bills, flat
        details and all available service charges from one portal.
      </p>
      <div className="grid gap-4 md:grid-cols-1">
        <div className="rounded-2xl border border-indigo-100 bg-white/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <h2 className="text-xl font-semibold text-slate-900">Resident Portal</h2>
          <p className="mt-2 text-sm text-slate-600">
            View your flat details, maintenance bills, and service usage records in one place.
          </p>
          <Link href="/login" className="btn-primary mt-4">
            Login as Resident
          </Link>
        </div>
      </div>
    </section>
  );
}
