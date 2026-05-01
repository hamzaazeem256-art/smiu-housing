"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSession, saveSession, SessionData, SessionUser } from "@/lib/auth";
import DashboardCard from "@/components/DashboardCard";

type Resident = { id: string; name: string; email: string; contact: string };
type Flat = { id: string; flat_number: string; type: string; user_id: string; name: string; contact: string };
type Bill = { id: string; user_id: string; name: string; amount: number; month: string; status: string };
type Service = { id: string; name: string; price: number };
type ServiceUsage = { id: string; resident_name: string; service_name: string; date: string; cost: number; status: string };
type LoginResponse = { token: string; user: SessionUser; message: string };
type BillDraft = { user_id: string; residentName: string; month: string; amount: number };

export default function AdminPage() {
  const router = useRouter();
  const [residents, setResidents] = useState<Resident[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [usage, setUsage] = useState<ServiceUsage[]>([]);
  const [error, setError] = useState("");
  const [authError, setAuthError] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [flatForm, setFlatForm] = useState({ flat_number: "", type: "1-room", user_id: "" });
  const [billForm, setBillForm] = useState({ user_id: "", month: "" });
  const [billDraft, setBillDraft] = useState<BillDraft | null>(null);
  const [billSaving, setBillSaving] = useState(false);
  const [billMessage, setBillMessage] = useState("");
  const [serviceForm, setServiceForm] = useState({ name: "", price: "" });
  const [usageForm, setUsageForm] = useState({ user_id: "", service_id: "", date: "", cost: "" });
  const [session, setSession] = useState<SessionData | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const token = session?.token ?? "";

  const loadData = useCallback(async (authToken: string) => {
    const [residentData, flatData, billData, serviceData, usageData] = await Promise.all([
      apiRequest<Resident[]>("/users/residents", "GET", undefined, authToken),
      apiRequest<Flat[]>("/flats", "GET", undefined, authToken),
      apiRequest<Bill[]>("/bills", "GET", undefined, authToken),
      apiRequest<Service[]>("/services", "GET", undefined, authToken),
      apiRequest<ServiceUsage[]>("/services/usage", "GET", undefined, authToken),
    ]);
    setResidents(residentData);
    setFlats(flatData);
    setBills(billData);
    setServices(serviceData);
    setUsage(usageData);
  }, []);

  const submitAdminLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const data = await apiRequest<LoginResponse>("/auth/login", "POST", {
        email: adminEmail,
        password: adminPassword,
      });
      if (data.user.role !== "admin") {
        setAuthError("Only admin account can login to this portal.");
        return;
      }
      saveSession({ token: data.token, user: data.user });
      setSession({ token: data.token, user: data.user });
      setAdminPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Admin login failed");
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    const storedSession = getSession();
    if (!storedSession) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthChecked(true);
      return;
    }
    if (storedSession.user.role !== "admin") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthChecked(true);
      router.push("/user");
      return;
    }
    setSession(storedSession);
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (!token) return;
    // Data is fetched asynchronously after auth token is ready.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData(token).catch((err) => setError(err.message));
  }, [token, loadData]);

  const paidCount = useMemo(() => bills.filter((bill) => bill.status === "paid").length, [bills]);

  if (!authChecked) {
    return (
      <section className="glass-panel p-6">
        <p className="text-slate-600">Loading dashboard...</p>
      </section>
    );
  }

  if (!session) {
    return (
      <section className="glass-panel mx-auto max-w-xl space-y-4 p-6 sm:p-7">
        <h1 className="bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
          Admin Portal
        </h1>
        <p className="text-sm text-slate-600">Login with authorized admin credentials to open dashboard.</p>
        <form onSubmit={submitAdminLogin} className="space-y-4">
          <input
            type="email"
            className="field"
            placeholder="Admin Email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="field"
            placeholder="Password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            required
          />
          {authError && <p className="text-sm text-red-600">{authError}</p>}
          <button type="submit" disabled={authLoading} className="btn-primary w-full sm:w-auto">
            {authLoading ? "Signing in..." : "Admin Login"}
          </button>
        </form>
      </section>
    );
  }

  const submitFlat = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest("/flats", "POST", { ...flatForm, user_id: flatForm.user_id }, token);
    setFlatForm({ flat_number: "", type: "1-room", user_id: "" });
    await loadData(token);
  };

  const submitBill = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBillMessage("");
    const normalizedMonth = billForm.month.trim();
    if (!normalizedMonth) {
      setError("Month is required.");
      return;
    }
    const selectedResident = residents.find((resident) => resident.id === billForm.user_id);
    const selectedFlat = flats.find((flat) => flat.user_id === billForm.user_id);
    if (!selectedResident || !selectedFlat) {
      setError("Selected resident does not have a flat assigned.");
      return;
    }
    const maintenanceMap: Record<string, number> = {
      "1-room": 2000,
      "2-rooms": 3000,
      "3-rooms": 4000,
      "4-rooms": 5000,
      "5-rooms": 6000,
    };
    const amount = maintenanceMap[selectedFlat.type] ?? 0;
    setBillDraft({
      user_id: billForm.user_id,
      residentName: selectedResident.name,
      month: normalizedMonth,
      amount,
    });
    setBillMessage("Bill generated. Click Save Bill to store it.");
  };

  const saveBill = async () => {
    if (!billDraft) return;
    setBillSaving(true);
    setError("");
    setBillMessage("");
    try {
      await apiRequest("/bills/generate", "POST", { user_id: billDraft.user_id, month: billDraft.month }, token);
      setBillMessage("Bill saved successfully.");
      setBillForm({ user_id: "", month: "" });
      setBillDraft(null);
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save bill.");
    } finally {
      setBillSaving(false);
    }
  };

  const submitService = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest("/services", "POST", { name: serviceForm.name, price: Number(serviceForm.price) }, token);
    setServiceForm({ name: "", price: "" });
    await loadData(token);
  };

  const submitUsage = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest(
      "/services/assign",
      "POST",
      {
        user_id: usageForm.user_id,
        service_id: usageForm.service_id,
        date: usageForm.date,
        cost: Number(usageForm.cost),
      },
      token
    );
    setUsageForm({ user_id: "", service_id: "", date: "", cost: "" });
    await loadData(token);
  };

  const handleUsageServiceChange = (serviceId: string) => {
    const selectedService = services.find((service) => service.id === serviceId);
    setUsageForm((prev) => ({
      ...prev,
      service_id: serviceId,
      cost: selectedService ? String(selectedService.price) : "",
    }));
  };

  const updateBillStatus = async (id: string, status: "paid" | "unpaid") => {
    await apiRequest(`/bills/${id}/status`, "PATCH", { status }, token);
    await loadData(token);
  };

  return (
    <section className="space-y-8">
      <h1 className="bg-gradient-to-r from-indigo-700 to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
        Admin Dashboard
      </h1>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="Total Residents" value={residents.length} />
        <DashboardCard label="Total Flats" value={flats.length} />
        <DashboardCard label="Generated Bills" value={bills.length} />
        <DashboardCard label="Paid Bills" value={paidCount} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submitFlat} className="glass-panel space-y-3 p-5">
          <h2 className="section-title">Add Flat</h2>
          <input
            className="field"
            placeholder="Flat Number"
            value={flatForm.flat_number}
            onChange={(e) => setFlatForm((prev) => ({ ...prev, flat_number: e.target.value }))}
            required
          />
          <select
            className="field"
            value={flatForm.type}
            onChange={(e) => setFlatForm((prev) => ({ ...prev, type: e.target.value }))}
          >
            <option value="1-room">1 Room</option>
            <option value="2-rooms">2 Rooms</option>
            <option value="3-rooms">3 Rooms</option>
            <option value="4-rooms">4 Rooms</option>
            <option value="5-rooms">5 Rooms</option>
          </select>
          <select
            className="field"
            value={flatForm.user_id}
            onChange={(e) => setFlatForm((prev) => ({ ...prev, user_id: e.target.value }))}
            required
          >
            <option value="">Select Resident</option>
            {residents.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.name}
              </option>
            ))}
          </select>
          <button className="btn-primary w-full sm:w-auto">Save Flat</button>
        </form>

        <form onSubmit={submitBill} className="glass-panel space-y-3 p-5">
          <h2 className="section-title">Generate Monthly Bill</h2>
          <select
            className="field"
            value={billForm.user_id}
            onChange={(e) => setBillForm((prev) => ({ ...prev, user_id: e.target.value }))}
            required
          >
            <option value="">Select Resident</option>
            {residents.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.name}
              </option>
            ))}
          </select>
          <input
            className="field"
            placeholder="Month (example: May-2026)"
            value={billForm.month}
            onChange={(e) => setBillForm((prev) => ({ ...prev, month: e.target.value }))}
            required
          />
          <button className="btn-primary w-full sm:w-auto">Generate Bill</button>
          {billMessage && <p className="text-sm text-emerald-700">{billMessage}</p>}
          {billDraft && (
            <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3">
              <p className="text-sm text-slate-700">
                Draft: {billDraft.residentName} - {billDraft.month} - Rs. {billDraft.amount}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={saveBill}
                  disabled={billSaving}
                  className="btn-primary w-full sm:w-auto"
                >
                  {billSaving ? "Saving..." : "Save Bill"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBillDraft(null);
                    setBillMessage("");
                  }}
                  className="rounded-xl bg-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submitService} className="glass-panel space-y-3 p-5">
          <h2 className="section-title">Add Service</h2>
          <input
            className="field"
            placeholder="Service Name"
            value={serviceForm.name}
            onChange={(e) => setServiceForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <input
            className="field"
            type="number"
            placeholder="Service Price"
            value={serviceForm.price}
            onChange={(e) => setServiceForm((prev) => ({ ...prev, price: e.target.value }))}
            required
          />
          <button className="btn-primary w-full sm:w-auto">Save Service</button>
        </form>

        <form onSubmit={submitUsage} className="glass-panel space-y-3 p-5">
          <h2 className="section-title">Assign Service to Resident</h2>
          <select
            className="field"
            value={usageForm.user_id}
            onChange={(e) => setUsageForm((prev) => ({ ...prev, user_id: e.target.value }))}
            required
          >
            <option value="">Select Resident</option>
            {residents.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.name}
              </option>
            ))}
          </select>
          <select
            className="field"
            value={usageForm.service_id}
            onChange={(e) => handleUsageServiceChange(e.target.value)}
            required
          >
            <option value="">Select Service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="field"
            value={usageForm.date}
            onChange={(e) => setUsageForm((prev) => ({ ...prev, date: e.target.value }))}
            required
          />
          <input
            type="number"
            className="field"
            placeholder="Service Cost"
            value={usageForm.cost}
            onChange={(e) => setUsageForm((prev) => ({ ...prev, cost: e.target.value }))}
            required
          />
          <button className="btn-primary w-full sm:w-auto">Assign Service</button>
        </form>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="table-shell">
          <h2 className="mb-3 section-title">Bills</h2>
          <table className="table-base">
            <thead>
              <tr className="table-head">
                <th className="py-2">Resident</th>
                <th className="py-2">Month</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.id} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-2">{bill.name}</td>
                  <td className="py-2">{bill.month}</td>
                  <td className="py-2">Rs. {bill.amount}</td>
                  <td className="py-2">
                    <button
                      onClick={() => updateBillStatus(bill.id, bill.status === "paid" ? "unpaid" : "paid")}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium text-white ${
                        bill.status === "paid" ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                    >
                      {bill.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-shell">
          <h2 className="mb-3 section-title">Service Usage</h2>
          <table className="table-base">
            <thead>
              <tr className="table-head">
                <th className="py-2">Resident</th>
                <th className="py-2">Service</th>
                <th className="py-2">Date</th>
                <th className="py-2">Cost</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {usage.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-2">{item.resident_name}</td>
                  <td className="py-2">{item.service_name}</td>
                  <td className="py-2">{item.date}</td>
                  <td className="py-2">Rs. {item.cost}</td>
                  <td className="py-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium text-white ${
                        item.status === "paid" ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
