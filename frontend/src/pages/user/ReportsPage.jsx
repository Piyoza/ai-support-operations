import { useEffect, useState } from 'react';
import { reportAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/ui/Button';
import { Select, Label } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { formatDate } from '../../lib/utils';

const REPORT_TYPES = [
  { value: 'activity_summary', label: 'Activity Summary' },
  { value: 'completed_work', label: 'Completed Work Report' },
  { value: 'handover', label: 'Handover Document' },
];

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [reportType, setReportType] = useState('activity_summary');
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  const load = () => reportAPI.getAll().then((res) => setReports(res.data));
  useEffect(() => { load(); }, []);

  const generate = async () => {
    setGenerating(true);
    try {
      await reportAPI.generate({ reportType });
      toast({ title: 'Report generated', variant: 'success' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message, variant: 'error' });
    } finally {
      setGenerating(false);
    }
  };

  const exportReport = async (id, format) => {
    const { data } = await reportAPI.export(id, format);
    const url = window.URL.createObjectURL(new Blob([data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `report.${format}`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Reports</h2>
      <Card>
        <CardHeader><CardTitle>Generate report</CardTitle></CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="space-y-2 flex-1">
            <Label>Report type</Label>
            <Select value={reportType} onChange={(e) => setReportType(e.target.value)}>
              {REPORT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </div>
          <Button onClick={generate} disabled={generating}>{generating ? 'Generating...' : 'Generate'}</Button>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {reports.map((r) => (
          <Card key={r._id}>
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6">
              <div>
                <p className="font-medium">{r.title}</p>
                <p className="text-sm text-[var(--color-muted)]">{r.reportType} · {formatDate(r.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => exportReport(r._id, 'csv')}>CSV</Button>
                <Button variant="outline" size="sm" onClick={() => exportReport(r._id, 'pdf')}>PDF</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
