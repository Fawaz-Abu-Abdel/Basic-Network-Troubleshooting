'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Menu, X, Sun, Moon, Languages, LogOut, ChevronDown, 
  Home, Activity, Route, Globe, Network, Layers, 
  BookOpen, ClipboardList, Shield, Zap
} from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import styles from './Navigation.module.css';

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);

  useEffect(() => {
    const role = document.cookie.split('; ').find(row => row.startsWith('auth_role='))?.split('=')[1];
    setIsAdmin(role === 'admin');
    setIsMenuOpen(false);
    setIsToolsOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    document.cookie = "auth_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    setIsAdmin(false);
    setIsMenuOpen(false);
    router.push('/login');
    router.refresh();
  };

  const toolLinks = [
    { name: t.nav.ping, path: '/ping', icon: <Activity size={18} /> },
    { name: t.nav.traceroute, path: '/traceroute', icon: <Route size={18} /> },
    { name: t.nav.nslookup, path: '/nslookup', icon: <Globe size={18} /> },
    { name: t.nav.netstat, path: '/netstat', icon: <Network size={18} /> },
  ];

  const secondaryLinks = [
    { name: t.nav.tcpIp, path: '/tcp-ip', icon: <Layers size={18} /> },
    { name: t.nav.simulation, path: '/simulation', icon: <Zap size={18} /> },
    { name: t.nav.bestPractices, path: '/best-practices', icon: <BookOpen size={18} /> },
    { name: t.nav.results, path: '/results', icon: <ClipboardList size={18} /> },
  ];

  if (pathname === '/login') return null;

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Link href="/">NetTrouble<span className={styles.highlight}>shooter</span></Link>
        </div>

        <button 
          className={`${styles.menuToggle} ${isMenuOpen ? styles.menuToggleOpen : ''}`} 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle Menu"
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        <div className={`${styles.links} ${isMenuOpen ? styles.menuOpen : ''}`}>
          {/* Mobile Top Bar */}
          <div className={styles.mobileTopBar}>
            <div className={styles.mobileToggles}>
                <button className={styles.mobileToggleBtn} onClick={toggleTheme}>
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
                <button className={styles.mobileToggleBtn} onClick={toggleLang}>
                  <Languages size={20} />
                  <span>{lang === 'en' ? 'AR' : 'EN'}</span>
                </button>
            </div>
            {/* The close button is handled by .menuToggleOpen positioning */}
          </div>

          <div className={styles.linksContainer}>
            <Link 
              href="/" 
              className={`${styles.link} ${pathname === '/' ? styles.active : ''} ${isMenuOpen ? 'mobileLinkAnim' : ''}`} 
              onClick={() => setIsMenuOpen(false)}
              style={{ animationDelay: '0.1s' }}
            >
              <div className={styles.linkIcon}><Home size={20} /></div>
              <span className={styles.linkLabel}>{t.nav.home}</span>
            </Link>

            <div 
              className={`${styles.dropdown} ${isMenuOpen ? 'mobileLinkAnim' : ''}`}
              onMouseEnter={() => window.innerWidth > 1100 && setIsToolsOpen(true)}
              onMouseLeave={() => window.innerWidth > 1100 && setIsToolsOpen(false)}
              style={{ animationDelay: '0.2s' }}
            >
              <button 
                className={`${styles.link} ${styles.dropdownBtn} ${toolLinks.some(l => pathname === l.path) ? styles.active : ''} ${isToolsOpen ? styles.dropdownOpen : ''}`}
                onClick={() => setIsToolsOpen(!isToolsOpen)}
              >
                <div className={styles.linkIcon}><Activity size={20} /></div>
                <span className={styles.linkLabel}>Tools</span>
                <ChevronDown size={16} className={`${styles.chevron} ${isToolsOpen ? styles.rotated : ''}`} />
              </button>
              
              <div className={`${styles.dropdownContent} ${isToolsOpen ? styles.show : ''}`}>
                <div className={styles.dropdownInner}>
                  {toolLinks.map((link, idx) => (
                    <Link 
                      key={link.path} 
                      href={link.path}
                      className={`${styles.dropdownLink} ${pathname === link.path ? styles.active : ''}`}
                      onClick={() => setIsMenuOpen(false)}
                      style={{ animationDelay: `${0.3 + idx * 0.05}s` }}
                    >
                      <span className={styles.subLinkIcon}>{link.icon}</span>
                      <span className={styles.subLinkLabel}>{link.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {secondaryLinks.map((link, idx) => (
              <Link 
                key={link.path} 
                href={link.path}
                className={`${styles.link} ${pathname === link.path ? styles.active : ''} ${isMenuOpen ? 'mobileLinkAnim' : ''}`}
                onClick={() => setIsMenuOpen(false)}
                style={{ animationDelay: `${0.35 + idx * 0.05}s` }}
              >
                <div className={styles.linkIcon}>{link.icon}</div>
                <span className={styles.linkLabel}>{link.name}</span>
              </Link>
            ))}

            {isAdmin && (
              <Link 
                href="/admin" 
                className={`${styles.link} ${styles.adminLink} ${pathname === '/admin' ? styles.active : ''} ${isMenuOpen ? 'mobileLinkAnim' : ''}`}
                onClick={() => setIsMenuOpen(false)}
                style={{ animationDelay: `${0.35 + secondaryLinks.length * 0.05}s` }}
              >
                <div className={styles.linkIcon}><Shield size={20} /></div>
                <span className={styles.linkLabel}>{t.nav.admin}</span>
              </Link>
            )}
            
            <button 
              onClick={handleLogout} 
              className={`${styles.logoutBtn} ${styles.mobileOnlyLogout} ${isMenuOpen ? 'mobileLinkAnim' : ''}`}
              style={{ animationDelay: `${0.4 + secondaryLinks.length * 0.05}s` }}
            >
              <LogOut size={20} /> <span>{t.nav.logout}</span>
            </button>
          </div>
        </div>

        <div className={styles.desktopControls}>
          <div className={styles.toggleGroup}>
            <button className={styles.toggleBtn} onClick={toggleTheme} title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}>
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className={styles.toggleBtn} onClick={toggleLang} title={lang === 'en' ? 'Arabic' : 'English'}>
              <div className={styles.langIconGroup}>
                <Languages size={18} />
                <span className={styles.langLabelSmall}>{lang === 'en' ? 'AR' : 'EN'}</span>
              </div>
            </button>
          </div>
          <button onClick={handleLogout} className={styles.logoutBtnDesktop}>
            <LogOut size={18} />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
