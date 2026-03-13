'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Users, Clock, Award, ChevronRight } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import styles from '../admin/page.module.css'; // Reusing admin styles
import Link from 'next/link';

export default function ResultsPage() {
  const { t } = useLang();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('anonymous');

  useEffect(() => {
    const user = document.cookie.split('; ').find(row => row.startsWith('auth_user='))?.split('=')[1] || 'anonymous';
    setUsername(user);
    fetchResults(user);
  }, []);

  const fetchResults = async (user) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/results?username=${user}`);
      const data = await res.json();
      if (data.success) setResults(data.data);
    } catch (error) {
      console.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const getColor = (pct) => {
    if (pct >= 80) return 'var(--success-color)';
    if (pct >= 50) return '#f59e0b';
    return 'var(--error-color)';
  };

  return (
    <div className="container fade-in">
      <header className="page-header">
        <h1><Award size={40} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '16px', color: 'var(--primary-color)' }} />{t.admin.resultsTab}</h1>
        <p>{username === 'anonymous' ? 'Your troubleshooting quiz performance' : `Performance results for ${username}`}</p>
      </header>

      {loading ? (
        <div className={styles.loading}>{t.admin.loading}</div>
      ) : results.length === 0 ? (
        <div className={`glass-panel ${styles.emptyState}`}>
          <BarChart3 size={48} />
          <p>{t.admin.noResults}</p>
          <Link href="/" className="btn-primary" style={{ marginTop: '20px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Start a Tool Guide <ChevronRight size={16} />
          </Link>
        </div>
      ) : (
        <div className={styles.scoreGrid}>
          {results.map((r) => (
            <div key={r.result_id} className={styles.scoreCard}>
              <div className={styles.scoreHeader}>
                <h3><span className={styles.toolBadge}>{r.tool}</span></h3>
                <span className={styles.scorePercentage}>{r.percentage}%</span>
              </div>
              <div className={styles.scoreBar}>
                <div className={styles.scoreBarFill} style={{ width: `${r.percentage}%`, background: getColor(r.percentage) }} />
              </div>
              <div className={styles.scoreMeta}>
                <span><Clock size={14} style={{ verticalAlign: 'middle', marginInlineEnd: '4px' }} /> {r.completed_at ? new Date(r.completed_at).toLocaleDateString() : '—'}</span>
                <span>{r.score} / {r.total} {t.admin.correctAnswers}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <section style={{ marginTop: '60px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--heading-color)', marginBottom: '16px' }}>Ready for more?</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Explore other network tools and test your knowledge again to improve your score.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <Link href="/ping" className="btn-secondary">Ping</Link>
          <Link href="/traceroute" className="btn-secondary">Traceroute</Link>
          <Link href="/nslookup" className="btn-secondary">NSLookup</Link>
          <Link href="/netstat" className="btn-secondary">Netstat</Link>
        </div>
      </section>
    </div>
  );
}
