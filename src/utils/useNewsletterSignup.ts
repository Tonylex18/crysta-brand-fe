import { FormEvent, useState } from 'react';
import { toast } from 'react-toastify';
import { newsletterAPI } from '../pages/lib/api';
import { useTurnstile } from './useTurnstile';

const FAILED = "We couldn't subscribe you right now. Please try again.";

/**
 * Newsletter sign-up for one form (the footer and the newsletter band each use their own).
 * Sends the address with a Turnstile token to POST /newsletter/subscribe. Show `captchaWidget`
 * once the visitor has typed something, so the captcha only loads when it's needed.
 */
export function useNewsletterSignup() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const captcha = useTurnstile('newsletter');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      toast.error('Enter your email address to subscribe');
      return;
    }
    if (submitting) return;

    try {
      setSubmitting(true);
      const response = await newsletterAPI.subscribe(value, captcha.token);
      toast.success(response.message || 'Subscribed successfully');
      setEmail('');
    } catch (error: unknown) {
      // The API only sends safe, user-facing messages (validation, rate limit, captcha).
      const message = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
      toast.error(typeof message === 'string' && message ? message : FAILED);
    } finally {
      captcha.reset();
      setSubmitting(false);
    }
  };

  return {
    email,
    setEmail,
    submit,
    submitting,
    canSubmit: !submitting && captcha.ready,
    captchaWidget: email.trim() ? captcha.widget : null,
  };
}
