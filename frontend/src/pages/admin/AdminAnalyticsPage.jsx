import { useEffect, useState } from 'react';
import { requestAPI } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { DepartmentChart, PriorityChart, MonthlyChart } from '../../components/charts/DashboardCharts';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    requestAPI.getStats().then((res) => setStats(res.data));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Analytics</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Resolution metrics</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-600">{stats?.avgResolutionDays ?? '—'} days</p>
            <p className="text-sm text-[var(--color-muted)]">Average time to resolve</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Request volume</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.total ?? 0}</p>
            <p className="text-sm text-[var(--color-muted)]">Total requests in system</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Department distribution</CardTitle></CardHeader>
        <CardContent><DepartmentChart data={stats?.byDepartment} /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Priority breakdown</CardTitle></CardHeader>
        <CardContent><PriorityChart data={stats?.byPriority} /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Monthly activity trend</CardTitle></CardHeader>
        <CardContent><MonthlyChart data={stats?.monthly} /></CardContent>
      </Card>
    </div>
  );
}
