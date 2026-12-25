import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser } from "@/lib/attendance/session";
import { allowedPhoneSchema } from "@/lib/attendance/validation";

export async function GET() {
  const user = await getAttendanceSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const list = await db.allowedPhone.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({
    allowedPhones: list.map((a) => ({
      id: a.id,
      phoneE164: a.phoneE164,
      displayName: a.displayName,
      department: a.department,
      role: a.role === "ADMIN" ? "ADMIN" : "MEMBER",
      note: a.note,
      createdAt: a.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getAttendanceSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = allowedPhoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid phone whitelist entry." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const entry = await db.allowedPhone.upsert({
    where: { phoneE164: d.phoneE164 },
    update: {
      displayName: d.displayName ?? null,
      department: d.department,
      role: d.role,
      note: d.note ?? null,
    },
    create: {
      phoneE164: d.phoneE164,
      displayName: d.displayName ?? null,
      department: d.department,
      role: d.role,
      note: d.note ?? null,
    },
  });

  return NextResponse.json({ ok: true, entry }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getAttendanceSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id query parameter." }, { status: 400 });

  await db.allowedPhone.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
