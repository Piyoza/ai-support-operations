import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/ui/Button';
import { Input, Label } from '../../components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { AuthPortalTabs } from '../../components/auth/AuthPortalTabs';
import { getApiErrorMessage } from '../../lib/apiError';

export default function RegisterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const portal = searchParams.get('portal') === 'admin' ? 'admin' : 'user';
  const isAdmin = portal === 'admin';
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: isAdmin ? 'IT Operations' : 'General',
    adminCode: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const setPortal = (next) => {
    setSearchParams(next === 'admin' ? { portal: 'admin' } : {});
    if (next === 'admin') {
      setForm((f) => ({ ...f, department: 'IT Operations' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        role: isAdmin ? 'admin' : 'user',
      };
      const data = await register(payload);
      toast({
        title: isAdmin ? 'Admin account created' : 'Account created',
        variant: 'success',
      });
      navigate(data.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast({
        title: 'Registration failed',
        description: getApiErrorMessage(err, 'Could not create account'),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div
            className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-white ${
              isAdmin ? 'bg-slate-800 ring-2 ring-amber-400' : 'bg-blue-600'
            }`}
          >
            {isAdmin ? <Shield className="h-6 w-6" /> : <span className="text-xl font-bold">AI</span>}
          </div>
          <CardTitle>{isAdmin ? 'Create admin account' : 'Create account'}</CardTitle>
          <CardDescription>
            {isAdmin
              ? 'Register for the admin dashboard (requires setup code)'
              : 'Join the AI Support Operations Portal'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AuthPortalTabs portal={portal} onChange={setPortal} />
          <form onSubmit={handleSubmit} className="space-y-4">
            {['name', 'email', 'password', 'department'].map((field) => (
              <div key={field} className="space-y-2">
                <Label htmlFor={field}>{field.charAt(0).toUpperCase() + field.slice(1)}</Label>
                <Input
                  id={field}
                  type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  required={field !== 'department'}
                />
              </div>
            ))}
            {isAdmin && (
              <div className="space-y-2">
                <Label htmlFor="adminCode">Admin setup code</Label>
                <Input
                  id="adminCode"
                  type="password"
                  value={form.adminCode}
                  onChange={(e) => setForm({ ...form, adminCode: e.target.value })}
                  required
                  placeholder="Required to create admin accounts"
                />
                <p className="text-xs text-[var(--color-muted)]">
                  Default dev code: <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">AdminSetup2024!</code>
                </p>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating...' : isAdmin ? 'Create admin & open dashboard' : 'Create account'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm space-y-2 text-[var(--color-muted)]">
            <p>
              Already have an account?{' '}
              <Link to={isAdmin ? '/login?portal=admin' : '/login'} className="text-blue-600 hover:underline">
                {isAdmin ? 'Admin sign in' : 'Sign in'}
              </Link>
            </p>
            <p>
              {isAdmin ? (
                <Link to="/register" className="text-blue-600 hover:underline">
                  Register as user instead
                </Link>
              ) : (
                <Link to="/register?portal=admin" className="text-blue-600 hover:underline">
                  Register as admin instead
                </Link>
              )}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
