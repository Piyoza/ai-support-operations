import { useEffect, useState } from 'react';
import { requestAPI } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { DepartmentChart, PriorityChart, MonthlyChart, SourceChart, OpenClosedChart } from '../../components/charts/DashboardCharts';
import { FileText, Clock, CheckCircle, TrendingUp, Sparkles } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    requestAPI.getStats().then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
      </div>
    );
  }

  const cards = [
    { label: 'Total Requests', value: stats?.total, icon: FileText },
    { label: 'Open Tickets', value: stats?.openClosed?.find((item) => item.name === 'Open')?.value || 0, icon: TrendingUp },
    { label: 'Closed Tickets', value: stats?.openClosed?.find((item) => item.name === 'Closed')?.value || 0, icon: CheckCircle },
    { label: 'Chatbot Tickets', value: stats?.chatbotCount, icon: Sparkles },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <p className="text-[var(--color-muted)]">Operational overview · Avg resolution: {stats?.avgResolutionDays} days</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-4 p-6">
              <Icon className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-[var(--color-muted)]">{label}</p>
                <p className="text-2xl font-bold">{value ?? 0}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>By Department</CardTitle></CardHeader>
          <CardContent><DepartmentChart data={stats?.byDepartment} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>By Priority</CardTitle></CardHeader>
          <CardContent><PriorityChart data={stats?.byPriority} /></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Tickets by Channel</CardTitle></CardHeader>
          <CardContent><SourceChart data={stats?.bySource} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Open vs Closed</CardTitle></CardHeader>
          <CardContent><OpenClosedChart data={stats?.openClosed} /></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Monthly Activity</CardTitle></CardHeader>
        <CardContent><MonthlyChart data={stats?.monthly} /></CardContent>
      </Card>
    </div>
  );
}
