"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSession, SessionData } from "@/lib/auth";
import DashboardCard from "@/components/DashboardCard";

type Bill = { id: string; amount: number; month: string; status: "paid" | "unpaid" };
type ServiceUsage = { id: string; service_name: string; date: string; cost: number; status: "paid" | "unpaid" };
type Service = { id: string; name: string; price: number };
type Flat = { id: string; flat_number: string; type: string; user_id: string };

export default function UserPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const token = session?.token ?? "";
  const userId = session?.user.id ?? null;
  const [bills, setBills] = useState<Bill[]>([]);
  const [usage, setUsage] = useState<ServiceUsage[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [flat, setFlat] = useState<Flat | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedSession = getSession();
    if (!storedSession || (storedSession.user.role !== "resident" && storedSession.user.role !== "admin")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthChecked(true);
      router.push("/login");
      return;
    }
    setSession(storedSession);
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (!token || !userId) return;

    Promise.all([
      apiRequest<Bill[]>("/bills/my", "GET", undefined, token),
      apiRequest<ServiceUsage[]>("/services/my-usage", "GET", undefined, token),
      apiRequest<Flat[]>("/flats", "GET", undefined, token),
      apiRequest<Service[]>("/services", "GET", undefined, token),
    ])
      .then(([billData, usageData, flats, servicesData]) => {
        setBills(billData);
        setUsage(usageData);
        setFlat(flats.find((item) => item.user_id === userId) || null);
        setServices(servicesData);
      })
      .catch((err) => setError(err.message));
  }, [token, userId]);

  const payMyBill = async (billId: string) => {
    if (!token) return;
    await apiRequest(`/bills/${billId}/pay`, "PATCH", {}, token);
    const updatedBills = await apiRequest<Bill[]>("/bills/my", "GET", undefined, token);
    setBills(updatedBills);
  };

  const payMyServiceCharge = async (usageId: string) => {
    if (!token) return;
    await apiRequest(`/services/usage/${usageId}/status`, "PATCH", { status: "paid" }, token);
    const updatedUsage = await apiRequest<ServiceUsage[]>("/services/my-usage", "GET", undefined, token);
    setUsage(updatedUsage);
  };

  const unpaidAmount = bills.filter((bill) => bill.status === "unpaid").reduce((sum, bill) => sum + bill.amount, 0);

  if (!authChecked) {
    return (
      <section className="glass-panel p-6">
        <p className="text-slate-600">Loading dashboard...</p>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <h1 className="bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
        Resident Dashboard
      </h1>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardCard label="Total Bills" value={bills.length} />
        <DashboardCard label="Unpaid Amount" value={`Rs. ${unpaidAmount}`} />
        <DashboardCard label="Service Requests" value={usage.length} />
      </div>

      <div className="glass-panel p-5">
        <h2 className="section-title">My Flat Details</h2>
        {flat ? (
          <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
            <p className="rounded-lg bg-indigo-50 px-3 py-2">Flat Number: {flat.flat_number}</p>
            <p className="rounded-lg bg-indigo-50 px-3 py-2">Flat Type: {flat.type}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-600">No flat assigned yet.</p>
        )}
      </div>

      <div className="table-shell">
        <h2 className="mb-3 section-title">My Bills</h2>
        <table className="table-base">
          <thead>
            <tr className="table-head">
              <th className="py-2">Month</th>
              <th className="py-2">Amount</th>
              <th className="py-2">Status</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id} className="border-b border-slate-100 last:border-b-0">
                <td className="py-2">{bill.month}</td>
                <td className="py-2">Rs. {bill.amount}</td>
                <td className="py-2">{bill.status}</td>
                <td className="py-2">
                  {bill.status === "paid" ? (
                    <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white">Paid</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => payMyBill(bill.id)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                    >
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-shell">
        <h2 className="mb-3 section-title">Available Service Charges</h2>
        <table className="table-base">
          <thead>
            <tr className="table-head">
              <th className="py-2">Service</th>
              <th className="py-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id} className="border-b border-slate-100 last:border-b-0">
                <td className="py-2">{service.name}</td>
                <td className="py-2">Rs. {service.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-shell">
        <h2 className="mb-3 section-title">My Service Usage</h2>
        <table className="table-base">
          <thead>
            <tr className="table-head">
              <th className="py-2">Service</th>
              <th className="py-2">Date</th>
              <th className="py-2">Cost</th>
              <th className="py-2">Status</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {usage.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 last:border-b-0">
                <td className="py-2">{item.service_name}</td>
                <td className="py-2">{item.date}</td>
                <td className="py-2">Rs. {item.cost}</td>
                <td className="py-2">{item.status}</td>
                <td className="py-2">
                  {item.status === "paid" ? (
                    <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white">Paid</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => payMyServiceCharge(item.id)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                    >
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
