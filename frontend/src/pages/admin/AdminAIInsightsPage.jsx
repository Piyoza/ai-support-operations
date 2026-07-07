import { useEffect, useState } from 'react';
import { aiAPI } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { PriorityChart } from '../../components/charts/DashboardCharts';
import { Sparkles } from 'lucide-react';

export default function AdminAIInsightsPage() {
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    aiAPI.insights().then((res) => setInsights(res.data));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Sparkles className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold">AI Insights</h2>
          <p className="text-[var(--color-muted)]">Summaries, classification, and priority suggestions</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[var(--color-muted)]">Analyzed requests</p>
            <p className="text-2xl font-bold">{insights?.totalAnalyzed ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[var(--color-muted)]">Critical pending</p>
            <p className="text-2xl font-bold text-red-600">{insights?.criticalPending ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Classification distribution</CardTitle></CardHeader>
        <CardContent><PriorityChart data={insights?.byClassification} /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent AI summaries</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {insights?.recentSummaries?.map((r) => (
            <div key={r._id} className="rounded-lg border p-4">
              <p className="font-mono text-sm text-blue-600">{r.requestId}</p>
              <p className="font-medium">{r.title}</p>
              <p className="text-sm mt-2">{r.aiSummary}</p>
              <p className="text-xs text-[var(--color-muted)] mt-2">{r.aiClassification}</p>
            </div>
          ))}
          {!insights?.recentSummaries?.length && (
            <p className="text-[var(--color-muted)]">Submit requests to generate AI insights. Set OPENAI_API_KEY for full capabilities.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
