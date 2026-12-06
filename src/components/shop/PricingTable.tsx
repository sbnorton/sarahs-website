import { formatFromPrice, type WeddingPricing } from './shopTypes';
import styles from './PricingTable.module.css';

interface Props {
  pricing: WeddingPricing;
}

/**
 * Wedding packages as cards, then add-ons and a footnote. The text is Norwegian only. Sits under
 * the "Weddings" heading in Shop.tsx, so its own headings are h3.
 */
export default function PricingTable({ pricing }: Props) {
  return (
    <div className={styles.pricing} lang="nb">
      <ul className={styles.packages}>
        {pricing.packages.map((pkg) => (
          <li key={pkg.id} className={styles.card}>
            <h3 className={styles.title}>{pkg.title}</h3>
            <ul className={styles.features}>
              {pkg.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className={styles.priceBlock}>
              <p className={styles.price}>{formatFromPrice(pkg.priceFromNok)}</p>
              {pkg.priceNote && <p className={styles.priceNote}>{pkg.priceNote}</p>}
            </div>
          </li>
        ))}
      </ul>

      {pricing.addons.length > 0 && (
        <section className={styles.addons} aria-labelledby="pricing-addons">
          <h3 id="pricing-addons" className={styles.title}>
            Tillegg
          </h3>
          <ul className={styles.features}>
            {pricing.addons.map((addon) => (
              <li key={addon}>{addon}</li>
            ))}
          </ul>
        </section>
      )}

      <p className={styles.footnote}>
        Alle priser er oppgitt inkludert mva. <a href="/contact">Ta kontakt</a> for et tilbud
        tilpasset dagen deres.
      </p>
    </div>
  );
}
