import { useEffect, useState, type SubmitEvent } from 'react';
import { apiUrl } from '../../lib/api';
import ContactForm from '../contact/ContactForm';
import { SHOP_SECTIONS, formatPrice, type ShopItem } from './shopTypes';
import styles from './Shop.module.css';
import { useLanguage } from '../../i18n/language';

type ShopState =
  | { kind: 'loading' }
  | { kind: 'locked' }
  | { kind: 'open'; items: ShopItem[] }
  | { kind: 'error' };

// The session cookie is HttpOnly, so it is sent with `credentials: 'include'` and never readable here.
const requestOptions: RequestInit = { credentials: 'include' };

async function fetchItems(): Promise<ShopState> {
  const response = await fetch(apiUrl('/shop'), requestOptions);
  if (response.status === 401) return { kind: 'locked' };
  if (!response.ok) return { kind: 'error' };
  const body = (await response.json()) as { items: ShopItem[] };
  return { kind: 'open', items: body.items };
}

export default function Shop() {
  const [state, setState] = useState<ShopState>({ kind: 'loading' });
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    fetchItems()
      .then(setState)
      .catch(() => setState({ kind: 'error' }));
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
        setFormError(t.shop.tooManyAttempts);
      } else if (!response.ok) {
        setFormError(t.shop.wrongPassword);
      } else {
        setPassword('');
        setState(await fetchItems());
      }
    } catch {
      setFormError(t.shop.somethingWentWrong);
    } finally {
      setIsSubmitting(false);
    }
  };

  const lock = async () => {
    await fetch(apiUrl('/shop/lock'), { ...requestOptions, method: 'POST' }).catch(() => undefined);
    setState({ kind: 'locked' });
  };

  if (state.kind === 'loading') return <p role="status">{t.shop.loading}</p>;
  if (state.kind === 'error') return <p role="alert">{t.shop.loadFailed}</p>;

  if (state.kind === 'locked') {
    return (
      <div className={styles.gate}>
        <form onSubmit={unlock}>
          <p>{t.shop.gateIntro}</p>
          <label htmlFor="shop-password">{t.shop.password}</label>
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
              {isSubmitting ? t.shop.checking : t.shop.open}
            </button>
          </div>
          <p className={styles.formError} aria-live="polite">
            {formError}
          </p>
        </form>
        <div className={styles.noPassword}>
          <p className={styles.muted}>{t.shop.noPassword}</p>
          <ContactForm />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shop}>
      {state.items.length === 0 && <p>{t.shop.empty}</p>}
      {SHOP_SECTIONS.map((section) => {
        const items = state.items.filter((item) => item.section === section.id);
        if (items.length === 0) return null;
        return (
          <section
            key={section.id}
            className={styles.section}
            aria-labelledby={`shop-${section.id}`}
          >
            <h2 id={`shop-${section.id}`}>{t.shop.sections[section.id].title}</h2>
            <p className={styles.muted}>{t.shop.sections[section.id].intro}</p>
            <ul className={styles.items}>
              {items.map((item) => (
                <li key={item.id} className={styles.item}>
                  <div>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                  <p className={styles.price}>
                    {item.priceNote && <span className={styles.priceNote}>{item.priceNote}</span>}
                    {item.priceNok === null ? t.shop.priceOnRequest : formatPrice(item.priceNok)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className={styles.cta}>
        <h2>{t.shop.interested}</h2>
        <p>{t.shop.noCheckout}</p>
        <ContactForm />
      </section>
      <button className={styles.lock} type="button" onClick={lock}>
        {t.shop.lock}
      </button>
    </div>
  );
}
