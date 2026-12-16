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
