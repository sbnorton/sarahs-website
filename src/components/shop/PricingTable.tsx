import { useLanguage } from '../../i18n/language';
import { formatFromPrice, type WeddingPricing } from './shopTypes';
import styles from './PricingTable.module.css';

interface Props {
  pricing: WeddingPricing;
}

/**
 * Wedding packages as cards, then add-ons, in the visitor's language. Prices are
 * always shown in Norwegian ("Fra 22 000 kr"). Sits under the "Weddings" heading in Shop.tsx, so
 * its own headings are h4.
 */
export default function PricingTable({ pricing }: Props) {
  const { language, t } = useLanguage();

  return (
    <div className={styles.pricing}>
      <ul className={styles.packages}>
        {pricing.packages.map((pkg) => (
          <li key={pkg.id} className={styles.card}>
            <h4 className={styles.title}>{pkg.title[language]}</h4>
            <ul className={styles.features}>
              {pkg.features.map((feature) => (
                <li key={feature.nb}>{feature[language]}</li>
              ))}
            </ul>
            <div className={styles.priceBlock}>
              <p className={styles.price} lang="nb">
                {formatFromPrice(pkg.priceFromNok)}
              </p>
              {pkg.priceNote && <p className={styles.priceNote}>{pkg.priceNote[language]}</p>}
            </div>
          </li>
        ))}
      </ul>

      {pricing.addons.length > 0 && (
        <section className={styles.addons} aria-labelledby="pricing-addons">
          <h4 id="pricing-addons" className={styles.title}>
            {t.shop.addons}
          </h4>
          <ul className={styles.features}>
            {pricing.addons.map((addon) => (
              <li key={addon.nb}>{addon[language]}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
