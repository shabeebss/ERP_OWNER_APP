import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getReadableErrorMessage } from '@/api/client';
import { loginRequest } from '@/api/modules/auth';
import { Card } from '@/components/ui/Card';
import { env } from '@/lib/env';
import { getAccessToken } from '@/lib/tokenStorage';
import { useAuthStore } from '@/store/authStore';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setSession = useAuthStore((s) => s.setSession);
  const initialRemember = useAuthStore((s) => s.rememberMe);

  const [username, setUsername] = useState(env.useMocks ? '' : '');
  const [password, setPassword] = useState(env.useMocks ? '' : '');
  const [rememberMe, setRememberMe] = useState(initialRemember);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});

  if (isAuthenticated || Boolean(getAccessToken())) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const errs: { username?: string; password?: string } = {};
    if (!username.trim()) {
      errs.username = 'Enter your username or email';
    }
    if (!password) {
      errs.password = 'Enter your password';
    } else if (password.length < 4) {
      errs.password = 'Password must be at least 4 characters';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await loginRequest({ username: username.trim(), password });
      if (!result.accessToken) {
        throw new Error('Login succeeded but no access token was returned by the server.');
      }
      setSession({
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        rememberMe,
      });
      const redirectTo =
        (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(getReadableErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-olive-600 shadow-soft">
          <img src="/favicon.svg" alt="Olive Publications" className="h-10 w-10 rounded-xl" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Olive Publications
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Executive ERP &amp; Analytics Portal
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Username
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: undefined }));
              }}
              placeholder="Enter username"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-olive-600 focus:outline-none focus:ring-1 focus:ring-olive-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {fieldErrors.username && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.username}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="Enter password"
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-olive-600 focus:outline-none focus:ring-1 focus:ring-olive-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.password}</p>
            )}
          </div>

          <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2 pt-0.5">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-olive-600 focus:ring-olive-500"
              />
              Remember me on this device
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="tap-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-olive-600 px-4 text-sm font-semibold text-white shadow-soft hover:bg-olive-700 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </Card>

      {env.useMocks && (
        <div className="rounded-xl border border-olive-200 bg-olive-50/70 px-3.5 py-2.5 text-center text-xs text-olive-800 dark:border-olive-900/50 dark:bg-olive-950/40 dark:text-olive-300">
          Mock mode active (<code className="font-mono">VITE_USE_MOCKS=true</code>). Tap Sign In to
          preview with sample Olive Publications data.
        </div>
      )}

      <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span>Read-only executive access · Olive Publications</span>
      </div>
    </div>
  );
}
