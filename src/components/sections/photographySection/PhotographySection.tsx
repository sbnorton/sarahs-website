import { galleryImages } from '../../../data/images';
import { imageSrcSet, imageUrl, THUMB_WIDTHS } from '../../../lib/images';
import styles from './PhotographySection.module.css';
import shared from '/src/styles/shared.module.css';
import { cn } from '../../portfolioStyles';
import { useLanguage } from '../../../i18n/language';

export default function PhotographySection() {
  const previewImages = galleryImages.slice(0, 3);
  const { t } = useLanguage();

  return (
    <section className={cn(styles.photoSection, shared.sectionPad)} id="photography">
      <div className={cn(shared.sectionIntro, shared.light)}>
        <p className={cn(shared.eyebrow)}>{t.homepage.photographyEyebrow}</p>
        <p className={cn(shared.sectionCopy)}>{t.homepage.photographyCopy}</p>
      </div>
      <div className={cn(styles.photoStrip)}>
        {previewImages.map((image, index) => (
          <a
            className={cn(index === 1 ? styles.photoMain : styles.photoEdge)}
            href="/photography"
            key={image.id}
          >
            <img
              src={imageUrl(image.key, 800)}
              srcSet={imageSrcSet(image.key, THUMB_WIDTHS)}
              sizes="(max-width: 520px) 25vw, 20vw"
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              decoding="async"
            />
          </a>
        ))}
      </div>
      <div className={cn(styles.galleryCta)}>
        <a href="/photography">
          {t.homepage.visitGallery} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
