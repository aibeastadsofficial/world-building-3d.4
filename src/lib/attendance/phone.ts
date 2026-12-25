const E164_REGEX = /^\+[1-9]\d{7,14}$/;

/**
 * Strips spaces, dashes, parentheses, and leading zero from national input
 * and combines with a dial code like "+91" into strict E.164 format.
 */
export function normalizePhoneE164(dialCode: string, rawNumber: string): string {
  const cleanDial = dialCode.trim().startsWith("+") ? dialCode.trim() : `+${dialCode.trim()}`;
  const digitsOnlyDial = "+" + cleanDial.replace(/[^\d]/g, "");
  let digits = rawNumber.replace(/[^\d]/g, "");

  // Allow user to paste a full E.164 string into the phone field
  if (rawNumber.trim().startsWith("+")) {
    const pasted = "+" + digits;
    return pasted;
  }

  // Strip a single trunk leading zero (e.g. "09876543210" -> "9876543210")
  if (digits.startsWith("0") && digits.length >= 10) {
    digits = digits.slice(1);
  }

  return `${digitsOnlyDial}${digits}`;
}

export function isValidE164(value: string): boolean {
  return E164_REGEX.test(value);
}

/**
 * Masks the middle of an E.164 phone number for privacy in logs/toasts.
 * e.g. "+919876543210" -> "+91 ••••••3210"
 */
export function maskPhone(e164: string): string {
  if (!e164 || e164.length < 6) return e164;
  const tail = e164.slice(-4);
  const head = e164.startsWith("+91") ? "+91" : e164.slice(0, 3);
  return `${head} ••••••${tail}`;
}

/**
 * Formats "+919876543210" -> "+91 98765 43210" for display.
 */
export function formatPhoneDisplay(e164: string): string {
  if (!e164) return "";
  if (e164.startsWith("+91") && e164.length === 13) {
    return `+91 ${e164.slice(3, 8)} ${e164.slice(8)}`;
  }
  if (e164.startsWith("+1") && e164.length === 12) {
    return `+1 (${e164.slice(2, 5)}) ${e164.slice(5, 8)}-${e164.slice(8)}`;
  }
  return e164;
}
