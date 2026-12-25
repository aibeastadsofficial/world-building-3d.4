import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAttendanceSessionUser, toUserDTO } from "@/lib/attendance/session";

const patchMemberSchema = z.object({
  id: z.string().trim().min(1),
  role: z.enum(["MEMBER", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
  defaultShiftId: z.string().trim().nullable().optional(),
});

export async function PATCH(req: Request) {
  const admin = await getAttendanceSessionUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid member update." },
      { status: 400 },
    );
  }

  const { id, role, isActive, defaultShiftId } = parsed.data;
  if (id === admin.id && (role === "MEMBER" || isActive === false)) {
    return NextResponse.json(
      { error: "You cannot demote or deactivate your own active admin account." },
      { status: 400 },
    );
  }

  const updated = await db.attendanceUser.update({
    where: { id },
    data: {
      ...(role ? { role } : {}),
      ...(typeof isActive === "boolean" ? { isActive } : {}),
      ...(defaultShiftId !== undefined ? { defaultShiftId } : {}),
    },
  });

  return NextResponse.json({ ok: true, member: toUserDTO(updated) });
}
