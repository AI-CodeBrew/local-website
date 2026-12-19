"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CookingPot,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  type LucideIcon,
  MailCheck,
  MessageCircle,
  Package,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  ToyBrick,
  Users,
} from "lucide-react";
import { CityCombobox } from "@/components/CityCombobox";
import { CARD, PRIMARY_BUTTON, TEXT_LINK, Underlined } from "@/components/public/PageSections";
import { Photo, type PhotoFiles } from "@/components/public/Photo";
import { useAuth } from "@/contexts/AuthContext";
import { track } from "@/lib/analytics";
import { MIN_ORDER_QTY } from "@/lib/order";
import { registerMember } from "@/lib/supabase/applicationsApi";
import { cn } from "@/lib/utils";
import desk640 from "@/assets/sign-up/desk-640.webp";
import desk1200 from "@/assets/sign-up/desk-1200.webp";

const DESK: PhotoFiles = {
  wide: [desk640, desk1200],
  // A 32px wide blurred copy, made from the same photo.
  preview:
    "data:image/webp;base64,UklGRswAAABXRUJQVlA4IMAAAACQBQCdASogABkAPu1kpU4ppaMiMBgMATAdiUAU4o9myqAut1Ro2TNpUrz0rKRLR0f7hQnNcAD++6sy+NG/LX3BKtYB1uDcwddlyPoe112qHKNKJQ1b+n6sDAbJmNhlBwmvlVNqkeTzlHDCsKYtcQxLnQfTbQK34sSj9PXclzyp5qDzYEXcMdcVeIKvIVeaCSNPKfR9e7j9Sqmb3vRsrtWlX4b7VFBLasnGBnZG1nZlceVBebqfAZDfQrpK0pWAAAA=",
};

type Option = { value: string; icon?: LucideIcon };

// The values are saved with the account, so keep the wording when changing the icons.
const SELL_OPTIONS: Option[] = [
  { value: "Fashion & clothing", icon: Shirt },
  { value: "Electronics accessories", icon: Headphones },
  { value: "Home & kitchen", icon: CookingPot },
  { value: "Beauty & personal care", icon: Sparkles },
  { value: "Kids & toys", icon: ToyBrick },
  { value: "Other", icon: Package },
];
const WHERE_OPTIONS: Option[] = [
  { value: "Instagram / TikTok", icon: Smartphone },
  { value: "Daraz", icon: ShoppingBag },
  { value: "Physical retail shop", icon: Store },
  { value: "Facebook Marketplace", icon: Users },
  { value: "WhatsApp customers", icon: MessageCircle },
  { value: "Other", icon: Package },
];
const VOLUME_OPTIONS: Option[] = [
  { value: "Under Rs 20,000" },
  { value: "Rs 20,000 – 1,00,000" },
  { value: "Rs 1,00,000 – 5,00,000" },
  { value: "Rs 5,00,000+" },
];
const HEARD_OPTIONS = ["Instagram", "TikTok", "WhatsApp forward", "Friend or colleague", "Google search", "Other"];

type RegisterForm = {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  whatsapp: string;
  city: string;
  businessName: string;
  sellsWhat: string[];
  sellsWhere: string[];
  monthlyVolume: string;
  heardFrom: string;
};
type Errors = Partial<Record<keyof RegisterForm, ReactNode>>;

const STEPS: { label: string; title: string; fields: (keyof RegisterForm)[] }[] = [
  { label: "You", title: "Tell us who you are", fields: ["name", "city", "whatsapp"] },
  { label: "Shop", title: "Tell us about your shop", fields: ["businessName", "monthlyVolume"] },
  { label: "Products", title: "What do you sell, and where?", fields: ["sellsWhat", "sellsWhere"] },
  { label: "Account", title: "Choose your email and password", fields: ["email", "password", "confirmPassword"] },
];

function findErrors(form: RegisterForm): Errors {
  const e: Errors = {};
  const email = form.email.trim();
  if (!email) e.email = "Enter your email";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email";

  if (!form.password) e.password = "Choose a password";
  else if (form.password.length < 6) e.password = "Use at least 6 characters";
  if (form.password !== form.confirmPassword) e.confirmPassword = "The passwords don't match";

  if (!form.name.trim()) e.name = "Enter your name";
  if (!form.city) e.city = "Choose your city";
  if (!form.whatsapp.trim()) e.whatsapp = "Enter your WhatsApp number";
  else if (form.whatsapp.replace(/\D/g, "").length < 10) e.whatsapp = "Enter a valid mobile number";

  if (!form.businessName.trim()) e.businessName = "Enter your shop or business name";
  if (!form.monthlyVolume) e.monthlyVolume = "Choose one";
  if (form.sellsWhat.length === 0) e.sellsWhat = "Choose at least one";
  if (form.sellsWhere.length === 0) e.sellsWhere = "Choose at least one";
  return e;
}

const inputClass = (error?: ReactNode) =>
  cn(
    "h-12 w-full rounded-xl border bg-white px-4 text-base text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-primary focus:ring-4 focus:ring-primary/15",
    error ? "border-danger" : "border-neutral-300 hover:border-neutral-400",
  );

export default function Apply() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState(false);
  const [form, setForm] = useState<RegisterForm>({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    whatsapp: "",
    city: "",
    businessName: "",
    sellsWhat: [],
    sellsWhere: [],
    monthlyVolume: "",
    heardFrom: "",
  });
  const formRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);

  const submitMutation = useMutation({
    mutationFn: () =>
      registerMember({
        email: form.email.trim(),
        password: form.password,
        name: form.name.trim(),
        whatsapp: form.whatsapp.replace(/\D/g, ""),
        city: form.city,
        business_name: form.businessName.trim(),
        sells_what: form.sellsWhat,
        sells_where: form.sellsWhere,
        monthly_volume: form.monthlyVolume,
        heard_from: form.heardFrom.trim(),
      }),
    onSuccess: async result => {
      track("signed_up", { needs_email_confirmation: result.flow === "awaiting_email_confirmation" });
      void queryClient.invalidateQueries({ queryKey: ["membership-applications"] });
      if (result.flow === "awaiting_email_confirmation") {
        setConfirmEmail(true);
        return;
      }
      await refreshAuth();
      toast.success("You're in! Opening your dashboard…");
      router.replace("/dashboard");
    },
    onError: (e: Error) => {
      if (/already (been )?registered|already exists/i.test(e.message)) {
        setErrors({
          email: (
            <>
              This email already has an account.{" "}
              <Link href="/login" className="font-bold underline underline-offset-2">
                Sign in instead
              </Link>
            </>
          ),
        });
        formRef.current?.querySelector<HTMLElement>("#su-email")?.focus();
      } else {
        setFailure(e.message || "Could not create your account. Try again, or ask us in the support chat.");
      }
    },
  });

  const goTo = (next: number) => {
    moved.current = true;
    setFailure("");
    setStep(next);
  };

  // Keeps what was typed or autofilled on a slow connection, before this form started working.
  useEffect(() => {
    const typed: Partial<RegisterForm> = {};
    for (const field of ["name", "city", "whatsapp"] as const) {
      const value = formRef.current?.querySelector<HTMLInputElement>(`#su-${field}`)?.value;
      if (value) typed[field] = value;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the page once, when the form starts
    setForm(prev => ({ ...prev, ...typed }));
    setReady(true);
  }, []);

  // Each new step starts at its first box, or at its title when it has none to type in.
  useEffect(() => {
    if (!moved.current) return;
    const form = formRef.current;
    (form?.querySelector("input") ?? form?.querySelector("h2"))?.focus();
  }, [step]);

  const update = <K extends keyof RegisterForm>(field: K, value: RegisterForm[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };
  const toggle = (field: "sellsWhat" | "sellsWhere", value: string) =>
    update(field, form[field].includes(value) ? form[field].filter(v => v !== value) : [...form[field], value]);

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submitMutation.isPending) return;
    const found = findErrors(form);
    const wrong = STEPS[step].fields.filter(field => found[field]);
    if (wrong.length) {
      setErrors(Object.fromEntries(wrong.map(field => [field, found[field]])));
      formRef.current?.querySelector<HTMLElement>(`#su-${wrong[0]}`)?.focus();
      return;
    }
    if (step < STEPS.length - 1) {
      goTo(step + 1);
      return;
    }
    // Every step was checked on the way here, unless an earlier one was emptied after going back.
    const incomplete = STEPS.findIndex(s => s.fields.some(field => found[field]));
    if (incomplete >= 0) {
      setErrors(found);
      goTo(incomplete);
      return;
    }
    setFailure("");
    submitMutation.mutate();
  };

  const last = step === STEPS.length - 1;

  return (
    <section className="min-h-[calc(100svh-65px)] bg-[hsl(24_100%_98%)] lg:grid lg:content-center">
      <div className="mx-auto grid w-full max-w-[1400px] gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:min-h-[min(calc(100svh-65px),720px)] lg:grid-cols-12 lg:gap-10 lg:py-6">
        <div className="flex flex-col lg:col-span-5">
          <h1 className="font-heading text-[32px] font-bold leading-[1.1] tracking-tight text-neutral-950 sm:text-4xl xl:text-[42px]">
            Create your <Underlined>free account</Underlined>
          </h1>
          <p className="mt-4 text-balance text-[15px] text-neutral-700 sm:text-base md:text-lg">
            Importer prices, from {MIN_ORDER_QTY} pieces. Takes about a minute.
          </p>
          <div className="relative mt-6 hidden flex-1 overflow-hidden rounded-2xl border-[1.5px] border-primary/60 shadow-[0_20px_45px_-20px_hsl(24_60%_25%/0.45)] lg:block">
            <Photo files={DESK} eager sizes="(min-width: 1024px) 40vw, 1px" alt="An online seller's desk with orders and parcels to pack" />
            <ShopCard form={form} />
          </div>
        </div>

        <div className={cn(CARD, "flex flex-col p-5 sm:p-7 lg:col-span-7")}>
          {confirmEmail ? (
            <ConfirmEmail email={form.email.trim()} />
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
              <Progress step={step} onBack={goTo} />

              <div key={step} className="tour-in my-auto py-4 sm:py-6 lg:py-4">
                <h2 tabIndex={-1} className="scroll-mt-32 font-heading text-2xl font-bold tracking-tight text-neutral-950 outline-none">
                  {STEPS[step].title}
                </h2>

                {failure && (
                  <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                    <AlertCircle size={18} className="mt-px shrink-0" aria-hidden />
                    {failure}
                  </div>
                )}

                <div className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                  {step === 0 && (
                    <>
                      <Field id="name" label="Full name" error={errors.name}>
                        <input
                          id="su-name"
                          autoComplete="name"
                          value={form.name}
                          onChange={e => update("name", e.target.value)}
                          placeholder="Ahmad Khan"
                          aria-invalid={!!errors.name}
                          aria-describedby="su-name-error"
                          className={inputClass(errors.name)}
                        />
                      </Field>
                      <Field id="city" label="City" error={errors.city}>
                        <CityCombobox
                          id="su-city"
                          value={form.city}
                          onChange={city => update("city", city)}
                          aria-invalid={!!errors.city}
                          className={inputClass(errors.city)}
                        />
                      </Field>
                      <Field id="whatsapp" label="WhatsApp number" error={errors.whatsapp} wide>
                        <div className="relative">
                          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center border-r border-neutral-300 px-4 font-semibold text-neutral-600">
                            +92
                          </span>
                          <input
                            id="su-whatsapp"
                            type="tel"
                            autoComplete="tel-national"
                            value={form.whatsapp}
                            onChange={e => update("whatsapp", e.target.value)}
                            placeholder="300 1234567"
                            aria-invalid={!!errors.whatsapp}
                            aria-describedby="su-whatsapp-error"
                            className={cn(inputClass(errors.whatsapp), "pl-[76px]")}
                          />
                        </div>
                        <p className="mt-1.5 text-sm text-neutral-600">We send your order tracking here.</p>
                      </Field>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <Field id="businessName" label="Shop or business name" error={errors.businessName}>
                        <input
                          id="su-businessName"
                          autoComplete="organization"
                          value={form.businessName}
                          onChange={e => update("businessName", e.target.value)}
                          placeholder="Style Hub PK"
                          aria-invalid={!!errors.businessName}
                          aria-describedby="su-businessName-error"
                          className={inputClass(errors.businessName)}
                        />
                      </Field>
                      <Field id="heardFrom" label="How did you hear about us?" optional>
                        <select
                          id="su-heardFrom"
                          value={form.heardFrom}
                          onChange={e => update("heardFrom", e.target.value)}
                          className={inputClass()}
                        >
                          <option value="">Choose one</option>
                          {HEARD_OPTIONS.map(h => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Choices
                        id="monthlyVolume"
                        label="How much do you expect to order each month?"
                        options={VOLUME_OPTIONS}
                        picked={[form.monthlyVolume]}
                        onPick={value => update("monthlyVolume", value)}
                        error={errors.monthlyVolume}
                      />
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <Choices
                        id="sellsWhat"
                        label="What you sell"
                        options={SELL_OPTIONS}
                        picked={form.sellsWhat}
                        onPick={value => toggle("sellsWhat", value)}
                        error={errors.sellsWhat}
                      />
                      <Choices
                        id="sellsWhere"
                        label="Where you sell"
                        options={WHERE_OPTIONS}
                        picked={form.sellsWhere}
                        onPick={value => toggle("sellsWhere", value)}
                        error={errors.sellsWhere}
                      />
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <Field id="email" label="Email" error={errors.email} wide>
                        <input
                          id="su-email"
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={e => update("email", e.target.value)}
                          placeholder="you@example.com"
                          aria-invalid={!!errors.email}
                          aria-describedby="su-email-error"
                          className={inputClass(errors.email)}
                        />
                      </Field>
                      <Field id="password" label="Password" error={errors.password}>
                        <div className="relative">
                          <input
                            id="su-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={form.password}
                            onChange={e => update("password", e.target.value)}
                            placeholder="At least 6 characters"
                            aria-invalid={!!errors.password}
                            aria-describedby="su-password-error"
                            className={cn(inputClass(errors.password), "pr-12")}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                            className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800"
                          >
                            {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                          </button>
                        </div>
                      </Field>
                      <Field id="confirmPassword" label="Repeat password" error={errors.confirmPassword}>
                        <input
                          id="su-confirmPassword"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={form.confirmPassword}
                          onChange={e => update("confirmPassword", e.target.value)}
                          placeholder="Type it again"
                          aria-invalid={!!errors.confirmPassword}
                          aria-describedby="su-confirmPassword-error"
                          className={inputClass(errors.confirmPassword)}
                        />
                      </Field>
                    </>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => goTo(step - 1)}
                    disabled={submitMutation.isPending}
                    className="inline-flex h-[52px] items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 font-heading text-[15px] font-bold text-neutral-950 transition-colors hover:border-primary hover:text-primary disabled:opacity-60 sm:px-7"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Back
                  </button>
                )}
                {/* Off until the form works: a click before that would reload the page and lose the text. */}
                <button
                  type="submit"
                  disabled={!ready || submitMutation.isPending}
                  className={cn(PRIMARY_BUTTON, "group flex-1", submitMutation.isPending && "opacity-70")}
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                      Creating your account…
                    </>
                  ) : (
                    <>
                      {last ? "Create account" : "Continue"}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </>
                  )}
                </button>
              </div>
              <p className="mt-4 text-center text-sm text-neutral-600">
                {last ? (
                  <>
                    By creating an account you agree to our{" "}
                    <Link href="/terms" target="_blank" className={TEXT_LINK}>
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" target="_blank" className={TEXT_LINK}>
                      Privacy Policy
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <Link href="/login" className={TEXT_LINK}>
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The four steps as a chain: circles joined by a line that fills up to the current one.
 * Finished steps can be opened again. Names sit under the circles on phones, beside them elsewhere.
 */
function Progress({ step, onBack }: { step: number; onBack: (step: number) => void }) {
  return (
    <ol className="flex">
      {STEPS.map((s, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li
            key={s.label}
            aria-current={current ? "step" : undefined}
            className="relative flex-1 sm:flex sm:items-center sm:last:flex-none"
          >
            <button
              type="button"
              onClick={() => onBack(i)}
              disabled={!done}
              className={cn(
                "mx-auto flex flex-col items-center gap-1.5 text-[13px] font-bold sm:mx-0 sm:flex-row sm:gap-2.5 sm:text-[15px]",
                done || current ? "text-neutral-950" : "text-neutral-500",
                done && "hover:text-primary",
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-sm transition-colors duration-300 sm:h-9 sm:w-9",
                  done && "border-primary bg-primary text-white",
                  current && "border-primary bg-white ring-4 ring-primary/20",
                  !done && !current && "border-neutral-300 bg-white",
                )}
              >
                {done ? <Check className="tour-pop h-[18px] w-[18px]" strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              {s.label}
              {done && <span className="sr-only">, done</span>}
            </button>
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className="absolute left-[calc(50%+22px)] right-[calc(-50%+22px)] top-[14.5px] h-[3px] overflow-hidden rounded-full bg-orange-100 sm:static sm:mx-3 sm:flex-1"
              >
                {done && <span className="tour-fill-x block h-full rounded-full bg-primary" />}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ErrorText({ id, error }: { id: string; error?: ReactNode }) {
  return (
    <p id={`su-${id}-error`} role="alert" className={cn("text-sm text-danger", error && "mt-1.5")}>
      {error}
    </p>
  );
}

function Field({
  id,
  label,
  error,
  optional,
  wide,
  children,
}: {
  id: keyof RegisterForm;
  label: string;
  error?: ReactNode;
  optional?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", wide && "sm:col-span-2")}>
      <label htmlFor={`su-${id}`} className="mb-1.5 block text-[15px] font-semibold text-neutral-800">
        {label}
        {optional && <span className="font-normal text-neutral-500"> (optional)</span>}
      </label>
      {children}
      <ErrorText id={id} error={error} />
    </div>
  );
}

function Choices({
  id,
  label,
  options,
  picked,
  onPick,
  error,
}: {
  id: keyof RegisterForm;
  label: string;
  options: Option[];
  picked: string[];
  onPick: (value: string) => void;
  error?: ReactNode;
}) {
  return (
    <div id={`su-${id}`} role="group" tabIndex={-1} aria-labelledby={`su-${id}-label`} className="outline-none sm:col-span-2">
      <p id={`su-${id}-label`} className="mb-2 text-[15px] font-semibold text-neutral-800">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, icon: Icon }) => {
          const on = picked.includes(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(value)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border-[1.5px] px-3.5 text-sm font-semibold transition-colors",
                on
                  ? "border-primary bg-[hsl(24_100%_93%)] text-neutral-950"
                  : "border-neutral-300 bg-white text-neutral-700 hover:border-primary",
              )}
            >
              {on ? (
                <Check className="tour-pop h-4 w-4 text-primary" strokeWidth={3} aria-hidden />
              ) : (
                Icon && <Icon className="h-4 w-4 text-neutral-500" aria-hidden />
              )}
              {value}
            </button>
          );
        })}
      </div>
      <ErrorText id={id} error={error} />
    </div>
  );
}

/** The visitor's shop, filling in over the photo as they type. It only repeats the form. */
function ShopCard({ form }: { form: RegisterForm }) {
  const shop = form.businessName.trim();
  const name = form.name.trim();
  const sells = form.sellsWhat.filter(v => v !== "Other");

  return (
    <div aria-hidden className="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]">
      <div className="ph-no-capture flex items-center gap-3.5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary font-heading text-xl font-bold uppercase text-white">
          {shop || name ? (shop || name)[0] : <Store className="h-6 w-6" />}
        </span>
        <div className="min-w-0">
          <p className={cn("truncate font-heading text-lg font-bold leading-snug", shop ? "text-neutral-950" : "text-neutral-500")}>
            {shop || "Your shop"}
          </p>
          <p className="truncate text-sm text-neutral-600">
            {name || "Your name"} · {form.city.trim() || "Your city"}
          </p>
        </div>
      </div>
      {sells.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5 border-t border-orange-100 pt-3">
          {sells.map(v => (
            <li key={v} className="tour-pop rounded-full bg-[hsl(24_100%_93%)] px-2.5 py-1 text-xs font-semibold text-neutral-800">
              {v}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ConfirmEmail({ email }: { email: string }) {
  return (
    <div role="status" className="my-auto py-10 text-center">
      <span className="tour-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-600 text-white">
        <MailCheck className="h-8 w-8" aria-hidden />
      </span>
      <h2 className="mt-6 font-heading text-2xl font-bold tracking-tight text-neutral-950">Check your email</h2>
      <p className="mx-auto mt-2 max-w-md text-balance leading-relaxed text-neutral-700">
        We sent a link to <strong className="ph-no-capture break-words text-neutral-950">{email}</strong>. Open it to confirm your account, then sign in.
      </p>
      <Link href="/login" className={cn(PRIMARY_BUTTON, "mt-7")}>
        Go to sign in
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
