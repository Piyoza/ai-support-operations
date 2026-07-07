import { useEffect, useState } from 'react';
import { evidenceAPI, requestAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/ui/Button';
import { Input, Label, Select, Textarea } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { formatDate } from '../../lib/utils';
import { TableSkeleton } from '../../components/ui/Skeleton';

export default function EvidencePage() {
  const [evidence, setEvidence] = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ requestId: '', description: '', file: null });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const load = () => {
    Promise.all([evidenceAPI.getAll(), requestAPI.getAll({ limit: 100 })])
      .then(([ev, req]) => {
        setEvidence(ev.data);
        setRequests(req.data.requests);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.file || !form.requestId) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', form.file);
    fd.append('requestId', form.requestId);
    fd.append('description', form.description);
    try {
      await evidenceAPI.upload(fd);
      toast({ title: 'Evidence uploaded', variant: 'success' });
      setForm({ requestId: '', description: '', file: null });
      load();
    } catch (err) {
      toast({ title: 'Upload failed', description: err.response?.data?.message, variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Upload Evidence</h2>
      <Card>
        <CardHeader><CardTitle>New upload</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4 max-w-lg">
            <div className="space-y-2">
              <Label>Linked request</Label>
              <Select value={form.requestId} onChange={(e) => setForm({ ...form, requestId: e.target.value })} required>
                <option value="">Select request</option>
                {requests.map((r) => (
                  <option key={r._id} value={r._id}>{r.requestId} — {r.title}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>File (screenshots, PDF, docs, video)</Label>
              <Input type="file" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,video/*" onChange={(e) => setForm({ ...form, file: e.target.files[0] })} required />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <Button type="submit" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Upload history</CardTitle></CardHeader>
        <CardContent>
          {loading ? <TableSkeleton rows={3} /> : (
            <div className="space-y-3">
              {evidence.map((ev) => (
                <div key={ev._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border p-4">
                  <div>
                    <p className="font-medium">{ev.filename}</p>
                    <p className="text-sm text-[var(--color-muted)]">
                      {ev.requestId?.requestId} · {formatDate(ev.createdAt)} · {ev.uploadedBy?.name}
                    </p>
                  </div>
                  <a href={ev.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline">View file</a>
                </div>
              ))}
              {!evidence.length && <p className="text-center text-[var(--color-muted)] py-8">No uploads yet</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
