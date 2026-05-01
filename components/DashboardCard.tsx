type DashboardCardProps = {
  label: string;
  value: string | number;
};

export default function DashboardCard({ label, value }: DashboardCardProps) {
  return (
    <div className="glass-panel p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
