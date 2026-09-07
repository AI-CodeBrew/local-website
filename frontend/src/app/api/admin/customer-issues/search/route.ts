import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

function isAdminEmail(email: string | undefined): boolean {
  const expected = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim();
  if (!expected || !email) return false;
  return email.toLowerCase() === expected.toLowerCase();
}

function getAdminClient() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user?.id || !isAdminEmail(user.email)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();

    const admin = getAdminClient();
    let queryBuilder = admin
      .from("membership_applications")
      .select("*")
      .order("applied_at", { ascending: false })
      .limit(25);

    if (query) {
      queryBuilder = queryBuilder.or(
        `email.ilike.%${query}%,name.ilike.%${query}%,whatsapp.ilike.%${query}%,business_name.ilike.%${query}%`
      );
    }

    const { data: rows, error: searchError } = await queryBuilder;

    if (searchError) {
      return NextResponse.json(
        { success: false, error: searchError.message, customers: [] },
        { status: 500 }
      );
    }

    const customers = (rows || []).map((r) => ({
      id: r.id,
      authUserId: r.auth_user_id,
      name: r.name || "",
      email: r.email || "",
      whatsapp: r.whatsapp || "",
      city: r.city || "",
      businessName: r.business_name || "",
      status: r.status || "approved",
      appliedAt: r.applied_at,
    }));

    return NextResponse.json({ success: true, customers });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error", customers: [] },
      { status: 500 }
    );
  }
}
