import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/ui/Button';
import { Input, Label } from '../../components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email });
      setSent(true);
      if (data.resetToken) setDevToken(data.resetToken);
      toast({ title: 'Check your email', description: data.message, variant: 'success' });
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Reset password</CardTitle>
          <CardDescription>We will send reset instructions to your email</CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="space-y-4 text-sm">
              <p>If an account exists, instructions were sent.</p>
              {devToken && (
                <p className="rounded bg-amber-50 p-3 text-amber-900 dark:bg-amber-900/30">
                  Dev token: <code className="break-all">{devToken}</code>
                  <br />
                  <Link to={`/reset-password?token=${devToken}`} className="text-blue-600 underline">Reset now</Link>
                </p>
              )}
              <Link to="/login" className="text-blue-600 hover:underline">Back to login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Sending...' : 'Send reset link'}
              </Button>
              <Link to="/login" className="block text-center text-sm text-blue-600 hover:underline">Back to login</Link>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
