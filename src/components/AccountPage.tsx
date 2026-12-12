import { useEffect, useState, type FormEvent } from 'react';

type AccountMode = 'login' | 'register' | 'forgot' | 'reset';

interface ApiResult {
  authenticated?: boolean;
  user?: { email: string };
  message?: string;
  developmentResetUrl?: string;
  error?: string;
}

async function requestAccountApi(path: string, body?: Record<string, string>): Promise<ApiResult> {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = (await response.json()) as ApiResult;
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

export function AccountPage() {
  const query = new URLSearchParams(window.location.hash.slice(1));
  const resetLink = query.get('mode') === 'reset';
  const [mode, setMode] = useState<AccountMode>(resetLink ? 'reset' : 'login');
  const [email, setEmail] = useState(query.get('email') || '');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(query.get('token') || '');
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [developmentResetUrl, setDevelopmentResetUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    requestAccountApi('/api/auth/me')
      .then((result) => {
        if (active) setAuthenticated(Boolean(result.authenticated));
      })
      .catch((sessionError: unknown) => {
        if (
          active &&
          sessionError instanceof Error &&
          sessionError.message !== 'Authentication required.'
        ) {
          setError(sessionError.message);
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setDevelopmentResetUrl(null);
    setBusy(true);
    try {
      if (mode === 'forgot') {
        const result = await requestAccountApi('/api/auth/forgot-password', { email });
        setNotice(
          result.message ||
            'If an account exists for that email, reset instructions will be sent if delivery succeeds.',
        );
        setDevelopmentResetUrl(result.developmentResetUrl || null);
      } else if (mode === 'reset') {
        await requestAccountApi('/api/auth/reset-password', { email, token, password });
        setMode('login');
        setPassword('');
        setToken('');
        window.history.replaceState({}, '', '/account');
        setNotice('Your password has been reset. Sign in with your new password.');
      } else {
        const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
        const result = await requestAccountApi(endpoint, { email, password });
        setAuthenticated(Boolean(result.authenticated));
        setEmail(result.user?.email || email);
        setPassword('');
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'The request could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setError(null);
    setBusy(true);
    try {
      await requestAccountApi('/api/auth/logout', {});
      setAuthenticated(false);
      setNotice('You have signed out.');
      setMode('login');
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : 'Unable to sign out.');
    } finally {
      setBusy(false);
    }
  };

  const heading =
    mode === 'register'
      ? 'Create account'
      : mode === 'forgot'
        ? 'Forgot password'
        : mode === 'reset'
          ? 'Choose a new password'
          : 'Sign in';

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 dark:bg-[#040814] dark:text-slate-100 sm:px-8">
      <div className="mx-auto max-w-lg">
        <a href="/" className="text-sm font-semibold text-cyan-700 hover:text-cyan-600 dark:text-cyan-300">
          &larr; Back to portfolio
        </a>
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/90 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
            Portfolio account
          </p>
          <h1 className="mt-2 text-2xl font-bold">{authenticated ? 'You are signed in' : heading}</h1>

          {checkingSession ? (
            <p role="status" className="mt-6 text-sm text-slate-500">Checking your session...</p>
          ) : authenticated ? (
            <div className="mt-6">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Signed in as <strong>{email}</strong>.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void logout()}
                className="mt-6 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 dark:bg-white dark:text-slate-900"
              >
                {busy ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          ) : (
            <>
              {mode !== 'forgot' && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {mode === 'reset'
                    ? 'Reset links expire after 30 minutes and can only be used once.'
                    : mode === 'register'
                      ? 'Create an account with a password of at least 12 characters.'
                      : 'Sign in to your portfolio account.'}
                </p>
              )}
              <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="account-email" className="mb-1.5 block text-sm font-medium">Email</label>
                  <input
                    id="account-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 dark:border-slate-700"
                  />
                </div>
                {mode === 'reset' && (
                  <div>
                    <label htmlFor="reset-token" className="mb-1.5 block text-sm font-medium">Reset token</label>
                    <input
                      id="reset-token"
                      autoComplete="off"
                      required
                      value={token}
                      onChange={(event) => setToken(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 dark:border-slate-700"
                    />
                  </div>
                )}
                {(mode === 'login' || mode === 'register' || mode === 'reset') && (
                  <div>
                    <label htmlFor="account-password" className="mb-1.5 block text-sm font-medium">
                      {mode === 'reset' ? 'New password' : 'Password'}
                    </label>
                    <input
                      id="account-password"
                      type="password"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      minLength={mode === 'login' ? 1 : 12}
                      maxLength={72}
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 dark:border-slate-700"
                    />
                  </div>
                )}
                {error && <p role="alert" className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>}
                {notice && <p role="status" className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-800 dark:text-emerald-200">{notice}</p>}
                {developmentResetUrl && (
                  <a
                    className="block break-all text-sm font-semibold text-cyan-700 underline dark:text-cyan-300"
                    href={developmentResetUrl}
                  >
                    Open the local development reset link
                  </a>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {busy ? 'Please wait...' : heading}
                </button>
              </form>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {mode === 'login' && (
                  <>
                    <button type="button" className="text-cyan-700 hover:underline dark:text-cyan-300" onClick={() => { setError(null); setNotice(null); setMode('register'); }}>
                      Create account
                    </button>
                    <button type="button" className="text-cyan-700 hover:underline dark:text-cyan-300" onClick={() => { setError(null); setNotice(null); setMode('forgot'); }}>
                      Forgot password?
                    </button>
                  </>
                )}
                {(mode === 'register' || mode === 'forgot' || mode === 'reset') && (
                  <button type="button" className="text-cyan-700 hover:underline dark:text-cyan-300" onClick={() => { setError(null); setNotice(null); setMode('login'); }}>
                    Return to sign in
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
