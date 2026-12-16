import { ChangeEvent } from 'react';
import { toNationalDigits } from '../utils/phone';

/** 8031234567 → 803 123 4567 (partial input formats as far as it goes). */
const formatNational = (digits: string) => [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(Boolean).join(' ');

type PhoneInputProps = {
  id: string;
  label: string;
  /** National digits only, e.g. "8031234567". */
  value: string;
  onChange: (digits: string) => void;
  hint?: string;
  error?: string | null;
  required?: boolean;
};

/**
 * Nigerian mobile number with a fixed +234 prefix. It is named and autocompleted as a phone
 * number (tel-national), so browsers don't treat it as a sign-in username.
 */
export default function PhoneInput({ id, label, value, onChange, hint, error, required }: PhoneInputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        <span className="sr-only"> (Nigerian mobile, +234 is added for you)</span>
      </label>
      <div
        className={`flex items-stretch w-full border rounded-lg overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#12108b] ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      >
        <span
          className="flex items-center gap-1.5 pl-3 pr-2.5 sm:pl-4 bg-gray-50 border-r border-gray-300 text-gray-700 select-none shrink-0"
          aria-hidden="true"
        >
          <span className="text-base leading-none">🇳🇬</span>
          <span className="text-sm sm:text-base font-medium">+234</span>
        </span>
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={formatNational(value)}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(toNationalDigits(e.target.value))}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 px-3 sm:px-4 py-3 text-base outline-none bg-transparent"
          placeholder="803 123 4567"
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-gray-500">
          {hint}
        </p>
      )}
    </div>
  );
}
