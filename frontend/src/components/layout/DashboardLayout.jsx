import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus,
  List,
  Upload,
  FileText,
  User,
  LogOut,
  Menu,
  Moon,
  Sun,
  Bell,
  Users,
  BarChart3,
  Sparkles,
  Settings,
  Folder,
  Repeat,
  CalendarDays,
  Clock3,
  X,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { cn } from '../../lib/utils';
import { attendanceAPI } from '../../services/api';
import { Button } from '../ui/Button';

const userNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/requests', label: 'Tickets', icon: List },
  { to: '/submit', label: 'Create Ticket', icon: FilePlus },
  { to: '/chatbot', label: 'AI Chatbot', icon: Sparkles },
  { to: '/projects', label: 'Projects', icon: Folder },
  { to: '/handover', label: 'Handover', icon: Repeat },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/profile', label: 'Profile', icon: User },
];

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/requests', label: 'All Requests', icon: List },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/ai', label: 'AI Insights', icon: Sparkles },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const formatDurationSeconds = (seconds) => {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
};

export function DashboardLayout({ admin = false }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const attendanceRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [attendanceActivity, setAttendanceActivity] = useState('');
  const [currentSession, setCurrentSession] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sessionDuration, setSessionDuration] = useState('00:00:00');
  const [processingAttendance, setProcessingAttendance] = useState(false);
  const nav = admin ? adminNav : userNav;
  const base = admin ? '/admin' : '';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (attendanceRef.current && !attendanceRef.current.contains(event.target)) {
        setAttendanceOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadCurrentSession = async () => {
      try {
        const { data } = await attendanceAPI.getCurrentSession();
        setCurrentSession(data || null);
        if (data?.activity) setAttendanceActivity(data.activity);
      } catch (error) {
        console.error('Unable to load attendance session', error);
      }
    };
    if (user) loadCurrentSession();
  }, [user]);

  useEffect(() => {
    if (!currentSession?.clockInTime || currentSession.status !== 'Active') {
      setSessionDuration('00:00:00');
      return;
    }
    const updateDuration = () => {
      const start = new Date(currentSession.clockInTime).getTime();
      const elapsed = Math.max(0, Math.floor((Date.now() - start) / 1000));
      setSessionDuration(formatDurationSeconds(elapsed));
    };
    updateDuration();
    const timer = window.setInterval(updateDuration, 1000);
    return () => window.clearInterval(timer);
  }, [currentSession?.clockInTime, currentSession?.status]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleClockIn = async () => {
    if (!attendanceActivity) {
      toast({ title: 'Choose an activity', description: 'Select an activity before clocking in.', variant: 'error' });
      return;
    }

    setProcessingAttendance(true);
    try {
      const { data } = await attendanceAPI.clockIn({ activity: attendanceActivity });
      setCurrentSession(data);
      toast({ title: 'Clocked in', description: `${data.activity} session started.`, variant: 'success' });
    } catch (error) {
      toast({ title: 'Unable to clock in', description: error.response?.data?.message || 'Please try again.', variant: 'error' });
    } finally {
      setProcessingAttendance(false);
    }
  };

  const handleClockOut = async () => {
    setProcessingAttendance(true);
    try {
      const { data } = await attendanceAPI.clockOut();
      setCurrentSession(data);
      toast({ title: 'Session ended', description: 'Your work session has been saved.', variant: 'success' });
    } catch (error) {
      toast({ title: 'Unable to end session', description: error.response?.data?.message || 'Please try again.', variant: 'error' });
    } finally {
      setProcessingAttendance(false);
    }
  };

  const Sidebar = () => (
    <aside className="flex h-full w-64 flex-col bg-[var(--color-sidebar)] text-[var(--color-sidebar-foreground)]">
      <div className="flex h-16 items-center gap-2 border-b border-slate-700 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">AI</div>
        <div>
          <p className="text-sm font-semibold text-white">Support Ops</p>
          <p className="text-xs text-slate-400">{admin ? 'Admin Portal' : 'User Portal'}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === base || to === '/admin' || to === '/dashboard'}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-700 p-4">
        <div className="mb-3 rounded-lg bg-slate-800/50 px-3 py-2">
          <p className="text-sm font-medium text-white truncate">{user?.name}</p>
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30">
        <Sidebar />
      </div>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative h-full w-64">
            <Sidebar />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-[var(--color-card)] px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold hidden sm:block">
              AI Support Operations Portal
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <div className="relative" ref={attendanceRef}>
              <Button variant="ghost" size="icon" onClick={() => setAttendanceOpen((value) => !value)}>
                <CalendarDays className="h-5 w-5" />
              </Button>
              {attendanceOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-slate-700 bg-[#0B1220] p-4 text-white shadow-2xl shadow-black/40 transition-all duration-300">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="rounded-full bg-blue-500/15 p-2 text-blue-400">
                        <Clock3 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Work Session</p>
                        <p className="text-xs text-slate-400">Track your shift activities</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setAttendanceOpen(false)} className="rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Activity</label>
                      <select
                        value={attendanceActivity}
                        onChange={(event) => setAttendanceActivity(event.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-white outline-none ring-0"
                      >
                        <option value="">Select activity</option>
                        <option value="Ticket Support">🎫 Ticket Support</option>
                        <option value="Project Work">📁 Project Work</option>
                        <option value="AI Development">🤖 AI Development</option>
                        <option value="Reporting">📊 Reporting</option>
                        <option value="Meeting">🤝 Meeting</option>
                        <option value="Lunch Break">☕ Lunch Break</option>
                        <option value="Handover">🔄 Handover</option>
                        <option value="Training">🎓 Training</option>
                      </select>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
                      <div className="flex items-center justify-between text-sm text-slate-400">
                        <span>Current Time</span>
                        <span className="font-semibold text-white">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-sm text-slate-400">
                        <span>Clock In</span>
                        <span className="font-semibold text-white">{currentSession?.clockInTime ? new Date(currentSession.clockInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-sm text-slate-400">
                        <span>Running Duration</span>
                        <span className="font-semibold text-white">{currentSession?.status === 'Active' ? sessionDuration : currentSession?.totalDuration ? formatDurationSeconds(currentSession.totalDuration) : '00:00:00'}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', currentSession?.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400' : currentSession?.status === 'Completed' ? 'bg-slate-500/15 text-slate-300' : 'bg-blue-500/15 text-blue-400')}>
                        {currentSession?.status === 'Active' ? 'Working' : currentSession?.status === 'Completed' ? 'Completed' : 'Ready'}
                      </span>
                      <div className="flex gap-2">
                        <Button type="button" size="sm" onClick={handleClockIn} disabled={!attendanceActivity || !!currentSession?.status || processingAttendance}>
                          {processingAttendance ? 'Working...' : 'Clock In'}
                        </Button>
                        <Button type="button" size="sm" variant="destructive" onClick={handleClockOut} disabled={currentSession?.status !== 'Active' || processingAttendance}>
                          {processingAttendance ? 'Ending...' : 'End Day'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <Link to={admin ? '/admin/settings' : '/profile'}>
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
            </Link>
            <Link to={admin ? '/admin/settings' : '/profile'}>
              <Button variant="ghost" size="icon">
                <UserRound className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
