import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { Download, Search, X, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { fetchMembershipApplications } from "@/lib/supabase/applicationsApi";
import type { Application } from "@/data/mockData";

type SearchField = "name" | "email" | "whatsapp" | "city" | "businessName";

const SEARCH_FIELDS: { value: SearchField; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "Phone" },
  { value: "city", label: "City" },
  { value: "businessName", label: "Business" },
];

function fieldValue(m: Application, field: SearchField): string {
  if (field === "whatsapp") return m.whatsapp ? `+92${m.whatsapp}` : "";
  return m[field] || "";
}

function formatJoined(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "—";
  }
}

type PeriodMode = "all" | "week" | "month" | "custom";

const PERIOD_OPTIONS: { value: PeriodMode; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "custom", label: "Custom range" },
];

/** Monday-start week. */
function startOfWeek(d: Date) {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = date.getDay();
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
  return date;
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export default function AdminMembersPage() {
  const { data: apps = [], isLoading, error } = useQuery({
    queryKey: ["membership-applications"],
    queryFn: fetchMembershipApplications,
    staleTime: 15_000,
  });

  useEffect(() => {
    if (error) toast.error((error as Error).message || "Failed to load members");
  }, [error]);

  const approved = apps.filter(a => a.status === "approved");

  const [searchField, setSearchField] = useState<SearchField>("name");
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) return approved;
    return approved.filter(m => fieldValue(m, searchField).toLowerCase().includes(q));
  }, [approved, searchField, q]);

  const suggestions = q ? filtered.slice(0, 8) : [];

  const [periodMode, setPeriodMode] = useState<PeriodMode>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const periodRange = useMemo((): { start: Date | null; end: Date | null } => {
    const now = new Date();
    if (periodMode === "week") return { start: startOfWeek(now), end: now };
    if (periodMode === "month") return { start: startOfMonth(now), end: now };
    if (periodMode === "custom") {
      return {
        start: customFrom ? new Date(`${customFrom}T00:00:00`) : null,
        end: customTo ? new Date(`${customTo}T23:59:59`) : null,
      };
    }
    return { start: null, end: null };
  }, [periodMode, customFrom, customTo]);

  const periodFiltered = useMemo(() => {
    const { start, end } = periodRange;
    if (!start && !end) return filtered;
    return filtered.filter(m => {
      const joined = new Date(m.appliedAt);
      if (start && joined < start) return false;
      if (end && joined > end) return false;
      return true;
    });
  }, [filtered, periodRange]);

  const downloadCSV = () => {
    if (approved.length === 0) {
      toast.error("No member data to download");
      return;
    }

    // Define headers
    const headers = ["Name", "Email", "WhatsApp", "City", "Business Name", "Joined Date", "Status"];

    // Map data rows
    const rows = approved.map(m => [
      m.name || "",
      m.email || "",
      m.whatsapp ? `+92${m.whatsapp}` : "",
      m.city || "",
      m.businessName || "",
      formatJoined(m.appliedAt),
      "active"
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map(row =>
        row.map(val => {
          // Escape quotes and wrap in quotes if contains comma, quote, or newline
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(",")
      )
    ].join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `local_baba_members_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("CSV file downloaded successfully!");
  };

  return (
    <AdminLayout>
      <div className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-2xl">Members</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Members who completed registration (auto-approved). Order totals will appear here when orders are connected to members.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Button
              onClick={downloadCSV}
              variant="outline"
              size="sm"
              className="gap-2 border-primary/20 hover:border-primary hover:text-primary transition-all duration-200"
              disabled={approved.length === 0}
            >
              <Download size={16} />
              Download CSV
            </Button>
            <Link href="/admin/applications" className="text-sm font-medium text-primary hover:underline">
              Review applications →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-card border border-border bg-card p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Users size={20} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total members</p>
              <p className="font-heading font-bold text-xl">Total member : {approved.length.toLocaleString()}</p>
            </div>
          </div>

          <div className="rounded-card border border-border bg-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">Members joined —</p>
              <select
                value={periodMode}
                onChange={e => setPeriodMode(e.target.value as PeriodMode)}
                className="h-8 rounded-md border border-border bg-background px-2 text-xs"
                aria-label="Count members joined in period"
              >
                {PERIOD_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {periodMode === "custom" && (
              <div className="flex items-center gap-2 text-xs">
                <input
                  type="date"
                  value={customFrom}
                  onChange={e => setCustomFrom(e.target.value)}
                  className="h-8 rounded-md border border-border bg-background px-2"
                  aria-label="From date"
                />
                <span className="text-muted-foreground">to</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={e => setCustomTo(e.target.value)}
                  className="h-8 rounded-md border border-border bg-background px-2"
                  aria-label="To date"
                />
              </div>
            )}

            <p className="font-heading font-bold text-xl">{periodFiltered.length.toLocaleString()}</p>
          </div>
        </div>

        <div ref={searchBoxRef} className="relative max-w-lg flex gap-2">
          <select
            value={searchField}
            onChange={e => {
              setSearchField(e.target.value as SearchField);
              setDropdownOpen(true);
            }}
            className="h-9 rounded-md border border-border bg-card px-2 text-sm shrink-0"
            aria-label="Search field"
          >
            {SEARCH_FIELDS.map(f => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              placeholder={`Search by ${SEARCH_FIELDS.find(f => f.value === searchField)?.label.toLowerCase()}…`}
              className="pl-9 pr-9"
              aria-label={`Search members by ${searchField}`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDropdownOpen(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}

            {dropdownOpen && query && (
              <div className="absolute z-20 mt-1 w-full rounded-md border border-border bg-card shadow-lg max-h-72 overflow-y-auto">
                {suggestions.length === 0 ? (
                  <p className="p-3 text-sm text-muted-foreground">No members match “{query.trim()}”.</p>
                ) : (
                  suggestions.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setQuery(fieldValue(m, searchField));
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-muted/60 border-b border-border last:border-0"
                    >
                      <span className="font-medium">{m.name}</span>
                      <span className="text-muted-foreground"> · {fieldValue(m, searchField) || "—"}</span>
                    </button>
                  ))
                )}
                {filtered.length > suggestions.length && (
                  <p className="px-3 py-1.5 text-xs text-muted-foreground border-t border-border">
                    +{filtered.length - suggestions.length} more match{filtered.length - suggestions.length !== 1 ? "es" : ""} below
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading members…</p>
        ) : (
          <div className="bg-card rounded-card border border-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Email</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">WhatsApp</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">City</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Business</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Joined</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {approved.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No members yet. New sellers appear here after they{" "}
                      <Link href="/apply" className="text-primary underline">
                        register
                      </Link>
                      .
                    </td>
                  </tr>
                ) : periodFiltered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      {query.trim()
                        ? `No members match “${query.trim()}” in the selected period.`
                        : "No members joined in the selected period."}
                    </td>
                  </tr>
                ) : (
                  periodFiltered.map(m => (
                    <tr key={m.id} className="border-b border-border last:border-0">
                      <td className="p-3 font-medium">{m.name}</td>
                      <td className="p-3 text-muted-foreground hidden lg:table-cell max-w-[220px] truncate">
                        {m.email || "—"}
                      </td>
                      <td className="p-3 font-mono text-muted-foreground hidden md:table-cell">+92{m.whatsapp}</td>
                      <td className="p-3">{m.city}</td>
                      <td className="p-3 text-muted-foreground hidden md:table-cell max-w-[200px] truncate">
                        {m.businessName}
                      </td>
                      <td className="p-3 text-muted-foreground hidden lg:table-cell">{formatJoined(m.appliedAt)}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-pill text-xs bg-success/10 text-success">active</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
