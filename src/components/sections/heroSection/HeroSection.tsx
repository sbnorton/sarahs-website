import { assetPathPrefix } from '../../../data/programmingProjects';
import styles from './HeroSection.module.css';
import { cn } from '../../portfolioStyles';
import { useLanguage } from '../../../i18n/language';

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className={cn(styles.hero)} id="welcome">
      <img
        className={cn(styles.heroImage)}
        src={`${assetPathPrefix}/images/mjaavatn.png`}
        alt={t.homepage.heroImageAlt}
      />

      <div className={cn(styles.heroShade)} />

      <p className={cn(styles.heroTitle)}>{t.homepage.heroTitle}</p>
    </section>
  );
}
