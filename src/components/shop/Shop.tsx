import { useEffect, useState, type SubmitEvent } from 'react';
import { apiUrl } from '../../lib/api';
import ContactForm from '../contact/ContactForm';
import { SHOP_SECTIONS, formatPrice, type ShopItem } from './shopTypes';
import styles from './Shop.module.css';

type ShopState =
  | { kind: 'loading' }
  | { kind: 'locked' }
  | { kind: 'open'; items: ShopItem[] }
  | { kind: 'error'; message: string };

// The session cookie is HttpOnly, so it is sent with `credentials: 'include'` and never readable here.
const requestOptions: RequestInit = { credentials: 'include' };

async function fetchItems(): Promise<ShopState> {
  const response = await fetch(apiUrl('/shop'), requestOptions);
  if (response.status === 401) return { kind: 'locked' };
  if (!response.ok) return { kind: 'error', message: 'The shop could not be loaded right now.' };
  const body = (await response.json()) as { items: ShopItem[] };
  return { kind: 'open', items: body.items };
}

export default function Shop() {
  const [state, setState] = useState<ShopState>({ kind: 'loading' });
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchItems()
      .then(setState)
      .catch(() => setState({ kind: 'error', message: 'The shop could not be loaded right now.' }));
  }, []);

  const unlock = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    try {
      const response = await fetch(apiUrl('/shop/unlock'), {
        ...requestOptions,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (response.status === 429) {
        setFormError('Too many attempts. Please wait a minute and try again.');
      } else if (!response.ok) {
        setFormError('That password is not right.');
      } else {
        setPassword('');
        setState(await fetchItems());
      }
    } catch {
      setFormError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const lock = async () => {
    await fetch(apiUrl('/shop/lock'), { ...requestOptions, method: 'POST' }).catch(() => undefined);
    setState({ kind: 'locked' });
  };

  if (state.kind === 'loading') return <p role="status">Loading…</p>;
  if (state.kind === 'error') return <p role="alert">{state.message}</p>;

  if (state.kind === 'locked') {
    return (
      <div className={styles.gate}>
        <form onSubmit={unlock}>
          <p>This page is for clients. If I have given you a password, enter it below.</p>
          <label htmlFor="shop-password">Password</label>
          <div className={styles.gateRow}>
            <input
              id="shop-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button type="submit" disabled={isSubmitting || !password}>
              {isSubmitting ? 'Checking…' : 'Open'}
            </button>
          </div>
          <p className={styles.formError} aria-live="polite">
            {formError}
          </p>
        </form>
        <div className={styles.noPassword}>
          <p className={styles.muted}>No password? Ask me for one.</p>
          <ContactForm />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shop}>
      {state.items.length === 0 && (
        <p>The price list is being updated. Get in touch and I will send you a quote.</p>
      )}
      {SHOP_SECTIONS.map((section) => {
        const items = state.items.filter((item) => item.section === section.id);
        if (items.length === 0) return null;
        return (
          <section
            key={section.id}
            className={styles.section}
            aria-labelledby={`shop-${section.id}`}
          >
            <h2 id={`shop-${section.id}`}>{section.title}</h2>
            <p className={styles.muted}>{section.intro}</p>
            <ul className={styles.items}>
              {items.map((item) => (
                <li key={item.id} className={styles.item}>
                  <div>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                  <p className={styles.price}>
                    {item.priceNote && <span className={styles.priceNote}>{item.priceNote}</span>}
                    {formatPrice(item.priceNok)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className={styles.cta}>
        <h2>Interested?</h2>
        <p>
          There is no checkout on this site. Send me a message about what you would like, and I will
          get back to you with details and payment.
        </p>
        <ContactForm />
      </section>
      <button className={styles.lock} type="button" onClick={lock}>
        Lock this page on this device
      </button>
    </div>
  );
}
