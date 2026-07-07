import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Archive, BriefcaseBusiness, CheckCircle2, Clock3, FileText, ImageIcon, Save, Send, Sparkles, Upload, UserRound, Users } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Textarea } from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { aiAPI, notificationAPI, reportAPI, requestAPI } from '../services/api';

const priorityClassMap = {
  Critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  High: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  Low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
};

const statusClassMap = {
  Pending: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  'In Progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  'Waiting Review': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  Resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  Closed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const sameDay = (value) => {
  if (!value) return false;
  const date = new Date(value);
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

export default function HandoverPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const autoSaveTimer = useRef(null);

  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notes, setNotes] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [checklist, setChecklist] = useState({
    documentation: false,
    ticketsReviewed: false,
    customerUpdated: false,
    logsUploaded: false,
    aiReviewed: false,
  });
  const [loading, setLoading] = useState(true);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [ticketsRes, notificationsRes] = await Promise.all([
        requestAPI.getAll({ scope: 'assigned', limit: 100 }),
        notificationAPI.getAll(),
      ]);
      setTickets(ticketsRes.data.requests || []);
      setNotifications(notificationsRes.data || []);
    } catch (error) {
      toast({ title: 'Could not load handover data', description: 'Please refresh and try again.', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, []);

  const currentShift = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 16) return 'Afternoon';
    return 'Night';
  }, []);

  const completedToday = tickets.filter((ticket) => ['Resolved', 'Closed'].includes(ticket.status) && sameDay(ticket.updatedAt)).length;
  const pendingHandover = tickets.filter((ticket) => !['Resolved', 'Closed'].includes(ticket.status)).length;

  const summaryCards = [
    { label: 'Current Shift', value: currentShift, icon: Clock3, color: 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300' },
    { label: 'Assigned Tickets', value: tickets.length, icon: BriefcaseBusiness, color: 'bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300' },
    { label: 'Completed Today', value: completedToday, icon: CheckCircle2, color: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300' },
    { label: 'Pending Handover', value: pendingHandover, icon: AlertCircle, color: 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300' },
  ];

  const handleSaveDraft = async (silent = false) => {
    if (!user) return;
    try {
      if (!silent) setIsSavingDraft(true);
      await reportAPI.generate({
        reportType: 'handover',
        title: `${user.name} handover draft`,
        notes,
        summary: aiSummary,
        requestIds: tickets.map((ticket) => ticket._id),
      });
      if (!silent) {
        toast({ title: 'Draft saved', description: 'Your notes were stored in the existing reports module.', variant: 'success' });
      }
    } catch (error) {
      toast({ title: 'Unable to save draft', description: 'Please try again in a moment.', variant: 'error' });
    } finally {
      if (!silent) setIsSavingDraft(false);
    }
  };

  const handleNotesChange = (event) => {
    const nextValue = event.target.value;
    setNotes(nextValue);
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => handleSaveDraft(true), 1200);
  };

  const handleGenerateSummary = async () => {
    if (!user) return;
    setIsGeneratingSummary(true);
    try {
      const response = await aiAPI.handover({ assignedTo: user._id });
      const baseSummary = response?.data?.handoverDocument || 'AI summary could not be generated yet.';
      const completedWork = tickets.filter((ticket) => ['Resolved', 'Closed'].includes(ticket.status)).map((ticket) => `- ${ticket.requestId} · ${ticket.title}`);
      const pendingIssues = tickets.filter((ticket) => !['Resolved', 'Closed'].includes(ticket.status)).map((ticket) => `- ${ticket.requestId} · ${ticket.title} · ${ticket.priority}`);
      const risks = pendingIssues.filter((item) => item.includes('Critical') || item.includes('High'));
      const recommendations = pendingIssues.length
        ? pendingIssues.map((item) => `- Follow up on ${item}`)
        : ['- No immediate follow-up required.'];

      const generated = [
        baseSummary,
        '',
        'Completed Work',
        completedWork.length ? completedWork.join('\n') : '- No completed work recorded.',
        '',
        'Pending Issues',
        pendingIssues.length ? pendingIssues.join('\n') : '- No pending issues.',
        '',
        'Risks',
        risks.length ? risks.join('\n') : '- No major risks identified.',
        '',
        'Recommendations',
        recommendations.join('\n'),
        '',
        'Engineer Notes',
        notes.trim() ? notes : '- No engineer notes added yet.',
      ].join('\n');

      setAiSummary(generated);
      toast({ title: 'AI summary generated', description: 'The summary now reflects your current tickets and notes.', variant: 'success' });
    } catch (error) {
      toast({ title: 'Unable to generate summary', description: 'Please try again in a moment.', variant: 'error' });
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleSubmitHandover = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      await reportAPI.generate({
        reportType: 'handover',
        title: `${user.name} shift handover`,
        notes,
        summary: aiSummary,
        requestIds: tickets.map((ticket) => ticket._id),
      });
      toast({ title: 'Handover submitted', description: 'Your shift handover has been stored successfully.', variant: 'success' });
    } catch (error) {
      toast({ title: 'Submission failed', description: 'Please try again in a moment.', variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!user) return;
    setIsGeneratingReport(true);
    try {
      await reportAPI.generate({
        reportType: 'handover',
        title: `${user.name} handover report`,
        notes,
        summary: aiSummary,
        requestIds: tickets.map((ticket) => ticket._id),
      });
      toast({ title: 'Report generated', description: 'A handover report was added to the reports module.', variant: 'success' });
    } catch (error) {
      toast({ title: 'Report generation failed', description: 'Please try again in a moment.', variant: 'error' });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleFileSelection = (event) => {
    const files = Array.from(event.target.files || []);
    setAttachments((current) => [...current, ...files]);
    event.target.value = '';
  };

  const toggleChecklist = (key) => {
    setChecklist((current) => ({ ...current, [key]: !current[key] }));
  };

  const checklistItems = [
    { key: 'documentation', label: 'Documentation Updated' },
    { key: 'ticketsReviewed', label: 'Pending Tickets Reviewed' },
    { key: 'customerUpdated', label: 'Customer Updated' },
    { key: 'logsUploaded', label: 'Logs Uploaded' },
    { key: 'aiReviewed', label: 'AI Summary Reviewed' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Handover</h2>
          <p className="mt-1 text-[var(--color-muted)]">Prepare a structured shift handover with live ticket context, AI assistance, and saved notes.</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-muted)]">
          <div className="font-medium text-[var(--color-foreground)]">{notifications.length} notifications synced</div>
          <div>{user?.name || 'Engineer'} · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="border-[var(--color-border)]">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-muted)]">{card.label}</p>
                    <p className="mt-2 text-3xl font-semibold">{card.value}</p>
                  </div>
                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={22} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-[var(--color-border)]">
        <CardHeader>
          <CardTitle>Today&apos;s Handover</CardTitle>
          <CardDescription>Operational details prepared from your authenticated profile.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div>
            <p className="text-sm text-[var(--color-muted)]">Engineer Name</p>
            <p className="mt-1 font-semibold">{user?.name || '—'}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--color-muted)]">Current Date</p>
            <p className="mt-1 font-semibold">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--color-muted)]">Shift</p>
            <p className="mt-1 font-semibold">{currentShift}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--color-muted)]">Department</p>
            <p className="mt-1 font-semibold">{user?.department || 'Operations'}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--color-muted)]">Supervisor</p>
            <p className="mt-1 font-semibold">{user?.supervisor?.name || 'Operations Lead'}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader>
          <CardTitle>My Tickets Awaiting Handover</CardTitle>
          <CardDescription>Only tickets assigned to you are shown here.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-[var(--color-muted)]">Loading assigned tickets…</p>
          ) : tickets.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]">No assigned tickets found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
                <thead>
                  <tr className="text-left text-[var(--color-muted)]">
                    <th className="px-3 py-3 font-medium">Ticket Number</th>
                    <th className="px-3 py-3 font-medium">Customer</th>
                    <th className="px-3 py-3 font-medium">Priority</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {tickets.map((ticket) => (
                    <tr key={ticket._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="px-3 py-3 font-medium">{ticket.requestId}</td>
                      <td className="px-3 py-3">{ticket.createdBy?.name || 'Customer'}</td>
                      <td className="px-3 py-3"><Badge className={priorityClassMap[ticket.priority] || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'}>{ticket.priority}</Badge></td>
                      <td className="px-3 py-3"><Badge className={statusClassMap[ticket.status] || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'}>{ticket.status}</Badge></td>
                      <td className="px-3 py-3 text-[var(--color-muted)]">{formatDate(ticket.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-[var(--color-border)]">
          <CardHeader>
            <CardTitle>Handover Notes</CardTitle>
            <CardDescription>Draft your shift summary and save it through the existing reports workflow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea value={notes} onChange={handleNotesChange} placeholder="Capture completed work, blockers, customer context, and next steps..." className="min-h-[220px]" />
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--color-muted)]">
              <span>{notes.length} characters</span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                  <Save size={14} /> Auto Save
                </span>
                <Button type="button" variant="outline" onClick={() => handleSaveDraft(false)} disabled={isSavingDraft}>
                  {isSavingDraft ? 'Saving…' : 'Save Draft'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[var(--color-border)]">
          <CardHeader>
            <CardTitle>AI Generated Summary</CardTitle>
            <CardDescription>Use your open tickets and engineer notes to generate a handover summary.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button type="button" onClick={handleGenerateSummary} disabled={isGeneratingSummary} className="w-full">
              <Sparkles size={16} /> {isGeneratingSummary ? 'Generating…' : 'Generate AI Summary'}
            </Button>
            <Textarea value={aiSummary} onChange={(event) => setAiSummary(event.target.value)} placeholder="AI-generated summary will appear here..." className="min-h-[220px]" />
          </CardContent>
        </Card>
      </div>

      <Card className="border-[var(--color-border)]">
        <CardHeader>
          <CardTitle>Attachments</CardTitle>
          <CardDescription>Upload supporting documents such as PDFs, logs, screenshots, and zip bundles.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] px-4 py-6 text-sm font-medium text-[var(--color-muted)] transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50">
            <Upload size={16} /> Upload files
            <input type="file" className="hidden" multiple accept=".pdf,.png,.jpg,.jpeg,.zip,.log,.txt" onChange={handleFileSelection} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-[var(--color-muted)]">PDF</Badge>
            <Badge variant="outline" className="text-[var(--color-muted)]">Images</Badge>
            <Badge variant="outline" className="text-[var(--color-muted)]">ZIP</Badge>
            <Badge variant="outline" className="text-[var(--color-muted)]">Logs</Badge>
          </div>
          {attachments.length > 0 ? (
            <div className="space-y-2">
              {attachments.map((file, index) => (
                <div key={`${file.name}-${index}`} className="flex items-center justify-between rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm">
                  <div className="flex items-center gap-2">
                    {file.type.startsWith('image/') ? <ImageIcon size={16} /> : file.name.toLowerCase().endsWith('.zip') ? <Archive size={16} /> : <FileText size={16} />}
                    <span>{file.name}</span>
                  </div>
                  <span className="text-[var(--color-muted)]">{Math.round(file.size / 1024)} KB</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-muted)]">No files have been uploaded yet.</p>
          )}
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader>
          <CardTitle>Shift Checklist</CardTitle>
          <CardDescription>Confirm the final handover readiness items before you submit.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {checklistItems.map((item) => (
            <label key={item.key} className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] px-3 py-3 text-sm">
              <input type="checkbox" checked={checklist[item.key]} onChange={() => toggleChecklist(item.key)} className="h-4 w-4 rounded border-[var(--color-border)] text-blue-600 focus:ring-blue-500" />
              <span>{item.label}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      <Card className="border-[var(--color-border)]">
        <CardHeader>
          <CardTitle>Actions</CardTitle>
          <CardDescription>Save your draft, submit the handover, or generate a report entry.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={() => handleSaveDraft(false)} disabled={isSavingDraft}>
            <Save size={16} /> {isSavingDraft ? 'Saving…' : 'Save Draft'}
          </Button>
          <Button type="button" onClick={handleSubmitHandover} disabled={isSubmitting}>
            <Send size={16} /> {isSubmitting ? 'Submitting…' : 'Submit Handover'}
          </Button>
          <Button type="button" variant="outline" onClick={handleGenerateReport} disabled={isGeneratingReport}>
            <FileText size={16} /> {isGeneratingReport ? 'Generating…' : 'Generate Report'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
