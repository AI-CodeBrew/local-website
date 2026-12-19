namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_SUPABASE_URL: string;
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: string;
    /** Must match Supabase Auth admin user; used client-side for routing checks only. */
    NEXT_PUBLIC_ADMIN_EMAIL?: string;
    /** Flask backend base URL — all data/file operations go through it. */
    NEXT_PUBLIC_BACKEND_URL?: string;
    /** Crisp live chat website ID (public). */
    NEXT_PUBLIC_CRISP_WEBSITE_ID?: string;
    /** PostHog project API key (public, starts with phc_). Without it nothing is tracked. */
    NEXT_PUBLIC_POSTHOG_KEY?: string;
  }
}

interface Window {
  /** Crisp command queue, created by the snippet in the root layout. */
  $crisp?: unknown;
  CRISP_WEBSITE_ID?: string;
  /** Crisp files that failed to download, noted by the snippet in the root layout. */
  crispFailed?: Element[];
}
