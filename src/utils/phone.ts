// Same rules as the API (crysta-fashion-be src/utils/phone.ts): Nigerian mobile numbers,
// sent as +234XXXXXXXXXX. The server checks again; this only gives instant feedback.
const NIGERIAN_MOBILE = /^(70|80|81|90|91)\d{8}$/;

export const INVALID_PHONE_MESSAGE = 'Please enter a valid Nigerian mobile number, e.g. 0803 123 4567.';

export const normalizeNigerianPhone = (input: string): string | null => {
  let digits = input.trim().replace(/[\s\-().]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith('234')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return NIGERIAN_MOBILE.test(digits) ? `+234${digits}` : null;
};

/** +2348031234567 → 0803 123 4567 */
export const formatNigerianPhone = (phone: string) => {
  const local = phone.startsWith('+234') ? `0${phone.slice(4)}` : phone;
  return local.length === 11 ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}` : local;
};

// The national part of a Nigerian mobile number (10 digits, no leading 0), from whatever was
// typed or pasted: "+234 803-123-4567", "08031234567" and "803 123 4567" all give 8031234567.
export const toNationalDigits = (input: string) => {
  let digits = input.replace(/\D/g, '');
  // National numbers never start with 2, so a leading 234 is always the country code.
  if (digits.startsWith('234')) digits = digits.slice(3);
  while (digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
};

/** The value to send to the API (the server validates it again). */
export const toInternationalPhone = (digits: string) => `+234${digits}`;
