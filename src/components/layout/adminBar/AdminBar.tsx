import { useEffect, useState } from 'react';
import { apiUrl } from '../../../lib/api';
import styles from './AdminBar.module.css';

const ADMIN_NAME = 'Sarah';
// Set when the admin page is opened (only possible after logging in through Cloudflare Access), so
// regular visitors never trigger the login check below.
const HINT_KEY = 'admin-session-until';
const HINT_DURATION_MS = 24 * 60 * 60 * 1000; // Access sessions last 24 hours by default.

function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  if (hour >= 18 && hour < 23) return 'Good evening';
  return 'Hi, night owl';
}

function hasSessionHint(): boolean {
  return Number(localStorage.getItem(HINT_KEY) ?? 0) > Date.now();
}

/** Asks the Access-protected API whether the login is still valid. */
async function isLoggedIn(): Promise<boolean> {
  try {
    // Without a login, Access answers with a redirect to its login page; `manual` turns that into
    // an "opaqueredirect" response instead of a failed cross-origin request.
    const response = await fetch(apiUrl('/admin/me'), { redirect: 'manual', cache: 'no-store' });
    return response.ok;
  } catch {
    return false;
  }
}

export default function AdminBar() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const check = async () => {
      if (window.location.pathname.startsWith('/admin')) {
        localStorage.setItem(HINT_KEY, String(Date.now() + HINT_DURATION_MS));
      }
      if (!hasSessionHint()) {
        setVisible(false);
        return;
      }
      if (await isLoggedIn()) {
        setMessage(`${greeting()}, ${ADMIN_NAME}`);
        setVisible(true);
      } else {
        localStorage.removeItem(HINT_KEY);
        setVisible(false);
      }
    };

    void check();
    document.addEventListener('astro:after-swap', check);
    return () => document.removeEventListener('astro:after-swap', check);
  }, []);

  if (!visible) return null;

  const logOut = () => {
    localStorage.removeItem(HINT_KEY);
    // Cloudflare Access's logout endpoint ends the session for this site.
    window.location.href = '/cdn-cgi/access/logout';
  };

  return (
    <aside className={styles.adminBar} aria-label="Admin">
      <span className={styles.greeting}>
        <span className={styles.badge}>Admin</span>
        {message}
      </span>
      <a href="/admin">Dashboard</a>
      <button type="button" onClick={logOut}>
        Log out
      </button>
    </aside>
  );
}
