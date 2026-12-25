import { NextResponse } from "next/server";
import { revokeCurrentSession } from "@/lib/attendance/session";

export async function POST() {
  await revokeCurrentSession();
  return NextResponse.json({ ok: true });
}
