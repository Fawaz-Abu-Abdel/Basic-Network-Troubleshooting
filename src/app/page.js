'use client';

import Link from 'next/link';
import { Activity, Route, Globe, Network, ShieldCheck, ArrowRight } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import styles from './page.module.css';

export default function Home() {
  const { t } = useLang();

  const tools = [
    { title: t.nav.ping, icon: <Activity size={32} />, desc: t.home.pingDesc, path: '/ping', color: '#58a6ff' },
    { title: t.nav.traceroute, icon: <Route size={32} />, desc: t.home.tracerouteDesc, path: '/traceroute', color: '#bc8cff' },
    { title: t.nav.nslookup, icon: <Globe size={32} />, desc: t.home.nslookupDesc, path: '/nslookup', color: '#3fb950' },
    { title: t.nav.netstat, icon: <Network size={32} />, desc: t.home.netstatDesc, path: '/netstat', color: '#ff7b72' },
  ];

  return (
    <div className="container fade-in">
      <header className="page-header">
        <h1>{t.home.title}</h1>
        <p>{t.home.subtitle}</p>
      </header>

      <section className={styles.diagramSection}>
        <div className={`glass-panel ${styles.diagramContainer}`}>
          <h2>{t.home.processTitle}</h2>
          <div className={styles.processFlow}>
            <div className={styles.processStep}>
              <div className={styles.stepNumber}>1</div>
              <h3>{t.home.detect}</h3>
              <p>{t.home.detectDesc}</p>
              <span className={styles.stepTool}>Ping</span>
            </div>
            <ArrowRight className={styles.arrowIcon} size={24} />
            <div className={styles.processStep}>
              <div className={styles.stepNumber}>2</div>
              <h3>{t.home.locate}</h3>
              <p>{t.home.locateDesc}</p>
              <span className={styles.stepTool}>Traceroute</span>
            </div>
            <ArrowRight className={styles.arrowIcon} size={24} />
            <div className={styles.processStep}>
              <div className={styles.stepNumber}>3</div>
              <h3>{t.home.resolve}</h3>
              <p>{t.home.resolveDesc}</p>
              <span className={styles.stepTool}>NSLookup</span>
            </div>
            <ArrowRight className={styles.arrowIcon} size={24} />
            <div className={styles.processStep}>
              <div className={styles.stepNumber}>4</div>
              <h3>{t.home.analyze}</h3>
              <p>{t.home.analyzeDesc}</p>
              <span className={styles.stepTool}>Netstat</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.toolsGrid}>
        {tools.map((tool) => (
          <Link href={tool.path} key={tool.path} className={`glass-panel ${styles.toolCard}`}>
            <div className={styles.toolIcon} style={{ color: tool.color, background: `${tool.color}15` }}>
              {tool.icon}
            </div>
            <h2>{tool.title}</h2>
            <p>{tool.desc}</p>
            <div className={styles.learnMore}>
              {t.home.learnMore} <ArrowRight size={16} />
            </div>
          </Link>
        ))}
      </section>

      <section className={styles.ctaSection}>
        <div className={`glass-panel ${styles.ctaPanel}`}>
          <ShieldCheck size={48} className={styles.ctaIcon} />
          <h2>{t.home.ctaTitle}</h2>
          <p>{t.home.ctaDesc}</p>
          <Link href="/best-practices">
            <button className="btn-primary">{t.home.ctaButton}</button>
          </Link>
        </div>
      </section>
    </div>
  );
}
