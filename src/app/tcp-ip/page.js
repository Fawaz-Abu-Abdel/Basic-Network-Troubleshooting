'use client';

import { Layers, Globe, Zap, Network, Share2 } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import styles from '../page.module.css';
import QuizWidget from '@/components/QuizWidget';

export default function TcpIpPage() {
  const { t } = useLang();

  const icons = [
    <Globe size={32} key="g" />,
    <Zap size={32} key="z" />,
    <Network size={32} key="n" />,
    <Share2 size={32} key="s" />,
  ];
  const colors = ['#58a6ff', '#bc8cff', '#3fb950', '#ff7b72'];

  return (
    <div className="container fade-in">
      <div className="bg-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      <header className="page-header">
        <h1>{t.tcpIp.title}</h1>
        <p>{t.tcpIp.subtitle}</p>
      </header>

      <section className={styles.layersGrid}>
        {t.tcpIp.layers.map((layer, i) => (
          <div key={i} className={`glass-panel ${styles.layerCard}`}>
            <div className={styles.layerIcon} style={{ color: colors[i], background: `${colors[i]}15` }}>
              {icons[i]}
            </div>
            <div className={styles.layerContent}>
              <div className={styles.layerHeader}>
                <span className={styles.layerNumber}>Layer {4 - i}</span>
                <h3>{layer.name}</h3>
              </div>
              <p className={styles.layerDesc}>{layer.desc}</p>
              <div className={styles.protocolBadge}>
                <strong>Protocols:</strong> {layer.protocols}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className={styles.visualStack}>
        <div className={`glass-panel ${styles.stackDiagram}`}>
          <h2>{t.tcpIp.layersTitle}</h2>
          <div className={styles.stackVisual}>
            {t.tcpIp.layers.map((layer, i) => (
              <div 
                key={i} 
                className={styles.stackLevel} 
                style={{ 
                  '--level-color': colors[i],
                  width: `${100 - i * 5}%`
                }}
              >
                <div className={styles.stackLevelContent}>
                  <div className={styles.stackLevelIcon} style={{ color: colors[i], background: `${colors[i]}15` }}>
                    {icons[i]}
                  </div>
                  <div className={styles.stackLevelHeader}>
                    <span className={styles.stackLevelNumber}>Layer {4 - i}</span>
                    <h3 className={styles.stackLevelName}>{layer.name}</h3>
                  </div>
                  <p className={styles.stackLevelDesc}>{layer.desc}</p>
                  <div className={styles.stackLevelProtocols}>{layer.protocols}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ marginTop: '60px' }}>
        <QuizWidget tool="tcp-ip" />
      </div>
    </div>
  );
}
