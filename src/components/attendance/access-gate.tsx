"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Info,
  Loader2,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { BrandBadge } from "./brand-badge";
import { COUNTRY_CODES, type AttendanceUserDTO } from "@/lib/attendance/types";
import { isValidE164, normalizePhoneE164 } from "@/lib/attendance/phone";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AccessGateProps {
  mockOtpMode: boolean;
  allowSelfSignup: boolean;
  onAuthenticated: (user: AttendanceUserDTO) => void;
}

export function AccessGate({
  mockOtpMode,
  allowSelfSignup,
  onAuthenticated,
}: AccessGateProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [dialCode, setDialCode] = useState("+91");
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneE164, setPhoneE164] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devMockOtp, setDevMockOtp] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const selectedCountry = COUNTRY_CODES.find((c) => c.dialCode === dialCode) ?? COUNTRY_CODES[0];

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function requestOtp(explicitE164?: string) {
    setError(null);
    const normalized = explicitE164 ?? normalizePhoneE164(dialCode, phoneInput);

    if (!isValidE164(normalized)) {
      setError(`Enter a valid phone number (${selectedCountry.dialCode} ${selectedCountry.example}).`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/attendance/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneE164: normalized }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (typeof data.retryAfterSeconds === "number") {
          setCooldown(data.retryAfterSeconds);
        }
        setError(data.error ?? "Could not send verification code.");
        return;
      }

      setPhoneE164(normalized);
      setMaskedPhone(data.maskedPhone ?? normalized);
      setIsNewUser(Boolean(data.isNewUser));
      setDevMockOtp(data.devMockOtp ?? null);
      setCooldown(Number(data.cooldownSeconds ?? 30));
      setOtpCode("");
      setStep("otp");
      toast.success(
        data.mockMode
          ? "Dev OTP generated (local mock mode active)"
          : `Verification code sent to ${data.maskedPhone}`,
      );
    } catch {
      setError("Network error while sending OTP. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);

    if (otpCode.length !== 6) {
      setError("Enter all 6 digits of your verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/attendance/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneE164,
          code: otpCode,
          ...(isNewUser && displayName.trim().length >= 2 ? { displayName: displayName.trim() } : {}),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Verification failed.");
        return;
      }

      toast.success(`Welcome back, ${data.user.displayName}`);
      onAuthenticated(data.user);
    } catch {
      setError("Network error while verifying code. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  function handleQuickDemo(targetPhone: string) {
    setDialCode("+91");
    setPhoneInput(targetPhone.replace("+91", ""));
    void requestOtp(targetPhone);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] p-2.5 sm:p-4">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl"
      >
        {/* Header Zone — exact proportions & framing of reference site */}
        <div className="space-y-2 border-b border-gray-200 px-4 py-4 text-center sm:px-6 sm:py-5">
          <BrandBadge />
          <h1 className="font-display pt-1 text-sm font-extrabold tracking-tight text-[#0D0D0D] uppercase sm:text-xl">
            ATTENDANCE HUB — ACCESS GATE
          </h1>
          <p className="line-clamp-2 text-[10px] font-semibold tracking-wider text-neutral-600 uppercase sm:text-[11px]">
            DAILY CHECK-INS, SHIFT ROSTERS, LIVE STREAKS, AUDIT OVERRIDES &amp; CSV RECORDS
          </p>
        </div>

        {/* Form Zone */}
        <div className="space-y-3 p-4 sm:space-y-3.5 sm:p-6">
          {/* Info / Access Notice Pill */}
          <div className="glass-subcard flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-left">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <p className="text-[11px] leading-snug text-neutral-700 sm:text-xs">
              <strong className="font-bold text-[#0D0D0D]">Phone OTP Access:</strong>{" "}
              {mockOtpMode ? (
                <>
                  Local dev <strong className="font-bold">Mock OTP Mode</strong> is active — codes appear below for quick QA testing.
                </>
              ) : (
                <>
                  Enter your verified mobile number to receive a 6-digit one-time passcode.
                  {!allowSelfSignup ? " Invite-only workspace." : ""}
                </>
              )}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {step === "phone" ? (
              <motion.form
                key="phone-step"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  void requestOtp();
                }}
                className="space-y-3"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="att-phone"
                    className="block text-xs font-bold tracking-wider text-[#0D0D0D] uppercase"
                  >
                    Phone Number
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Country dial code"
                      value={dialCode}
                      onChange={(e) => setDialCode(e.target.value)}
                      className="glass-input font-display h-[50px] w-[104px] shrink-0 rounded-2xl px-2.5 text-sm font-bold tabular-nums"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={`${c.code}-${c.dialCode}`} value={c.dialCode}>
                          {c.code} {c.dialCode}
                        </option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <Phone
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500"
                        aria-hidden="true"
                      />
                      <input
                        id="att-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder={selectedCountry.example}
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="glass-input font-display h-[50px] w-full rounded-2xl pr-4 pl-10 text-center text-base font-bold tracking-widest tabular-nums"
                        required
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="glass-crimson rounded-xl px-3 py-2 text-center text-xs font-semibold"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="font-display flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0D0D0D] text-sm font-bold text-white shadow-sm transition-all hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Code…
                    </>
                  ) : (
                    <>
                      Send Verification Code
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="otp-step"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                onSubmit={verifyOtp}
                className="space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setError(null);
                      setDevMockOtp(null);
                    }}
                    className="inline-flex items-center gap-1 font-bold text-neutral-600 transition hover:text-[#0D0D0D]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Change number
                  </button>
                  <span className="font-display font-bold text-[#0D0D0D] tabular-nums">
                    {maskedPhone}
                  </span>
                </div>

                {isNewUser && (
                  <div className="space-y-1">
                    <label
                      htmlFor="att-display-name"
                      className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase"
                    >
                      Your Name (New Account)
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                      <input
                        id="att-display-name"
                        type="text"
                        placeholder="e.g. Rohan Deshmukh"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="glass-input h-11 w-full rounded-2xl pr-4 pl-10 text-sm font-semibold"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-center text-xs font-bold tracking-wider text-[#0D0D0D] uppercase">
                    Enter 6-Digit OTP Code
                  </label>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={6}
                      value={otpCode}
                      onChange={setOtpCode}
                      autoFocus
                    >
                      <InputOTPGroup className="gap-1.5 sm:gap-2">
                        {[0, 1, 2, 3, 4, 5].map((idx) => (
                          <InputOTPSlot
                            key={idx}
                            index={idx}
                            className="glass-input font-display h-12 w-10 rounded-xl border border-gray-300 text-lg font-extrabold text-[#0D0D0D] tabular-nums first:rounded-xl last:rounded-xl sm:h-13 sm:w-12"
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </div>

                {devMockOtp && (
                  <div className="glass-accent-amber flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs">
                    <div>
                      <span className="font-bold tracking-wider text-amber-800 uppercase">
                        Dev Mock OTP:
                      </span>{" "}
                      <span className="font-display text-sm font-extrabold tracking-[0.2em] text-[#0D0D0D] tabular-nums">
                        {devMockOtp}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtpCode(devMockOtp)}
                      className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-amber-700"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="glass-crimson rounded-xl px-3 py-2 text-center text-xs font-semibold"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className="font-display flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0D0D0D] text-sm font-bold text-white shadow-sm transition-all hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    <>
                      Unlock Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center pt-0.5">
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={() => void requestOtp(phoneE164)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 transition hover:text-[#0D0D0D] disabled:cursor-not-allowed disabled:text-neutral-400"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${cooldown > 0 ? "" : "text-[#16A34A]"}`} />
                    {cooldown > 0 ? (
                      <span className="tabular-nums">Resend code in {cooldown}s</span>
                    ) : (
                      <span>Resend OTP Code</span>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Divider matching reference "BIOMETRIC ACCESS" */}
          <div className="flex items-center gap-3 py-0.5">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
              {mockOtpMode ? "Quick Role Access" : "Protected Session"}
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Primary Emerald CTA matching reference Face-Scan button */}
          {mockOtpMode ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemo("+919876500001")}
                className="font-display flex h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#16A34A] bg-[#16A34A] px-3 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#15803D] disabled:opacity-60 sm:text-[13px]"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Admin (+91 00001)
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemo("+919876500002")}
                className="font-display flex h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl border border-emerald-600 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 shadow-sm transition-all hover:bg-emerald-100 disabled:opacity-60 sm:text-[13px]"
              >
                <User className="h-4 w-4 shrink-0" />
                Member (+91 00002)
              </button>
            </div>
          ) : (
            <div className="glass-accent-emerald flex h-[46px] items-center justify-center gap-2 rounded-2xl px-4 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
              HttpOnly JWT + Rotating Refresh Cookie Auth
            </div>
          )}

          {/* Footer Action Region matching reference bottom button */}
          <div className="border-t border-gray-200 pt-2.5">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="font-display flex h-10 w-full items-center justify-center gap-2 rounded-2xl bg-[#0D0D0D] px-4 text-xs font-bold text-white shadow-sm transition-all hover:bg-neutral-800 sm:text-sm"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-md border border-white/25 bg-black">
                <Clock className="h-3 w-3 text-white" />
              </span>
              <Info className="h-3.5 w-3.5" />
              Shift Policy &amp; SMS Provider Notes
            </button>
          </div>
        </div>
      </motion.div>

      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="glass-panel max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-extrabold tracking-tight text-[#0D0D0D]">
              Shift Policy &amp; OTP Setup
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-600">
              Configurable attendance defaults and production SMS provider integration guide.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs text-neutral-700">
            <div className="glass-subcard space-y-1.5 rounded-xl p-3">
              <p className="font-display font-bold text-[#0D0D0D] uppercase">Default Shift Timings (IST)</p>
              <p>• <strong>Morning Operations:</strong> 09:00 – 18:00 (15 min grace)</p>
              <p>• <strong>Editing &amp; Media:</strong> 13:00 – 21:30 (15 min grace, QR code required)</p>
              <p>• <strong>Flexible Engineering:</strong> 10:00 – 19:00 (30 min grace)</p>
              <p>• Check-out under half-day threshold marks record <strong>Half-Day</strong>.</p>
            </div>
            <div className="glass-subcard space-y-1.5 rounded-xl p-3">
              <p className="font-display font-bold text-[#0D0D0D] uppercase">SMS OTP Providers</p>
              <p>
                Set <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] border border-gray-200">SMS_PROVIDER=twilio</code> or{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] border border-gray-200">msg91</code> in <code className="font-mono text-[11px]">.env</code>.
                Local dev mock mode is strictly disabled in production builds.
              </p>
            </div>
            <div className="glass-subcard space-y-1.5 rounded-xl p-3">
              <p className="font-display font-bold text-[#0D0D0D] uppercase">Demo Accounts (Mock Mode)</p>
              <p className="tabular-nums">• Admin: <strong>+91 98765 00001</strong> (Aarav Mehta)</p>
              <p className="tabular-nums">• Member: <strong>+91 98765 00002</strong> (Priya Sharma)</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
