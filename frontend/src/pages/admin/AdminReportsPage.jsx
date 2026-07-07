import ReportsPage from '../user/ReportsPage';

// Admin uses same reports with broader data scope (backend filters by role)
export default function AdminReportsPage() {
  return (
    <div className="space-y-4">
      <p className="text-[var(--color-muted)]">Operational, productivity, and handover reports · Export PDF or CSV</p>
      <ReportsPage />
    </div>
  );
}
