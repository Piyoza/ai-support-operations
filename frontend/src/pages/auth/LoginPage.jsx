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

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const portal = searchParams.get('portal') === 'admin' ? 'admin' : 'user';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const isAdmin = portal === 'admin';

  const setPortal = (next) => {
    setSearchParams(next === 'admin' ? { portal: 'admin' } : {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password, portal);
      toast({ title: 'Welcome back', description: `Signed in as ${data.name}`, variant: 'success' });
      navigate(data.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast({ title: 'Login failed', description: getApiErrorMessage(err, 'Invalid credentials'), variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1a3a] via-[#1a2a5a] to-[#0f1a3a] relative overflow-hidden">
      {/* Gradient orbs */}
      <div className="absolute top-20 right-1/3 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-cyan-500/10 rounded-full filter blur-3xl"></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen items-center gap-8 px-6 sm:px-12 py-12 relative z-10">
        {/* Left side - Form */}
        <div className="flex flex-col justify-center space-y-8">
          {/* Logo/Title */}
          <div>
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <span className="text-white font-semibold text-sm">Support Ops</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
              {isAdmin ? 'Admin Dashboard' : 'Streamline Your Support'}
            </h1>
            <p className="text-lg text-blue-100/70">
              {isAdmin
                ? 'Manage analytics, users, and support requests efficiently'
                : 'Sign in to access your support operations and requests'}
            </p>
          </div>

          {/* Form */}
          <div className="space-y-6">
            <AuthPortalTabs portal={portal} onChange={setPortal} />
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-blue-100 font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder={isAdmin ? 'admin@company.com' : 'you@company.com'}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11 backdrop-blur-sm focus:border-cyan-400/50 focus:bg-white/15"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-blue-100 font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11 backdrop-blur-sm focus:border-cyan-400/50 focus:bg-white/15"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-cyan-500 transition-all duration-300 shadow-lg hover:shadow-cyan-500/30 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : isAdmin ? 'Sign in to Admin Dashboard' : 'Sign In'}
              </Button>
            </form>

            {/* Links */}
            <div className="space-y-3 pt-4">
              <div className="flex justify-center">
                <Link to="/forgot-password" className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors">
                  Forgot password?
                </Link>
              </div>

              <p className="text-center text-blue-100/60 text-sm">
                Don't have an account?{' '}
                <Link
                  to={isAdmin ? '/register?portal=admin' : '/register'}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                >
                  Create one
                </Link>
              </p>

              <p className="text-center text-blue-100/60 text-sm">
                {isAdmin ? (
                  <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                    User login instead
                  </Link>
                ) : (
                  <Link to="/login?portal=admin" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                    Admin login instead
                  </Link>
                )}
              </p>
            </div>

            {isAdmin && (
              <p className="mt-6 text-xs text-center text-blue-100/50 border-t border-white/10 pt-4">
                Demo credentials: admin@supportops.com / Admin123!
              </p>
            )}
          </div>
        </div>

        {/* Right side - Illustration/Graphic */}
        <div className="hidden lg:flex items-center justify-center">
          <div className="relative w-full max-w-md h-96">
            {/* Animated gradient circle */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-blue-500/20 to-blue-600/20 rounded-full filter blur-2xl animate-pulse"></div>

            {/* Inner circle with gradient */}
            <div className="absolute inset-12 rounded-full border-2 border-cyan-400/30 flex items-center justify-center">
              <div className="absolute inset-20 rounded-full bg-gradient-to-br from-blue-500/10 to-cyan-400/10 flex flex-col items-center justify-center">
                {/* Circular design with chat bubble effect */}
                <div className="text-center space-y-4">
                  <div className="flex justify-center">
                    <div className="relative">
                      {/* Chat bubble */}
                      <div className="bg-gradient-to-br from-cyan-400/30 to-blue-500/30 backdrop-blur-md px-6 py-3 rounded-lg text-white text-sm font-medium border border-cyan-400/30 shadow-lg">
                        How can I help you today?
                      </div>
                      <div className="absolute -top-2 right-4 w-0 h-0 border-l-8 border-r-0 border-b-8 border-l-transparent border-b-transparent border-b-cyan-400/30"></div>
                    </div>
                  </div>

                  {/* Sound waves */}
                  <div className="flex items-center justify-center gap-1 h-12">
                    {[...Array(7)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-gradient-to-t from-cyan-400 to-blue-500 rounded-full"
                        style={{
                          height: `${20 + i * 8}px`,
                          animation: `pulse ${0.8 + i * 0.1}s ease-in-out infinite`,
                        }}
                      ></div>
                    ))}
                  </div>

                  <p className="text-cyan-400/60 text-xs font-medium">AI Chatbot Support</p>
                </div>
              </div>
            </div>

            {/* Animated border */}
            <style>{`
              @keyframes pulse {
                0%, 100% {
                  opacity: 0.3;
                  height: 20px;
                }
                50% {
                  opacity: 1;
                  height: 40px;
                }
              }
              @keyframes float {
                0%, 100% {
                  transform: translateY(0px);
                }
                50% {
                  transform: translateY(-10px);
                }
              }
              .animate-float {
                animation: float 3s ease-in-out infinite;
              }
            `}</style>
          </div>
        </div>
      </div>
    </div>
  );
}
