import { useEffect, useState } from 'react';
import { apiUrl } from '../../lib/api';
import { SHOP_SECTIONS, formatPrice, type ShopItem } from '../shop/shopTypes';
import styles from './ShopEditor.module.css';

/** In the editor the price is kept as text so the field can be empty ("price on request"). */
type EditableItem = Omit<ShopItem, 'priceNok'> & { price: string };

const toEditable = (item: ShopItem): EditableItem => ({
  ...item,
  price: item.priceNok === null ? '' : String(item.priceNok),
});

const newItem = (): EditableItem => ({
  id: crypto.randomUUID(),
  section: 'shoots',
  title: '',
  description: '',
  price: '',
  priceNote: '',
});

export default function ShopEditor() {
  const [items, setItems] = useState<EditableItem[]>([]);
  const [status, setStatus] = useState('Loading price list…');
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    fetch(apiUrl('/admin/shop'))
      .then(async (response) => {
        if (!response.ok) throw new Error(`Could not load the price list (${response.status}).`);
        const body = (await response.json()) as { items: ShopItem[] };
        setItems(body.items.map(toEditable));
        setStatus('');
      })
      .catch((error: unknown) =>
        setStatus(error instanceof Error ? error.message : 'Could not load the price list.'),
      );
  }, []);

  const update = (id: string, change: Partial<EditableItem>) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)));
    setIsDirty(true);
  };

  const move = (id: string, direction: -1 | 1) => {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setIsDirty(true);
  };

  const remove = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
    setIsDirty(true);
  };

  const invalidPrice = (item: EditableItem) =>
    item.price.trim() !== '' && !/^\d+$/.test(item.price.trim());

  const save = async () => {
    if (items.some((item) => !item.title.trim())) {
      setStatus('Every item needs a title.');
      return;
    }
    if (items.some(invalidPrice)) {
      setStatus('Prices must be whole kroner, e.g. 2500. Leave empty for "price on request".');
      return;
    }

    setIsSaving(true);
    setStatus('');
    try {
      const response = await fetch(apiUrl('/admin/shop'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(({ price, ...item }) => ({
            ...item,
            priceNok: price.trim() === '' ? null : Number(price.trim()),
          })),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'Your login has expired. Reload the page to sign in again.'
            : (body.error ?? `Saving failed (${response.status}).`),
        );
      }
      setIsDirty(false);
      setStatus('Saved. The shop page is updated.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Saving failed.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className={styles.editor} aria-labelledby="shop-editor-title">
      <h2 id="shop-editor-title">Shop price list</h2>
      <p className={styles.hint}>
        Shown on <a href="/shop">/shop</a> to visitors with the shop password. Prices are in whole
        kroner; leave the price empty for “price on request”.
      </p>

      <ul className={styles.list}>
        {items.map((item, index) => (
          <li key={item.id} className={styles.item}>
            <div className={styles.row}>
              <label>
                Section
                <select
                  value={item.section}
                  onChange={(event) =>
                    update(item.id, { section: event.target.value as ShopItem['section'] })
                  }
                >
                  {SHOP_SECTIONS.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.grow}>
                Title
                <input
                  value={item.title}
                  maxLength={120}
                  onChange={(event) => update(item.id, { title: event.target.value })}
                />
              </label>
            </div>
            <label>
              Description
              <textarea
                value={item.description}
                maxLength={1000}
                rows={2}
                onChange={(event) => update(item.id, { description: event.target.value })}
              />
            </label>
            <div className={styles.row}>
              <label>
                Price (NOK)
                <input
                  inputMode="numeric"
                  value={item.price}
                  placeholder="On request"
                  aria-invalid={invalidPrice(item)}
                  onChange={(event) => update(item.id, { price: event.target.value })}
                />
              </label>
              <label className={styles.grow}>
                Price note
                <input
                  value={item.priceNote}
                  maxLength={40}
                  placeholder="from, per hour, per print…"
                  onChange={(event) => update(item.id, { priceNote: event.target.value })}
                />
              </label>
            </div>
            <div className={styles.actions}>
              <span className={styles.preview}>
                {item.priceNote && `${item.priceNote} · `}
                {invalidPrice(item)
                  ? 'Invalid price'
                  : formatPrice(item.price.trim() === '' ? null : Number(item.price))}
              </span>
              <button type="button" onClick={() => move(item.id, -1)} disabled={index === 0}>
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(item.id, 1)}
                disabled={index === items.length - 1}
              >
                ↓
              </button>
              <button type="button" onClick={() => remove(item.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <button
          type="button"
          onClick={() => {
            setItems((current) => [...current, newItem()]);
            setIsDirty(true);
          }}
        >
          Add item
        </button>
        <button
          type="button"
          className={styles.save}
          onClick={save}
          disabled={isSaving || !isDirty}
        >
          {isSaving ? 'Saving…' : 'Save price list'}
        </button>
      </div>
      <p role="status" className={styles.status}>
        {status}
      </p>
    </section>
  );
}
