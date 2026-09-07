"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Search,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  RotateCw,
  UserCheck,
  Mail,
  HelpCircle,
  Sparkles,
  AlertCircle,
  MessageSquare,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  searchCustomerIssues,
  resetCustomerPassword,
  CustomerIssueUser,
} from "@/lib/api/customerIssuesApi";

function generateSecurePassword(): string {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let pass = "";
  for (let i = 0; i < 8; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `LB@${pass}`;
}

export default function AdminCustomerIssuesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerIssueUser | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastResetInfo, setLastResetInfo] = useState<{
    customer: CustomerIssueUser;
    password: string;
  } | null>(null);

  // Fetch / Search customers
  const {
    data: searchData,
    isLoading: isSearching,
    refetch,
  } = useQuery({
    queryKey: ["customer-issues-search", searchQuery],
    queryFn: () => searchCustomerIssues(searchQuery),
    staleTime: 5000,
  });

  const customersList = searchData?.customers || [];

  // Password reset mutation
  const resetMutation = useMutation({
    mutationFn: (params: { email: string; newPassword: string; userId?: string }) =>
      resetCustomerPassword(params),
    onSuccess: (data) => {
      if (data.success && data.customer && data.newPassword) {
        toast.success(data.message || "Password successfully reset!");
        setLastResetInfo({
          customer: data.customer,
          password: data.newPassword,
        });
        // Auto-select the updated customer info
        setSelectedCustomer(data.customer);
        refetch();
      } else {
        toast.error(data.error || "Failed to reset password.");
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || "An error occurred while resetting password.");
    },
  });

  const handleSelectCustomer = (customer: CustomerIssueUser) => {
    setSelectedCustomer(customer);
    setEmailInput(customer.email || "");
    setNewPassword(generateSecurePassword());
    setShowPassword(true);
    setLastResetInfo(null);
  };

  const handleGeneratePassword = () => {
    setNewPassword(generateSecurePassword());
    setShowPassword(true);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = emailInput.trim();
    if (!targetEmail) {
      toast.error("Please provide the customer's Gmail or email address.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    resetMutation.mutate({
      email: targetEmail,
      newPassword: newPassword.trim(),
      userId: selectedCustomer?.authUserId || selectedCustomer?.id,
    });
  };

  const constructManualMessage = (name: string, email: string, pass: string): string => {
    const loginUrl = typeof window !== "undefined" ? `${window.location.origin}/login` : "https://thelocalbaba.com/login";
    return `Salam ${name || "Dear Customer"},\n\nYour password for TheLocalBaba has been reset:\n\nEmail: ${email}\nNew Password: ${pass}\n\nLogin here: ${loginUrl}\n\nThank you!`;
  };

  const handleCopyCredentials = () => {
    if (!lastResetInfo) return;
    const msg = constructManualMessage(
      lastResetInfo.customer.name,
      lastResetInfo.customer.email,
      lastResetInfo.password
    );
    navigator.clipboard.writeText(msg);
    setCopied(true);
    toast.success("Credentials copied! You can now paste and send to customer on WhatsApp.");
    setTimeout(() => setCopied(false), 3500);
  };

  return (
    <AdminLayout>
      <div className="p-6 md:p-8 space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-primary/10 text-primary">
              <HelpCircle size={22} />
            </span>
            <h1 className="font-heading font-bold text-2xl">Customer Issues & Password Reset</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Reset customer passwords with their Gmail address. Copy the new credentials with 1 click and send manually to the customer on WhatsApp.
          </p>
        </div>

        {/* Top Reset Form & Details Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Action Form (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-card rounded-card border border-border p-6 shadow-sm">
              <h2 className="font-heading font-semibold text-lg flex items-center gap-2 mb-4">
                <KeyRound size={18} className="text-primary" />
                Reset Customer Password
              </h2>

              <form onSubmit={handleResetSubmit} className="space-y-4">
                {/* Customer Email Input */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                    Customer Gmail / Email <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} />
                    <Input
                      type="email"
                      required
                      placeholder="e.g. customer@gmail.com"
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (selectedCustomer && selectedCustomer.email !== e.target.value) {
                          setSelectedCustomer(null);
                        }
                      }}
                      className="pl-9 bg-background"
                    />
                  </div>
                </div>

                {/* New Password & Generator */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      New Password <span className="text-destructive">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
                    >
                      <Sparkles size={13} />
                      Generate Random Password
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Enter new password or click generate"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pr-20 font-mono bg-background"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-2 flex items-center gap-3">
                  <Button
                    type="submit"
                    disabled={resetMutation.isPending || !emailInput.trim() || !newPassword.trim()}
                    className="gap-2 bg-primary text-primary-foreground font-semibold px-6 shadow"
                  >
                    {resetMutation.isPending ? (
                      <>
                        <RotateCw size={16} className="animate-spin" />
                        Resetting Password…
                      </>
                    ) : (
                      <>
                        <KeyRound size={16} />
                        Update & Save Password
                      </>
                    )}
                  </Button>

                  {(emailInput || newPassword || selectedCustomer) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEmailInput("");
                        setNewPassword("");
                        setSelectedCustomer(null);
                        setLastResetInfo(null);
                      }}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </form>
            </div>

            {/* Success Box with Copy Button for manual WhatsApp sending */}
            {lastResetInfo && (
              <div className="bg-success/5 border border-success/30 rounded-card p-6 space-y-4 animate-fade-in-up">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-success font-semibold">
                    <UserCheck size={20} />
                    <span>Password successfully updated for {lastResetInfo.customer.name || lastResetInfo.customer.email}!</span>
                  </div>
                </div>

                <div className="bg-background border border-border rounded-lg p-4 font-mono text-sm space-y-2">
                  <div className="flex justify-between items-center text-xs text-muted-foreground pb-2 border-b border-border/50">
                    <span className="font-sans font-semibold">New Login Credentials</span>
                    <span className="text-success font-sans font-medium">Ready to copy & send</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span className="font-semibold text-foreground">{lastResetInfo.customer.email}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">New Password:</span>{" "}
                    <span className="font-bold text-primary text-base">{lastResetInfo.password}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Login Link:</span>{" "}
                    <span className="text-xs text-muted-foreground">https://thelocalbaba.com/login</span>
                  </div>
                </div>

                <div>
                  <Button
                    onClick={handleCopyCredentials}
                    size="lg"
                    className="w-full gap-2 bg-primary text-primary-foreground font-semibold shadow hover:opacity-90 transition-all"
                  >
                    {copied ? <Check size={18} className="text-white" /> : <Copy size={18} />}
                    {copied ? "Copied to Clipboard!" : "Copy Credentials (Paste & Send to Customer on WhatsApp)"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Customer Info Card / Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-card rounded-card border border-border p-6 shadow-sm h-full flex flex-col">
              <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2">
                <UserCheck size={17} className="text-primary" />
                Customer Details Preview
              </h3>

              {selectedCustomer ? (
                <div className="space-y-4 flex-1">
                  <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-2.5 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Customer Name</p>
                      <p className="font-medium text-base text-foreground mt-0.5">{selectedCustomer.name || "N/A"}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Email Address</p>
                      <p className="font-mono text-xs text-foreground mt-0.5">{selectedCustomer.email || "—"}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-semibold">WhatsApp Number</p>
                        <p className="font-mono text-xs text-foreground mt-0.5">
                          {selectedCustomer.whatsapp ? `+92${selectedCustomer.whatsapp}` : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-semibold">City</p>
                        <p className="text-xs text-foreground mt-0.5">{selectedCustomer.city || "—"}</p>
                      </div>
                    </div>

                    {selectedCustomer.businessName && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-semibold">Business Name</p>
                        <p className="text-xs text-foreground mt-0.5">{selectedCustomer.businessName}</p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Account Status</span>
                      <span className="px-2 py-0.5 rounded-pill text-xs bg-success/10 text-success font-medium capitalize">
                        {selectedCustomer.status || "approved"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-lg text-muted-foreground">
                  <AlertCircle size={32} className="opacity-40 mb-2" />
                  <p className="text-sm font-medium">No Customer Selected</p>
                  <p className="text-xs mt-1 max-w-[240px]">
                    Type customer Gmail above or select from directory below to preview customer details.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Directory / Search Section */}
        <div className="bg-card rounded-card border border-border p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="font-heading font-semibold text-lg">Customer Directory & Quick Select</h2>
              <p className="text-xs text-muted-foreground">
                Search across registered members to quickly fill their Gmail and reset their password.
              </p>
            </div>

            <div className="w-full sm:w-72 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <Input
                placeholder="Search by Gmail, name, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-sm bg-background"
              />
            </div>
          </div>

          {isSearching ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <RotateCw className="inline-block animate-spin mr-2" size={16} />
              Loading customer directory…
            </div>
          ) : customersList.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              {searchQuery ? `No customer found matching "${searchQuery}".` : "No registered members found."}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left p-3 font-medium text-muted-foreground">Customer Name</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Gmail / Email</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">WhatsApp</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">City</th>
                    <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Business</th>
                    <th className="text-right p-3 font-medium text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {customersList.map((customer) => {
                    const isSelected = selectedCustomer?.id === customer.id || emailInput === customer.email;
                    return (
                      <tr
                        key={customer.id}
                        className={`border-b border-border last:border-0 transition-colors ${
                          isSelected ? "bg-primary/5 font-medium" : "hover:bg-muted/30"
                        }`}
                      >
                        <td className="p-3 font-medium">{customer.name || "—"}</td>
                        <td className="p-3 font-mono text-xs text-muted-foreground">{customer.email || "—"}</td>
                        <td className="p-3 font-mono text-xs text-muted-foreground hidden md:table-cell">
                          {customer.whatsapp ? `+92${customer.whatsapp}` : "—"}
                        </td>
                        <td className="p-3 text-xs hidden lg:table-cell">{customer.city || "—"}</td>
                        <td className="p-3 text-xs text-muted-foreground hidden lg:table-cell max-w-[150px] truncate">
                          {customer.businessName || "—"}
                        </td>
                        <td className="p-3 text-right">
                          <Button
                            size="sm"
                            variant={isSelected ? "default" : "outline"}
                            className="gap-1.5 h-8 text-xs font-semibold"
                            onClick={() => handleSelectCustomer(customer)}
                          >
                            <KeyRound size={13} />
                            Select & Reset
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
