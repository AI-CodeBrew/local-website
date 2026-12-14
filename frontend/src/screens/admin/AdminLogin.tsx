import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { fetchAdminLoginLock } from "@/lib/api/adminAuthApi";
import { AlertCircle, Eye, EyeOff, Lock } from "lucide-react";

function formatWait(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // When the backend has paused admin login for this network address.
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const { adminLogin, isAdmin, authReady } = useAuth();
  const router = useRouter();

  const startLock = (seconds: number) => {
    const t = Date.now();
    setNow(t);
    setLockedUntil(t + seconds * 1000);
    setError(null);
    setPassword("");
  };

  // A lock outlives a page refresh, so ask the backend whether one is running.
  useEffect(() => {
    let cancelled = false;
    void fetchAdminLoginLock().then(seconds => {
      if (!cancelled && seconds) startLock(seconds);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (lockedUntil == null) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= lockedUntil) setLockedUntil(null);
    }, 1000);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const secondsLeft = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
  const locked = secondsLeft > 0;

  useEffect(() => {
    if (!authReady) return;
    if (isAdmin) router.replace("/admin/dashboard");
  }, [authReady, isAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await adminLogin(email, password, remember);
      if (!res.ok) {
        if (res.retryAfter) {
          startLock(res.retryAfter);
          return;
        }
        const left = res.attemptsLeft;
        setError(
          left != null && left > 0
            ? `${res.message ?? "Invalid email or password."} ${left} attempt${left === 1 ? "" : "s"} left.`
            : (res.message ?? "Login failed. Try again."),
        );
        return;
      }
      router.push("/admin/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4">
      <div className="w-full max-w-[400px] bg-card rounded-card p-8 shadow-card animate-fade-in-up">
        <p className="text-xs text-danger font-medium text-center mb-4">Admin access only</p>
        <h1 className="font-heading font-bold text-2xl text-center mb-6">Admin Login</h1>
        <form onSubmit={e => void handleSubmit(e)} className="space-y-4" autoComplete="off">
          {locked ? (
            <div role="status" className="flex gap-3 rounded-lg border border-danger/30 bg-danger/5 p-3">
              <Lock size={18} className="mt-0.5 shrink-0 text-danger" aria-hidden />
              <div className="text-sm">
                <p className="font-semibold text-foreground">Too many failed attempts</p>
                <p className="mt-0.5 text-muted-foreground">
                  For security, admin login is paused. Try again in{" "}
                  <span className="font-mono font-semibold tabular-nums text-foreground" aria-hidden>
                    {formatWait(secondsLeft)}
                  </span>
                  <span className="sr-only">
                    about {Math.ceil(secondsLeft / 60)} minute{Math.ceil(secondsLeft / 60) === 1 ? "" : "s"}
                  </span>
                  .
                </p>
              </div>
            </div>
          ) : (
            error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
                {error}
              </p>
            )
          )}
          <input
            name="admin-email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Admin email"
            type="email"
            autoComplete="off"
            disabled={locked}
            className="w-full h-11 px-3 rounded-lg border border-border bg-card focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
          <div className="relative">
            <input
              name="admin-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="off"
              disabled={locked}
              className="w-full h-11 pl-3 pr-10 rounded-lg border border-border bg-card focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <label className="flex w-fit cursor-pointer select-none items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={e => setRemember(e.target.checked)}
              disabled={locked}
              className="h-4 w-4 cursor-pointer rounded border-border accent-primary"
            />
            Remember me
          </label>
          <button
            type="submit"
            disabled={submitting || locked}
            className="w-full h-11 rounded-lg bg-dark text-primary-foreground font-semibold hover:bg-foreground/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {locked ? `Try again in ${formatWait(secondsLeft)}` : submitting ? "Signing in…" : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
