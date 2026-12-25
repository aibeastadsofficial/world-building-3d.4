import { NextResponse } from "next/server";
import { getAttendanceSessionUser, toUserDTO } from "@/lib/attendance/session";
import { isDevMockOtpEnabled, isSelfSignupAllowed } from "@/lib/attendance/crypto";

export async function GET() {
  const user = await getAttendanceSessionUser();
  return NextResponse.json({
    authenticated: Boolean(user),
    user: user ? toUserDTO(user) : null,
    config: {
      mockOtpMode: isDevMockOtpEnabled(),
      allowSelfSignup: isSelfSignupAllowed(),
    },
  });
}
