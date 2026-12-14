"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** The one place the payment bank account is written down: change it here. */
export const BANK_DETAILS = {
  bankName: "UBL",
  bankFullName: "United Bank Limited",
  accountTitle: "FYNK TECH",
  accountNumber: "0673388681734",
  iban: "PK59UNIL0109000388681734",
  logo: "/banks/ubl-logo.png",
} as const;

/** "PK59UNIL0109…" -> "PK59 UNIL 0109 …" for reading; copying keeps it unspaced. */
const groupIban = (iban: string) => iban.replace(/(.{4})(?=.)/g, "$1 ");

/** Plain-text version for "Copy all details" buttons. */
export const bankDetailsText = () =>
  `Bank: ${BANK_DETAILS.bankFullName} (${BANK_DETAILS.bankName})\n` +
  `Account Title: ${BANK_DETAILS.accountTitle}\n` +
  `Account #: ${BANK_DETAILS.accountNumber}\n` +
  `IBAN: ${BANK_DETAILS.iban}`;

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="p-1 -m-1 rounded text-primary hover:text-accent-hover transition-colors shrink-0"
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? "Copied!" : `Copy ${label}`}
    >
      {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
    </button>
  );
}

/** UBL logo + account title, account number and IBAN, each number copyable. */
export function BankDetailsCard({ className = "" }: { className?: string }) {
  const rows = [
    { label: "Account Title", value: BANK_DETAILS.accountTitle },
    { label: "Account #", value: BANK_DETAILS.accountNumber, copy: BANK_DETAILS.accountNumber, mono: true },
    { label: "IBAN", value: groupIban(BANK_DETAILS.iban), copy: BANK_DETAILS.iban, mono: true },
  ];

  return (
    <div className={`rounded-lg border border-border bg-card text-sm overflow-hidden ${className}`}>
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/40">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo from /public */}
        <img src={BANK_DETAILS.logo} alt={`${BANK_DETAILS.bankFullName} logo`} className="h-10 w-auto shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold text-foreground leading-tight">{BANK_DETAILS.bankFullName}</p>
          <p className="text-xs text-muted-foreground">Direct bank transfer</p>
        </div>
      </div>
      <dl className="px-4 py-3 space-y-2">
        {rows.map(r => (
          <div key={r.label} className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground shrink-0">{r.label}</dt>
            <dd className="flex items-center gap-2 min-w-0">
              {/* Wraps only at the spaces between IBAN groups, never inside a group. */}
              <strong className={`text-foreground text-right ${r.mono ? "font-mono tracking-tight text-xs sm:text-sm" : ""}`}>{r.value}</strong>
              {r.copy && <CopyButton value={r.copy} label={r.label} />}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
