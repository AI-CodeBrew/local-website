/** Public business details shown on the website (aligned with fynktech.com). */
export const COMPANY = {
  name: "The Local Baba",
  legalName: "The Local Baba",
  email: "umer@fynktech.com",
  supportEmail: "team@fynktech.com",
  /** Display format */
  phoneDisplay: "+92 305 8877785",
  /** Digits only for tel: / wa.me */
  phoneE164: "923058877785",
  whatsappUrl: "https://wa.me/923058877785",
  telUrl: "tel:+923058877785",
  headOffice: "206-CCA2-6C Phase 6 DHA, Lahore 54792, Pakistan",
  karachi: "Shop No 217, Capital Society Scheme 33, Karachi",
} as const;

export const POLICY_LINKS = [
  { label: "Return Policy", href: "/return-policy" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "FAQs", href: "/faqs" },
] as const;
