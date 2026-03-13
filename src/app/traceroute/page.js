'use client';

import { useState } from 'react';
import { Route, Play, RefreshCw, Terminal as TerminalIcon, Monitor } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import QuizWidget from '@/components/QuizWidget';
import TerminalSimulator from '@/components/TerminalSimulator';
import styles from '../page.module.css';

export default function TraceroutePage() {
  const { t } = useLang();
  const [target, setTarget] = useState('google.com');
  const [simType, setSimType] = useState('normal');
  const [output, setOutput] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeTab, setActiveTab] = useState('gui'); // 'gui' or 'terminal'

  const runSimulation = async () => {
    setIsSimulating(true);
    setOutput('');
    let result = `traceroute to ${target}, 30 hops max, 60 byte packets\n\n`;
    const hops = simType === 'failure' ? 8 : 12;
    for (let i = 1; i <= hops; i++) {
      await new Promise(res => setTimeout(res, 400));
      if (simType === 'normal') {
        const ms = (i * 3 + Math.random() * 10).toFixed(1);
        result += ` ${i}  router-${i}.isp.net (10.0.${i}.1)  ${ms} ms\n`;
      } else if (simType === 'congestion' && i === 5) {
        result += ` ${i}  congested-hop.isp.net (10.0.${i}.1)  289.5 ms  !! HIGH LATENCY\n`;
      } else if (simType === 'failure' && i >= 6) {
        result += ` ${i}  * * *  Request timed out\n`;
      } else {
        const ms = (i * 3 + Math.random() * 10).toFixed(1);
        result += ` ${i}  router-${i}.isp.net (10.0.${i}.1)  ${ms} ms\n`;
      }
      setOutput(result);
    }
    if (simType === 'normal') result += `\nTrace complete to ${target}.\n`;
    else if (simType === 'congestion') result += `\nTrace complete. Note: Hop 5 shows high latency.\n`;
    else result += `\nTrace failed. Packets dropped after hop 5.\n`;
    setOutput(result);
    setIsSimulating(false);
  };

  const handleTerminalExecute = async (command, addLine) => {
    const parts = command.trim().toLowerCase().split(' ');
    const cmd = parts[0];
    const cmdTarget = parts[1];

    if (['ping', 'tracert', 'traceroute', 'nslookup', 'netstat'].includes(cmd)) {
      try {
        const response = await fetch('/api/terminal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            command: (cmd === 'traceroute' || cmd === 'tracert') ? 'tracert' : cmd, 
            target: cmdTarget 
          })
        });

        if (!response.ok) {
          const error = await response.json();
          addLine(`Error: ${error.error}`);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextEncoder().constructor.name === 'TextEncoder' ? new TextDecoder() : new TextDecoder();
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          addLine(decoder.decode(value, { stream: true }), 'stream');
        }
      } catch (err) {
        addLine('Failed to connect to terminal backend.');
      }
    } else {
      addLine(`Command not recognized: ${cmd}. Try 'traceroute [host]', 'help', or 'clear'`);
    }
  };

  return (
    <div className="container fade-in">
      <div className="bg-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      <header className="page-header">
        <h1>{t.traceroute.title}</h1>
        <p>{t.traceroute.subtitle}</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.contentColumn}>
          <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--heading-color)' }}>{t.traceroute.whatTitle}</h2>
            <ul className={styles.resultList}>
              {t.traceroute.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>

          <div className="glass-panel" style={{ padding: '32px', borderLeft: '4px solid #bc8cff' }}>
            <h2 style={{ marginBottom: '16px', color: '#bc8cff' }}>{t.traceroute.exampleTitle}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '20px' }}>{t.traceroute.exampleDesc}</p>
            <div className={styles.diagnosticBox}>
              <h4 style={{ color: 'var(--heading-color)', marginBottom: '8px' }}>Diagnostic Process:</h4>
              <p style={{ color: 'var(--text-color)' }}>{t.traceroute.diagnosticProcess}</p>
            </div>
          </div>
        </div>

        <div className={styles.simulatorColumn}>
          <div className={`glass-panel ${styles.simulator}`}>
            <div className={styles.simHeader}>
              <TerminalIcon size={20} /> {t.traceroute.simTitle}
            </div>

            <div className={styles.simTabs}>
              <button 
                className={`${styles.tabBtn} ${activeTab === 'gui' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('gui')}
              >
                <Monitor size={16} /> GUI
              </button>
              <button 
                className={`${styles.tabBtn} ${activeTab === 'terminal' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('terminal')}
              >
                <TerminalIcon size={16} /> Terminal
              </button>
            </div>

            {activeTab === 'gui' ? (
              <>
                <div className={styles.simControls} style={{ padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', background: 'rgba(13, 17, 23, 0.4)' }}>
                  <input 
                    type="text" 
                    placeholder={t.traceroute.target} 
                    value={target} 
                    onChange={e => setTarget(e.target.value)} 
                    style={{ flex: 1, minWidth: '200px' }}
                  />
                  <select 
                    className={styles.simSelect} 
                    value={simType} 
                    onChange={e => setSimType(e.target.value)}
                    style={{ flex: 1, minWidth: '200px' }}
                  >
                    <option value="normal">{t.traceroute.normalRoute}</option>
                    <option value="congestion">{t.traceroute.congestion}</option>
                    <option value="failure">{t.traceroute.failure}</option>
                  </select>
                  <button className="btn-primary" onClick={runSimulation} disabled={isSimulating} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {isSimulating ? <><RefreshCw size={16} className={styles.spin} /> {t.traceroute.running}</> : <><Play size={16} /> {t.traceroute.run}</>}
                  </button>
                </div>
                <div className="terminal-window" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, flexGrow: 1, border: 'none' }}>
                  {output || `$ traceroute ${target}\nReady to simulate...`}
                </div>
              </>
            ) : (
              <div className={styles.terminalWrapper}>
                <TerminalSimulator 
                  initialMessage="Interactive Terminal ready. Type 'traceroute [host]' to map the path."
                  onExecute={handleTerminalExecute}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '60px' }}>
        <QuizWidget tool="traceroute" />
      </div>
    </div>
  );
}
