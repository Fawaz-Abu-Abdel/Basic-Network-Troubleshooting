'use client';

import { ShieldCheck, Server, Search, Activity, Lock } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import styles from '../page.module.css';
import QuizWidget from '@/components/QuizWidget';

export default function BestPracticesPage() {
  const { t } = useLang();

  const icons = [
    <Search size={32} key="s" />,
    <Server size={32} key="sv" />,
    <Lock size={32} key="l" />,
    <Activity size={32} key="a" />,
  ];
  const colors = ['#58a6ff', '#3fb950', '#ff7b72', '#bc8cff'];

  return (
    <div className="container fade-in">
      <header className="page-header">
        <h1>{t.bestPractices.title}</h1>
        <p>{t.bestPractices.subtitle}</p>
      </header>

      <div className={styles.practicesGrid}>
        {t.bestPractices.sections.map((section, i) => (
          <div key={i} className={`glass-panel ${styles.practiceCard}`}>
            <div className={styles.practiceIcon} style={{ color: colors[i], background: `${colors[i]}15` }}>
              {icons[i]}
            </div>
            <h3 style={{ marginBottom: '12px', color: 'var(--heading-color)' }}>{section.title}</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>{section.desc}</p>
          </div>
        ))}
      </div>

      <section style={{ marginTop: '80px' }}>
        <h2 style={{ marginBottom: '32px', textAlign: 'center', color: 'var(--heading-color)' }}>{t.bestPractices.workflowTitle}</h2>
        <div className={styles.workflowSteps}>
          {t.bestPractices.workflowSteps.map((step, i) => (
            <div key={i} className={styles.workflowStep}>
              <div className={styles.stepNum}>{step.title}</div>
              <p style={{ color: 'var(--text-muted)' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div style={{ marginTop: '60px' }}>
        <QuizWidget tool="best-practices" />
      </div>
    </div>
  );
}
