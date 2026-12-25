import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

function toIstDateKey(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function makeIstTimestamp(dateKey, hh, mm) {
  return new Date(`${dateKey}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+05:30`);
}

function isWeekend(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0 || dow === 6;
}

function shiftDays(dateKey, delta) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

async function main() {
  console.log("[attendance seed] Seeding shifts, users, allowed phones, and records...");

  // 1. Shifts
  const morningShift = await db.shift.upsert({
    where: { code: "SHIFT-AM" },
    update: {
      isDefault: true,
      isActive: true,
    },
    create: {
      name: "Morning Operations Shift",
      code: "SHIFT-AM",
      startTime: "09:00",
      endTime: "18:00",
      graceMinutes: 15,
      halfDayHours: 4.0,
      timezone: "Asia/Kolkata",
      requireQrCode: false,
      qrSessionCode: "AH48K2",
      requireGeofence: false,
      geofenceLat: 12.9716,
      geofenceLng: 77.5946,
      geofenceRadiusMeters: 250,
      isActive: true,
      isDefault: true,
    },
  });

  const afternoonShift = await db.shift.upsert({
    where: { code: "SHIFT-PM" },
    update: {},
    create: {
      name: "Editing & Media Shift",
      code: "SHIFT-PM",
      startTime: "13:00",
      endTime: "21:30",
      graceMinutes: 15,
      halfDayHours: 4.0,
      timezone: "Asia/Kolkata",
      requireQrCode: true,
      qrSessionCode: "ED92M7",
      requireGeofence: false,
      geofenceLat: 12.9716,
      geofenceLng: 77.5946,
      geofenceRadiusMeters: 250,
      isActive: true,
      isDefault: false,
    },
  });

  await db.shift.upsert({
    where: { code: "SHIFT-FLX" },
    update: {},
    create: {
      name: "Flexible Engineering Shift",
      code: "SHIFT-FLX",
      startTime: "10:00",
      endTime: "19:00",
      graceMinutes: 30,
      halfDayHours: 4.5,
      timezone: "Asia/Kolkata",
      requireQrCode: false,
      qrSessionCode: "DV71X4",
      requireGeofence: false,
      isActive: true,
      isDefault: false,
    },
  });

  // 2. Seeded users (idempotent by phoneE164)
  const seedUsers = [
    {
      phoneE164: "+919876500001",
      displayName: "Aarav Mehta",
      department: "Leadership",
      batch: "EXEC-2026",
      designation: "Operations Director",
      role: "ADMIN",
      defaultShiftId: morningShift.id,
    },
    {
      phoneE164: "+919876500002",
      displayName: "Priya Sharma",
      department: "Production",
      batch: "2026-A",
      designation: "Senior Video Editor",
      role: "MEMBER",
      defaultShiftId: morningShift.id,
    },
    {
      phoneE164: "+919876500003",
      displayName: "Rahul Verma",
      department: "Engineering",
      batch: "2026-A",
      designation: "Full-Stack Developer",
      role: "MEMBER",
      defaultShiftId: morningShift.id,
    },
    {
      phoneE164: "+919876500004",
      displayName: "Ananya Iyer",
      department: "Operations",
      batch: "2026-B",
      designation: "Field Coordinator",
      role: "MEMBER",
      defaultShiftId: morningShift.id,
    },
    {
      phoneE164: "+919876500005",
      displayName: "Vikram Nair",
      department: "Production",
      batch: "2026-B",
      designation: "Motion Designer",
      role: "MEMBER",
      defaultShiftId: afternoonShift.id,
    },
    {
      phoneE164: "+919876500006",
      displayName: "Sneha Kulkarni",
      department: "Design",
      batch: "2026-A",
      designation: "Product Designer",
      role: "MEMBER",
      defaultShiftId: morningShift.id,
    },
  ];

  const users = [];
  for (const u of seedUsers) {
    const user = await db.attendanceUser.upsert({
      where: { phoneE164: u.phoneE164 },
      update: {
        displayName: u.displayName,
        department: u.department,
        batch: u.batch,
        designation: u.designation,
        role: u.role,
        defaultShiftId: u.defaultShiftId,
      },
      create: {
        ...u,
        phoneVerifiedAt: new Date(),
        isActive: true,
      },
    });
    users.push(user);

    await db.allowedPhone.upsert({
      where: { phoneE164: u.phoneE164 },
      update: {
        displayName: u.displayName,
        department: u.department,
        role: u.role,
      },
      create: {
        phoneE164: u.phoneE164,
        displayName: u.displayName,
        department: u.department,
        role: u.role,
        note: "Seeded workspace account",
      },
    });
  }

  const admin = users[0];

  // Link shift creator
  await db.shift.update({
    where: { id: morningShift.id },
    data: { createdById: admin.id },
  });

  // 3. Seed realistic attendance history for past 21 days (excluding today for Priya so demo can check in!)
  const todayKey = toIstDateKey(new Date());
  let createdRecords = 0;
  let sampleLateRecordId = null;

  for (let userIdx = 0; userIdx < users.length; userIdx++) {
    const user = users[userIdx];
    const shiftId = user.defaultShiftId ?? morningShift.id;
    const isAfternoon = shiftId === afternoonShift.id;

    for (let offset = 21; offset >= 0; offset--) {
      const dateKey = shiftDays(todayKey, -offset);
      if (isWeekend(dateKey)) continue;

      // Leave Priya & Admin open on today so user can test live one-tap Check-In immediately
      if (offset === 0 && (userIdx === 0 || userIdx === 1)) continue;

      const deterministic = (userIdx * 17 + offset * 7) % 13;
      let status = "PRESENT";
      let checkInAt = null;
      let checkOutAt = null;
      let durationMinutes = null;
      let notes = null;

      if (deterministic === 0 && offset > 2) {
        status = "ABSENT";
        notes = "Informed leave";
      } else if (deterministic === 1 || deterministic === 2) {
        status = "LATE";
        const inHour = isAfternoon ? 13 : 9;
        const inMin = 24 + (deterministic * 9);
        checkInAt = makeIstTimestamp(dateKey, inHour, inMin);
        if (offset > 0) {
          checkOutAt = makeIstTimestamp(dateKey, isAfternoon ? 21 : 18, 15 + userIdx * 4);
          durationMinutes = Math.round((checkOutAt - checkInAt) / 60000);
        }
        notes = "Traffic delay on commute";
      } else if (deterministic === 3 && offset > 1) {
        status = "HALF_DAY";
        const inHour = isAfternoon ? 13 : 9;
        checkInAt = makeIstTimestamp(dateKey, inHour, 5);
        checkOutAt = makeIstTimestamp(dateKey, inHour + 3, 40);
        durationMinutes = Math.round((checkOutAt - checkInAt) / 60000);
        notes = "Approved half-day exit";
      } else {
        status = "PRESENT";
        const inHour = isAfternoon ? 12 : 8;
        const inMin = 48 + (userIdx * 2 + (offset % 10));
        const normalizedHour = inMin >= 60 ? inHour + 1 : inHour;
        const normalizedMin = inMin % 60;
        checkInAt = makeIstTimestamp(dateKey, normalizedHour, normalizedMin);
        if (offset > 0) {
          checkOutAt = makeIstTimestamp(dateKey, isAfternoon ? 21 : 18, 5 + (userIdx * 3) % 25);
          durationMinutes = Math.round((checkOutAt - checkInAt) / 60000);
        }
      }

      const existing = await db.attendanceRecord.findUnique({
        where: { userId_shiftId_dateKey: { userId: user.id, shiftId, dateKey } },
      });

      if (!existing) {
        const rec = await db.attendanceRecord.create({
          data: {
            userId: user.id,
            shiftId,
            dateKey,
            checkInAt,
            checkOutAt,
            durationMinutes,
            status,
            verifiedByQr: isAfternoon && status !== "ABSENT",
            verifiedByGeo: userIdx % 2 === 0 && status !== "ABSENT",
            notes,
          },
        });
        createdRecords++;
        if (status === "LATE" && !sampleLateRecordId) {
          sampleLateRecordId = rec.id;
        }
      }
    }
  }

  // 4. Add one sample audit log if none exist
  const auditCount = await db.attendanceAuditLog.count();
  if (auditCount === 0 && sampleLateRecordId) {
    await db.attendanceRecord.update({
      where: { id: sampleLateRecordId },
      data: {
        isManualOverride: true,
        overrideReason: "Verified client shoot check-in delayed morning office arrival",
      },
    });
    await db.attendanceAuditLog.create({
      data: {
        recordId: sampleLateRecordId,
        actorId: admin.id,
        action: "ADD_NOTE",
        previousJson: JSON.stringify({ status: "LATE", isManualOverride: false }),
        nextJson: JSON.stringify({ status: "LATE", isManualOverride: true }),
        reason: "Verified client shoot check-in delayed morning office arrival",
      },
    });
  }

  // 5. Default workspace settings
  await db.attendanceSetting.upsert({
    where: { key: "org_name" },
    update: {},
    create: { key: "org_name", value: "Attendance Hub" },
  });
  await db.attendanceSetting.upsert({
    where: { key: "default_grace_minutes" },
    update: {},
    create: { key: "default_grace_minutes", value: "15" },
  });

  console.log("───────────────────────────────────────────────────────────");
  console.log("  Attendance Hub seed complete");
  console.log("───────────────────────────────────────────────────────────");
  console.log(`  Shifts: 3 (Default: ${morningShift.code} ${morningShift.startTime}-${morningShift.endTime})`);
  console.log(`  Users: ${users.length} (1 Admin, 5 Members)`);
  console.log(`  Records created this run: ${createdRecords}`);
  console.log("  Demo Phone Numbers (DEV Mock OTP mode):");
  console.log("   ADMIN  : +91 98765 00001  (Aarav Mehta)");
  console.log("   MEMBER : +91 98765 00002  (Priya Sharma — ready to check in today)");
  console.log("   MEMBER : +91 98765 00003  (Rahul Verma)");
  console.log("───────────────────────────────────────────────────────────");
}

main()
  .catch((err) => {
    console.error("[attendance seed] failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
