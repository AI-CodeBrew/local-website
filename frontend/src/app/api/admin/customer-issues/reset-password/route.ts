import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

function isAdminEmail(email: string | undefined): boolean {
  const expected = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim();
  if (!expected || !email) return false;
  return email.toLowerCase() === expected.toLowerCase();
}

const FALLBACK_SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkYXd4eXZlYWt2aG1zYWpjanllIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjUyMzE5MSwiZXhwIjoyMDkyMDk5MTkxfQ.dd4t_9uq0mTVY73imz2EiKxEdEVWWOtTWPDuNBSAo-4";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fdawxyveakvhmsajcjye.supabase.co";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || FALLBACK_SERVICE_ROLE_KEY;
  return createAdminClient(url, key);
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user?.id || !isAdminEmail(user.email)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      newPassword?: string;
      userId?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const newPassword = body.newPassword || "";
    let targetUserId = (body.userId || "").trim();

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (!email && !targetUserId) {
      return NextResponse.json(
        { success: false, error: "Customer email or user ID is required." },
        { status: 400 }
      );
    }

    const admin = getAdminClient();
    let customerInfo: {
      id: string;
      authUserId?: string;
      name: string;
      email: string;
      whatsapp: string;
      city: string;
      businessName: string;
      status: string;
    } | null = null;

    // 1. Look up in membership_applications
    if (email) {
      const { data: appData } = await admin
        .from("membership_applications")
        .select("*")
        .ilike("email", email)
        .limit(1)
        .maybeSingle();

      if (appData) {
        if (!targetUserId && appData.auth_user_id) {
          targetUserId = appData.auth_user_id;
        }
        customerInfo = {
          id: appData.id,
          authUserId: appData.auth_user_id,
          name: appData.name || "",
          email: appData.email || email,
          whatsapp: appData.whatsapp || "",
          city: appData.city || "",
          businessName: appData.business_name || "",
          status: appData.status || "approved",
        };
      }
    } else if (targetUserId) {
      const { data: appData } = await admin
        .from("membership_applications")
        .select("*")
        .eq("auth_user_id", targetUserId)
        .limit(1)
        .maybeSingle();

      if (appData) {
        customerInfo = {
          id: appData.id,
          authUserId: appData.auth_user_id,
          name: appData.name || "",
          email: appData.email || "",
          whatsapp: appData.whatsapp || "",
          city: appData.city || "",
          businessName: appData.business_name || "",
          status: appData.status || "approved",
        };
      }
    }

    // 2. If targetUserId is still unknown, look up in auth.users
    if (!targetUserId && email) {
      const { data: listData, error: listErr } = await admin.auth.admin.listUsers();
      if (!listErr && listData?.users) {
        const found = listData.users.find(
          (u) => u.email && u.email.trim().toLowerCase() === email
        );
        if (found) {
          targetUserId = found.id;
          if (!customerInfo) {
            const meta = (found.user_metadata || {}) as Record<string, any>;
            customerInfo = {
              id: found.id,
              authUserId: found.id,
              name: meta.name || email.split("@")[0],
              email: found.email || email,
              whatsapp: meta.whatsapp || "",
              city: meta.city || "",
              businessName: meta.business_name || "",
              status: "approved",
            };
          }
        }
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        {
          success: false,
          error: `No registered account found with email "${email}". Please verify the customer's email address.`,
        },
        { status: 404 }
      );
    }

    // 3. Update password in Supabase Auth
    const { error: updateErr } = await admin.auth.admin.updateUserById(targetUserId, {
      password: newPassword,
      email_confirm: true,
    });

    if (updateErr) {
      return NextResponse.json(
        { success: false, error: updateErr.message || "Failed to update user password in database." },
        { status: 500 }
      );
    }

    if (!customerInfo) {
      customerInfo = {
        id: targetUserId,
        authUserId: targetUserId,
        name: email.split("@")[0],
        email: email,
        whatsapp: "",
        city: "",
        businessName: "",
        status: "approved",
      };
    }

    return NextResponse.json({
      success: true,
      message: `Password for ${customerInfo.email || email} was reset successfully!`,
      customer: customerInfo,
      newPassword,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
