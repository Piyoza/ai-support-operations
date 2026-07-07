import { useEffect, useState } from 'react';
import { userAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/ui/Button';
import { Input, Label, Select } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', department: 'General' });
  const { toast } = useToast();

  const load = () => userAPI.getAll({ limit: 50 }).then((res) => setUsers(res.data.users));

  useEffect(() => { load(); }, []);

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await userAPI.create(form);
      toast({ title: 'User created', variant: 'success' });
      setShowForm(false);
      load();
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message, variant: 'error' });
    }
  };

  const toggleActive = async (user) => {
    await userAPI.update(user._id, { isActive: !user.isActive });
    load();
  };

  const changeRole = async (user, role) => {
    await userAPI.update(user._id, { role });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Users</h2>
        <Button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Create user'}</Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>New user</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={createUser} className="grid gap-4 sm:grid-cols-2 max-w-2xl">
              {['name', 'email', 'password', 'department'].map((f) => (
                <div key={f} className="space-y-2">
                  <Label>{f}</Label>
                  <Input type={f === 'password' ? 'password' : f === 'email' ? 'email' : 'text'} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} required />
                </div>
              ))}
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </Select>
              </div>
              <Button type="submit" className="sm:col-span-2 w-fit">Create</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 dark:bg-slate-800/50">
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">
                  <Select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className="h-8 text-xs w-24">
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </Select>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.isActive ? 'default' : 'secondary'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Button variant="outline" size="sm" onClick={() => toggleActive(u)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
