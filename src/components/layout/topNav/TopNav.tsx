import { useEffect, useRef, useState } from 'react';

import { assetPathPrefix } from '../../../data/programmingProjects';
import { useLanguage } from '../../../i18n/language';
import LanguagePicker from './LanguagePicker';
import styles from './TopNav.module.css';
import { cn } from '../../portfolioStyles';

export default function TopNav() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activePath, setActivePath] = useState('/');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWorkOpen, setIsWorkOpen] = useState(false);
  const workRef = useRef<HTMLDivElement>(null);
  const isHomepage = activePath === '/';
  const { t } = useLanguage();

  const getNormalizedPath = (path?: string) => {
    if (!path) return '/';

    const cleaned = path.replace(/\/$/, '');

    return cleaned === '' ? '/' : cleaned;
  };

  // Read the existing document theme after React has mounted.
  useEffect(() => {
    setIsDarkMode(document.documentElement.dataset.theme === 'dark');
  }, []);

  useEffect(() => {
    const updateNavigation = () => {
      setActivePath(getNormalizedPath(window.location.pathname));
      setIsMenuOpen(false);
      setIsWorkOpen(false);

      setIsDarkMode(document.documentElement.dataset.theme === 'dark');
    };

    updateNavigation();

    window.addEventListener('popstate', updateNavigation);
    document.addEventListener('astro:after-swap', updateNavigation);

    return () => {
      window.removeEventListener('popstate', updateNavigation);
      document.removeEventListener('astro:after-swap', updateNavigation);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      document.body.style.removeProperty('overflow');
      return;
    }

    document.body.style.overflow = 'hidden';

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.removeProperty('overflow');
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isMenuOpen]);

  // The desktop Work dropdown closes on Escape or a click outside it.
  useEffect(() => {
    if (!isWorkOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!workRef.current?.contains(event.target as Node)) setIsWorkOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsWorkOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isWorkOpen]);

  const toggleDarkMode = () => {
    const nextTheme = document.documentElement.dataset.theme !== 'dark';

    document.documentElement.dataset.theme = nextTheme ? 'dark' : 'light';

    localStorage.setItem('theme', nextTheme ? 'dark' : 'light');

    setIsDarkMode(nextTheme);
  };

  const logo = isHomepage || isDarkMode ? 'sarahslogo-white.svg' : 'sarahslogo-black.svg';

  const workLinks = [
    { href: '/programming', label: t.homepage.sections.programming },
    { href: '/photography', label: t.homepage.sections.photography },
    { href: '/design', label: t.homepage.sections.design },
  ];
  const isWorkActive = activePath === '/work' || workLinks.some((link) => activePath === link.href);

  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsWorkOpen(false);
  };

  const navLink = (href: string, label: string, className?: string) => (
    <a
      className={cn(className, activePath === getNormalizedPath(href) && styles.active)}
      href={href}
      onClick={closeMenus}
    >
      {label}
    </a>
  );

  return (
    <header className={cn(styles.siteHeader, isHomepage && styles.overHero)}>
      <a className={cn(styles.brand)} href="/">
        <img
          className={cn(styles.brandLogo)}
          src={`${assetPathPrefix}/svg/logo/${logo}`}
          alt=""
          aria-hidden="true"
        />
        SARAH NORTON
      </a>

      <button
        type="button"
        className={cn(styles.menuToggle)}
        aria-label={isMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
        aria-expanded={isMenuOpen}
        aria-controls="main-navigation"
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      {isMenuOpen && (
        <button
          type="button"
          className={styles.menuBackdrop}
          aria-label={t.nav.closeMenu}
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <nav
        id="main-navigation"
        className={cn(styles.topNav, isMenuOpen && styles.menuOpen)}
        aria-label={t.nav.mainNavigation}
      >
        {navLink('/', t.nav.home)}

        {/* Desktop: a button that opens a dropdown. Phone menu: a link to /work with the pages below. */}
        <div className={cn(styles.workGroup)} ref={workRef}>
          <a
            className={cn(styles.workLink, isWorkActive && styles.active)}
            href="/work"
            onClick={closeMenus}
          >
            {t.nav.work}
          </a>
          <button
            type="button"
            className={cn(styles.workToggle, isWorkActive && styles.active)}
            aria-expanded={isWorkOpen}
            aria-controls="work-menu"
            onClick={() => setIsWorkOpen((open) => !open)}
          >
            {t.nav.work}
            <span className={cn(styles.chevron)} aria-hidden="true" />
          </button>
          <ul id="work-menu" className={cn(styles.workMenu, isWorkOpen && styles.workMenuOpen)}>
            {workLinks.map((link) => (
              <li key={link.href}>{navLink(link.href, link.label)}</li>
            ))}
            <li className={cn(styles.workOverview)}>
              {navLink('/work', `${t.nav.workOverview} →`)}
            </li>
          </ul>
        </div>

        {navLink('/about', t.nav.about)}
        {navLink('/contact', t.nav.contact)}
      </nav>

      <div className={cn(styles.headerControls)}>
        <LanguagePicker />

        <button
          type="button"
          className={cn(styles.toneToggle)}
          aria-label={t.nav.toggleDarkMode}
          aria-pressed={isDarkMode}
          onClick={toggleDarkMode}
        >
          <img alt="" src={`${assetPathPrefix}/svg/ce81b.svg`} />
        </button>
      </div>
    </header>
  );
}
