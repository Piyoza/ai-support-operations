import { useEffect, useState } from 'react';
import { activityAPI, notificationAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { formatDate } from '../../lib/utils';
import ProfilePage from '../user/ProfilePage';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    activityAPI.getAll({ limit: 20 }).then((res) => setLogs(res.data.logs)).catch(() => {});
    notificationAPI.getAll().then((res) => setNotifications(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Settings</h2>
      <ProfilePage />
      <Card>
        <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-2 max-h-64 overflow-y-auto">
          {notifications.map((n) => (
            <div key={n._id} className={`text-sm p-2 rounded ${n.read ? 'opacity-60' : 'bg-blue-50 dark:bg-blue-950/20'}`}>
              <p className="font-medium">{n.title}</p>
              <p className="text-[var(--color-muted)]">{n.message}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Audit trail (activity logs)</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm max-h-96 overflow-y-auto">
            {logs.map((log) => (
              <li key={log._id} className="flex justify-between border-b py-2">
                <span>{log.action} · {log.entityType}</span>
                <span className="text-[var(--color-muted)]">{log.user?.name} · {formatDate(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
