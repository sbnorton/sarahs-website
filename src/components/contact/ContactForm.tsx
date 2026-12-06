import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { apiUrl } from '../../lib/api';
import styles from './ContactForm.module.css';
import { useLanguage } from '../../i18n/language';
import type { Dictionary } from '../../i18n/translations';

const MAX_MESSAGE_LENGTH = 2000;

interface FormValues {
  name: string;
  email: string;
  message: string;
  website: string;
}

interface TurnstileInstance {
  render: (
    container: HTMLElement,
    options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void },
  ) => string;
  reset: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileInstance;
  }
}

const initialValues: FormValues = { name: '', email: '', message: '', website: '' };

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validate(values: FormValues, text: Dictionary['contactForm']): string | null {
  if (!values.name.trim() || !values.email.trim() || !values.message.trim()) {
    return text.required;
  }
  if (!isValidEmail(values.email.trim())) return text.invalidEmail;
  if (values.message.trim().length > MAX_MESSAGE_LENGTH) {
    return text.tooLong(MAX_MESSAGE_LENGTH);
  }
  return null;
}

async function loadTurnstile(): Promise<void> {
  if (window.turnstile) return;
  await new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="turnstile/v0/api.js"]',
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener(
        'error',
        () => reject(new Error('Turnstile could not load.')),
        { once: true },
      );
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('Turnstile could not load.')), {
      once: true,
    });
    document.head.appendChild(script);
  });
}

export default function ContactForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('');
  const [statusTone, setStatusTone] = useState<'idle' | 'success' | 'error'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const { t } = useLanguage();
  const text = t.contactForm;

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !turnstileRef.current) return;
    const siteKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY;
    if (!siteKey) {
      setStatus(text.notConfigured);
      setStatusTone('error');
      return;
    }
    let cancelled = false;
    void loadTurnstile()
      .then(() => {
        if (!cancelled && window.turnstile && turnstileRef.current) {
          widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
            sitekey: siteKey,
            callback: setToken,
            'expired-callback': () => setToken(''),
          });
        }
      })
      .catch(() => {
        setStatus(text.spamLoadFailed);
        setStatusTone('error');
      });
    return () => {
      cancelled = true;
      if (window.turnstile && widgetIdRef.current) window.turnstile.reset(widgetIdRef.current);
      widgetIdRef.current = undefined;
      setToken('');
    };
    // The language only matters for these error messages; reloading the widget is not needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    setStatus('');
    setStatusTone('idle');
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate(values, text);
    if (validationError) {
      setStatus(validationError);
      setStatusTone('error');
      return;
    }
    if (!token) {
      setStatus(text.spamCheck);
      setStatusTone('error');
      return;
    }
    const endpoint = apiUrl('/contact');

    setIsSubmitting(true);
    setStatus('');
    setStatusTone('idle');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          turnstileToken: token,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const error =
          result &&
          typeof result === 'object' &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : text.failed;
        throw new Error(error);
      }
      setValues(initialValues);
      setToken('');
      setStatus(text.sent);
      setStatusTone('success');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : text.failedRetry);
      setStatusTone('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button className={styles.trigger} type="button" onClick={() => setIsOpen(true)}>
        {text.trigger}
      </button>
      {isOpen && (
        <div
          className={styles.backdrop}
          role="presentation"
          onMouseDown={(event) => event.target === event.currentTarget && close()}
        >
          <div
            ref={dialogRef}
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
            tabIndex={-1}
          >
            <button className={styles.close} type="button" aria-label={text.close} onClick={close}>
              ×
            </button>
            <h2 id="contact-title" className={styles.title}>
              {text.title}
            </h2>
            <p className={styles.intro}>{text.intro}</p>
            <form className={styles.form} onSubmit={submit}>
              <div className={styles.field}>
                <label htmlFor="contact-name">{text.name}</label>
                <input
                  id="contact-name"
                  name="name"
                  required
                  value={values.name}
                  onChange={(event) => setValues({ ...values, name: event.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-email">{text.email}</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={values.email}
                  onChange={(event) => setValues({ ...values, email: event.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-message">{text.message}</label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={values.message}
                  onChange={(event) => setValues({ ...values, message: event.target.value })}
                />
              </div>
              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(event) => setValues({ ...values, website: event.target.value })}
                />
              </div>
              <div ref={turnstileRef} />
              <p
                className={`${styles.status} ${statusTone === 'error' ? styles.error : ''}`}
                aria-live="polite"
              >
                {status}
              </p>
              <button className={styles.submit} type="submit" disabled={isSubmitting}>
                {isSubmitting ? text.sending : text.send}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
