import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { requestAPI, aiAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/ui/Button';
import { Input, Label, Select, Textarea } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { formatDate, statusColors } from '../../lib/utils';
import { userAPI } from '../../services/api';

export default function RequestDetailPage({ admin = false }) {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [request, setRequest] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [comment, setComment] = useState('');
  const [edit, setEdit] = useState({});
  const { toast } = useToast();

  const load = () => requestAPI.getById(id).then((res) => {
    setRequest(res.data);
    setEdit({ status: res.data.status, assignedTo: res.data.assignedTo?._id || '', priority: res.data.priority });
  });

  useEffect(() => {
    load();
    if (admin || isAdmin) userAPI.getAssignees().then((res) => setAssignees(res.data));
  }, [id]);

  const saveAdmin = async () => {
    try {
      await requestAPI.update(id, edit);
      toast({ title: 'Request updated', variant: 'success' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message, variant: 'error' });
    }
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    await requestAPI.addComment(id, comment);
    setComment('');
    load();
  };

  const runAI = async () => {
    await aiAPI.analyze(id);
    toast({ title: 'AI analysis complete', variant: 'success' });
    load();
  };

  if (!request) return <p>Loading...</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-blue-600">{request.requestId}</p>
          <h2 className="text-2xl font-bold">{request.title}</h2>
          <Badge className={statusColors[request.status]}>{request.status}</Badge>
        </div>
        {(admin || isAdmin) && <Button variant="outline" onClick={runAI}>Re-analyze with AI</Button>}
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <p>{request.description}</p>
          <div className="grid gap-2 sm:grid-cols-2 text-sm">
            <p><span className="text-[var(--color-muted)]">Type:</span> {request.type}</p>
            <p><span className="text-[var(--color-muted)]">Priority:</span> {request.priority}</p>
            <p><span className="text-[var(--color-muted)]">Department:</span> {request.department}</p>
            <p><span className="text-[var(--color-muted)]">Source:</span> {request.source || 'portal'}</p>
            <p><span className="text-[var(--color-muted)]">Due:</span> {formatDate(request.dueDate)}</p>
            <p><span className="text-[var(--color-muted)]">Created:</span> {formatDate(request.createdAt)}</p>
            <p><span className="text-[var(--color-muted)]">Assigned:</span> {request.assignedTo?.name || '—'}</p>
            {request.sourceReference && (
              <p><span className="text-[var(--color-muted)]">Reference:</span> {request.sourceReference}</p>
            )}
          </div>
          <div>
            <p className="text-sm mb-2">Progress</p>
            <Progress value={request.progress} />
          </div>
          {request.aiSummary && (
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-4 text-sm">
              <p className="font-medium text-blue-800 dark:text-blue-200">AI Summary</p>
              <p className="mt-1">{request.aiSummary}</p>
              {request.aiClassification && <p className="mt-2 text-[var(--color-muted)]">Classification: {request.aiClassification}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {(admin || isAdmin) && (
        <Card>
          <CardHeader><CardTitle>Manage request</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                {['Pending', 'In Progress', 'Waiting Review', 'Resolved', 'Closed'].map((s) => <option key={s}>{s}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assign to</Label>
              <Select value={edit.assignedTo} onChange={(e) => setEdit({ ...edit, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {assignees.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={edit.priority} onChange={(e) => setEdit({ ...edit, priority: e.target.value })}>
                {['Low', 'Medium', 'High', 'Critical'].map((p) => <option key={p}>{p}</option>)}
              </Select>
            </div>
            <Button onClick={saveAdmin} className="sm:col-span-3 w-fit">Save changes</Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Comments</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {request.comments?.map((c) => (
            <div key={c._id} className="rounded-lg border p-3">
              <p className="text-sm font-medium">{c.user?.name}</p>
              <p className="text-sm mt-1">{c.text}</p>
              <p className="text-xs text-[var(--color-muted)] mt-2">{formatDate(c.createdAt)}</p>
            </div>
          ))}
          <div className="flex gap-2">
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment..." className="flex-1" />
            <Button onClick={addComment}>Post</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-3 border-l-2 border-blue-200 pl-4 ml-2">
            {request.timeline?.map((t, i) => (
              <li key={i} className="text-sm">
                <p className="font-medium">{t.action}</p>
                <p className="text-[var(--color-muted)]">{t.details} · {formatDate(t.createdAt)}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {request.conversationHistory?.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Chatbot transcript</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {request.conversationHistory.map((entry, index) => (
              <div key={index} className="rounded-lg border p-4 bg-slate-50 dark:bg-slate-900">
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">{entry.speaker}</p>
                <p className="mt-2">{entry.message}</p>
                <p className="mt-2 text-xs text-[var(--color-muted)]">{formatDate(entry.timestamp)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
