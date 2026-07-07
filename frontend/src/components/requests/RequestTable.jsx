import { Link } from 'react-router-dom';
import { Progress } from '../ui/Progress';
import { Badge } from '../ui/Badge';
import { formatDate, statusColors, priorityColors, sourceColors } from '../../lib/utils';

export function RequestTable({ requests, admin = false, onSort, sortField }) {
  const detailPath = (id) => (admin ? `/admin/requests/${id}` : `/requests/${id}`);

  return (
    <div className="overflow-x-auto rounded-xl border bg-[var(--color-card)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-slate-50 dark:bg-slate-800/50">
            <th className="px-4 py-3 text-left font-medium">
              <button type="button" onClick={() => onSort?.('requestId')}>Request ID</button>
            </th>
            <th className="px-4 py-3 text-left font-medium">Title</th>
            <th className="px-4 py-3 text-left font-medium">Channel</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-left font-medium">Priority</th>
            <th className="px-4 py-3 text-left font-medium">Assigned To</th>
            <th className="px-4 py-3 text-left font-medium">Created</th>
            <th className="px-4 py-3 text-left font-medium min-w-[120px]">Progress</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req._id} className="border-b last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30">
              <td className="px-4 py-3">
                <Link to={detailPath(req._id)} className="font-mono text-blue-600 hover:underline">
                  {req.requestId}
                </Link>
              </td>
              <td className="px-4 py-3 max-w-[200px] truncate">{req.title}</td>
              <td className="px-4 py-3">
                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${sourceColors[req.source || 'portal']}`}>
                  {req.source || 'portal'}
                </span>
              </td>
              <td className="px-4 py-3">
                <Badge className={statusColors[req.status]}>{req.status}</Badge>
              </td>
              <td className={`px-4 py-3 ${priorityColors[req.priority]}`}>{req.priority}</td>
              <td className="px-4 py-3">{req.assignedTo?.name || '—'}</td>
              <td className="px-4 py-3 text-[var(--color-muted)]">{formatDate(req.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Progress value={req.progress || 0} className="flex-1" />
                  <span className="text-xs w-8">{req.progress || 0}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!requests.length && (
        <p className="py-12 text-center text-[var(--color-muted)]">No requests found</p>
      )}
    </div>
  );
}
