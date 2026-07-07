import { useEffect, useState } from 'react';
import { requestAPI } from '../../services/api';
import { RequestTable } from '../../components/requests/RequestTable';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/Skeleton';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '', source: '', page: 1 });

  const fetch = () => {
    setLoading(true);
    requestAPI.getAll({ ...filters, limit: 20 }).then((res) => setRequests(res.data.requests)).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [filters.status, filters.page]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">All Requests</h2>
      <div className="flex flex-wrap gap-3">
        <Input placeholder="Search..." className="max-w-xs" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All statuses</option>
          {['Pending', 'In Progress', 'Waiting Review', 'Resolved', 'Closed'].map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select value={filters.source} onChange={(e) => setFilters({ ...filters, source: e.target.value, page: 1 })}>
          <option value="">All channels</option>
          <option value="portal">Portal</option>
          <option value="chatbot">Chatbot</option>
          <option value="email">Email</option>
          <option value="api">API</option>
        </Select>
        <Button variant="outline" onClick={fetch}>Search</Button>
      </div>
      {loading ? <TableSkeleton /> : <RequestTable requests={requests} admin />}
    </div>
  );
}
