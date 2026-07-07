import { useEffect, useState } from 'react';
import { requestAPI } from '../../services/api';
import { RequestTable } from '../../components/requests/RequestTable';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/Skeleton';

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: '-createdAt', page: 1 });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchRequests = () => {
    setLoading(true);
    requestAPI
      .getAll(filters)
      .then((res) => {
        setRequests(res.data.requests);
        setTotal(res.data.total);
        setPages(res.data.pages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, [filters.page, filters.sort, filters.status, filters.priority]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Requests</h2>
        <p className="text-[var(--color-muted)]">{total} total requests</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Input
          placeholder="Search by ID, title..."
          className="sm:max-w-xs"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && fetchRequests()}
        />
        <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All statuses</option>
          {['Pending', 'In Progress', 'Waiting Review', 'Resolved', 'Closed'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
        <Select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}>
          <option value="">All priorities</option>
          {['Low', 'Medium', 'High', 'Critical'].map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </Select>
        <Button variant="outline" onClick={fetchRequests}>Search</Button>
      </div>

      {loading ? <TableSkeleton /> : <RequestTable requests={requests} />}

      {pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</Button>
          <span className="flex items-center text-sm">Page {filters.page} of {pages}</span>
          <Button variant="outline" disabled={filters.page >= pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</Button>
        </div>
      )}
    </div>
  );
}
