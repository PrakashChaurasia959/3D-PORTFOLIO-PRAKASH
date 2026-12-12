import { useEffect, useState, type FormEvent } from 'react';

interface AdminMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  notificationStatus: 'pending' | 'sent' | 'failed' | 'not_configured';
  createdAt: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin', ...init });
  const result = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadMessages = async (query = '') => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      const result = await requestJson<{ messages: AdminMessage[] }>(
        `/api/admin/messages${params.size ? `?${params}` : ''}`,
      );
      setMessages(result.messages);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load messages.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    requestJson<{ authenticated: boolean }>('/api/admin/session')
      .then((result) => {
        if (!active) return;
        setAuthenticated(result.authenticated);
        if (result.authenticated) void loadMessages();
      })
      .catch((sessionError: unknown) => {
        if (!active) return;
        setAuthenticated(false);
        if (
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

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await requestJson('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      setAuthenticated(true);
      setPassword('');
      await loadMessages();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadMessages(search);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Permanently delete this message?')) return;
    setError(null);
    try {
      await requestJson(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setMessages((current) => current.filter((message) => message._id !== id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete message.');
    }
  };

  const handleLogout = async () => {
    setError(null);
    try {
      await requestJson('/api/admin/logout', { method: 'POST' });
      setAuthenticated(false);
      setMessages([]);
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : 'Unable to sign out.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-[#040814] dark:text-slate-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              Portfolio Admin
            </p>
            <h1 className="mt-2 text-3xl font-bold">Contact messages</h1>
          </div>
          <div className="flex items-center gap-3">
            <a className="rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-700" href="/">
              View portfolio
            </a>
            {authenticated && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
              >
                Sign out
              </button>
            )}
          </div>
        </header>

        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </p>
        )}

        {checkingSession ? (
          <p role="status">Checking your session...</p>
        ) : !authenticated ? (
          <form onSubmit={handleLogin} className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-semibold">Admin sign in</h2>
            <label className="mt-5 block text-sm font-medium" htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
            />
            <label className="mt-4 block text-sm font-medium" htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="mt-6 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900/80 sm:p-7">
            <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-3 sm:flex-row">
              <input
                aria-label="Search contact messages"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, subject, or message"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-transparent px-4 py-2.5 dark:border-slate-700"
              />
              <button type="submit" disabled={isLoading} className="rounded-lg bg-cyan-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60">
                Search
              </button>
              <button type="button" disabled={isLoading} onClick={() => void loadMessages()} className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold dark:border-slate-700">
                Refresh
              </button>
            </form>
            {isLoading ? (
              <p role="status" className="py-8 text-center text-slate-500">Loading messages...</p>
            ) : messages.length === 0 ? (
              <p className="py-8 text-center text-slate-500">No messages found.</p>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <article key={message._id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="font-semibold">{message.name}</h2>
                        <a className="break-all text-sm text-cyan-700 dark:text-cyan-300" href={`mailto:${message.email}`}>{message.email}</a>
                        <p className="mt-1 text-sm font-medium">{message.subject || 'No subject'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize dark:bg-slate-800">
                          Notification {message.notificationStatus}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDelete(message._id)}
                          className="rounded-lg border border-rose-300 px-3 py-1.5 text-sm font-medium text-rose-700 dark:border-rose-900 dark:text-rose-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-700 dark:text-slate-300">{message.message}</p>
                    <time className="mt-4 block text-xs text-slate-500" dateTime={message.createdAt}>
                      {new Date(message.createdAt).toLocaleString()}
                    </time>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
