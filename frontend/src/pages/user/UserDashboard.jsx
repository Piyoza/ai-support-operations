import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { requestAPI } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { DepartmentChart } from '../../components/charts/DashboardCharts';

const statConfig = [
  { key: 'total', label: 'Total Requests', icon: FileText, color: 'text-blue-600' },
  { key: 'open', label: 'Open Requests', icon: AlertCircle, color: 'text-amber-600' },
  { key: 'inProgress', label: 'In Progress', icon: Clock, color: 'text-purple-600' },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle, color: 'text-emerald-600' },
];

export default function UserDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    requestAPI.getStats().then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-[var(--color-muted)]">Track your support and project requests</p>
        </div>
        <Link to="/submit"><Button>Submit Request</Button></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statConfig.map(({ key, label, icon: Icon, color }) => (
          <Card key={key}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`rounded-lg bg-slate-100 dark:bg-slate-800 p-3 ${color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-[var(--color-muted)]">{label}</p>
                <p className="text-2xl font-bold">{stats?.[key] ?? 0}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Requests by Department</CardTitle></CardHeader>
        <CardContent><DepartmentChart data={stats?.byDepartment} /></CardContent>
      </Card>
    </div>
  );
}
