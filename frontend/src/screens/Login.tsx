import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, Phone } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { isPhoneNumber } from "@/lib/api/memberAuthApi";
import { isSupportChatReady, openSupportChat } from "@/lib/supportChat";

/** Where to go after signing in: the page the visitor came from, if it's on this site. */
function nextPath(): string {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") && !next.startsWith("/login")
    ? next
    : "/dashboard";
}

const PERKS = [
  "Order from just 30 pieces",
  "Dispatched within 48 hours",
  "Direct importer rates, live stock",
  "Connect Shopify and publish AI listings",
];

const inputClass =
  "h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50/70 pl-11 text-[15px] text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [chatDown, setChatDown] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    if (!identifier.includes("@") && !isPhoneNumber(identifier)) {
      setError("Enter your email, or your full phone number (for example 0300 1234567).");
      return;
    }
    setBusy(true);
    setError("");
    const result = await login(identifier.trim(), password, remember);
    setBusy(false);
    if (result.ok) router.push(nextPath());
    else setError(result.message?.trim() || "Could not sign you in. Try again.");
  };

  // Password resets are done by our team, so this opens the live chat with the request written.
  const askForReset = () => {
    setChatDown(false);
    openSupportChat(`Hi! I forgot my password and need help signing in.${identifier.trim() ? `\nMy account: ${identifier.trim()}` : ""}`);
    window.setTimeout(() => setChatDown(!isSupportChatReady()), 4000);
  };

  // The icon follows what's being typed.
  const IdentifierIcon = /^\s*[+\d][\d\s().-]*$/.test(identifier) ? Phone : Mail;

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Brand panel (large screens) */}
      <section className="relative isolate hidden overflow-hidden bg-neutral-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div aria-hidden className="absolute inset-0 -z-10">
          <Image src="/hero.jpg" alt="" fill priority sizes="50vw" className="object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/75 to-neutral-950/40" />
          <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-primary/25 blur-[140px]" />
        </div>

        <Link href="/" className="flex w-fit items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white">
            <Image src="/logo-mark.png" alt="" width={26} height={26} className="h-[26px] w-[26px]" />
          </span>
          <span className="font-heading text-lg font-bold tracking-tight">THE LOCAL BABA</span>
        </Link>

        <div className="max-w-lg">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Member login</p>
          <h2 className="mt-4 font-heading text-4xl font-bold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Buy China products<br />at <span className="text-primary">low prices</span>.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            Trending products from China, in stock in Pakistan and priced per piece. Sign in to order, track
            and grow your store.
          </p>
          <ul className="mt-8 space-y-3">
            {PERKS.map(perk => (
              <li key={perk} className="flex items-center gap-3 text-[15px] text-white/85">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/45">© {new Date().getFullYear()} The Local Baba. All rights reserved.</p>
      </section>

      {/* Sign-in form */}
      <section className="flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 lg:invisible">
            <Image src="/logo-mark.png" alt="" width={30} height={30} className="h-[30px] w-[30px]" />
            <span className="font-heading text-base font-bold tracking-tight text-neutral-900">THE LOCAL BABA</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
          >
            <ArrowLeft size={16} aria-hidden />
            Back to home
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[400px] py-10 animate-fade-in-up">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-neutral-950">Welcome back</h1>
          <p className="mt-2 text-[15px] text-neutral-500">Sign in to your seller portal.</p>

          {error && (
            <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
              <AlertCircle size={18} className="mt-px shrink-0" aria-hidden />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="login-identifier" className="mb-1.5 block text-sm font-medium text-neutral-800">
                Email or phone number
              </label>
              <div className="relative">
                <IdentifierIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden />
                <input
                  id="login-identifier"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 0300 1234567"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="login-password" className="block text-sm font-medium text-neutral-800">
                  Password
                </label>
                <button
                  type="button"
                  onClick={askForReset}
                  className="text-sm font-medium text-primary transition-colors hover:text-accent-hover hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden />
                <input
                  id="login-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {chatDown && (
                <p role="status" className="mt-2 text-xs text-danger">
                  The chat couldn&apos;t load. If you use an ad blocker, allow this site and try again.
                </p>
              )}
            </div>

            <label className="flex w-fit cursor-pointer select-none items-center gap-2.5 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-neutral-300 accent-primary"
              />
              Remember me
            </label>

            <button
              type="submit"
              disabled={busy}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-heading text-[15px] font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-accent-hover active:scale-[0.99] disabled:opacity-70"
            >
              {busy ? (
                <>
                  <Loader2 size={18} className="animate-spin" aria-hidden />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                </>
              )}
            </button>
          </form>

          <div className="my-7 flex items-center gap-3 text-xs text-neutral-400">
            <span className="h-px flex-1 bg-neutral-200" />
            New to The Local Baba?
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <Link
            href="/apply"
            className="flex h-12 w-full items-center justify-center rounded-xl border border-neutral-200 font-heading text-[15px] font-semibold text-neutral-900 transition-colors hover:border-primary hover:text-primary"
          >
            Create a free account
          </Link>
        </div>

        <p className="text-center text-xs text-neutral-400">
          By signing in you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-neutral-700">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-neutral-700">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
