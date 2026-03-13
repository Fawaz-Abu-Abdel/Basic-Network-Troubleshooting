'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sun, Moon, Languages } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useLang } from '@/context/LanguageContext';
import styles from './Navigation.module.css';

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const role = document.cookie.split('; ').find(row => row.startsWith('auth_role='))?.split('=')[1];
    setIsAdmin(role === 'admin');
  }, [pathname]);

  const handleLogout = () => {
    document.cookie = "auth_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    setIsAdmin(false);
    router.push('/login');
    router.refresh();
  };

  const links = [
    { name: t.nav.home, path: '/' },
    { name: t.nav.ping, path: '/ping' },
    { name: t.nav.traceroute, path: '/traceroute' },
    { name: t.nav.nslookup, path: '/nslookup' },
    { name: t.nav.netstat, path: '/netstat' },
    { name: t.nav.bestPractices, path: '/best-practices' },
    { name: t.nav.results, path: '/results' },
  ];

  if (pathname === '/login') return null;

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Link href="/">NetTrouble<span className={styles.highlight}>shooter</span></Link>
        </div>
        <div className={styles.links}>
          {links.map((link) => (
            <Link 
              key={link.path} 
              href={link.path}
              className={`${styles.link} ${pathname === link.path ? styles.active : ''}`}
            >
              {link.name}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className={`${styles.link} ${pathname === '/admin' ? styles.active : ''}`}>
              {t.nav.admin}
            </Link>
          )}

          <div className={styles.toggleGroup}>
            <button onClick={toggleTheme} className={styles.toggleBtn} title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={toggleLang} className={styles.toggleBtn} title={lang === 'en' ? 'العربية' : 'English'}>
              <Languages size={18} />
              <span className={styles.langLabel}>{lang === 'en' ? 'AR' : 'EN'}</span>
            </button>
          </div>

          <button onClick={handleLogout} className={styles.adminLink} style={{ cursor: 'pointer', border: 'none', background: 'transparent' }}>
            {t.nav.logout}
          </button>
        </div>
      </div>
    </nav>
  );
}
