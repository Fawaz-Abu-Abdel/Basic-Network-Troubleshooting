'use client';

import { useState } from 'react';
import { Network, Play, RefreshCw, Terminal as TerminalIcon, Monitor } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import QuizWidget from '@/components/QuizWidget';
import TerminalSimulator from '@/components/TerminalSimulator';
import styles from '../page.module.css';

export default function NetstatPage() {
  const { t } = useLang();
  const [isSimulating, setIsSimulating] = useState(false);
  const [simType, setSimType] = useState('active');
  const [output, setOutput] = useState('');
  const [activeTab, setActiveTab] = useState('gui'); // 'gui' or 'terminal'

  const runSimulation = async () => {
    setIsSimulating(true);
    setOutput('');
    await new Promise(res => setTimeout(res, 600));
    let result = '';
    if (simType === 'active') {
      result = `Active Connections\n\n  Proto  Local Address          Foreign Address        State\n  TCP    192.168.1.5:52341      142.250.185.206:443    ESTABLISHED\n  TCP    192.168.1.5:52342      13.107.42.14:443       ESTABLISHED\n  TCP    192.168.1.5:52350      151.101.1.69:443       ESTABLISHED\n  UDP    192.168.1.5:5353       *:*\n  UDP    0.0.0.0:68             *:*\n`;
    } else if (simType === 'listening') {
      result = `Active Connections\n\n  Proto  Local Address          Foreign Address        State\n  TCP    0.0.0.0:80             0.0.0.0:0              LISTENING\n  TCP    0.0.0.0:443            0.0.0.0:0              LISTENING\n  TCP    0.0.0.0:3306           0.0.0.0:0              LISTENING\n  TCP    0.0.0.0:22             0.0.0.0:0              LISTENING\n  TCP    127.0.0.1:3000         0.0.0.0:0              LISTENING\n`;
    } else {
      result = `Active Connections\n\n  Proto  Local Address          Foreign Address        State\n  TCP    192.168.1.5:52341      142.250.185.206:443    ESTABLISHED\n  TCP    192.168.1.5:52400      203.0.113.50:4444      ESTABLISHED  ⚠ SUSPICIOUS!\n  TCP    0.0.0.0:4444           0.0.0.0:0              LISTENING    ⚠ UNKNOWN PORT!\n  TCP    192.168.1.5:52350      151.101.1.69:443       ESTABLISHED\n\n⚠ Warning: Port 4444 is commonly associated with malware (e.g., Metasploit default listener).\n`;
    }
    setOutput(result);
    setIsSimulating(false);
  };

  const handleTerminalExecute = async (command, addLine) => {
    const parts = command.trim().toLowerCase().split(' ');
    const cmd = parts[0];

    if (['ping', 'tracert', 'nslookup', 'netstat'].includes(cmd)) {
      try {
        const response = await fetch('/api/terminal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: 'netstat' })
        });

        if (!response.ok) {
          const error = await response.json();
          addLine(`Error: ${error.error}`);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          addLine(decoder.decode(value, { stream: true }), 'stream');
        }
      } catch (err) {
        addLine('Failed to connect to terminal backend.');
      }
    } else {
      addLine(`Command not recognized: ${cmd}. Try 'netstat', 'help', or 'clear'`);
    }
  };

  return (
    <div className="container fade-in">
      <div className="bg-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      <header className="page-header">
        <h1>{t.netstat.title}</h1>
        <p>{t.netstat.subtitle}</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.contentColumn}>
          <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--heading-color)' }}>{t.netstat.whatTitle}</h2>
            <ul className={styles.resultList}>
              {t.netstat.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>

          <div className="glass-panel" style={{ padding: '32px', borderLeft: '4px solid #ff7b72' }}>
            <h2 style={{ marginBottom: '16px', color: '#ff7b72' }}>{t.netstat.exampleTitle}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '20px' }}>{t.netstat.exampleDesc}</p>
            <div className={styles.diagnosticBox}>
              <h4 style={{ color: 'var(--heading-color)', marginBottom: '8px' }}>Diagnostic Process:</h4>
              <p style={{ color: 'var(--text-color)' }}>{t.netstat.diagnosticProcess}</p>
            </div>
          </div>
        </div>

        <div className={styles.simulatorColumn}>
          <div className={`glass-panel ${styles.simulator}`}>
            <div className={styles.simHeader}>
              <TerminalIcon size={20} /> {t.netstat.simTitle}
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
                  <select 
                    className={styles.simSelect} 
                    value={simType} 
                    onChange={e => setSimType(e.target.value)}
                    style={{ flex: 1, minWidth: '200px' }}
                  >
                    <option value="active">{t.netstat.activeConnections}</option>
                    <option value="listening">{t.netstat.listeningPorts}</option>
                    <option value="suspicious">{t.netstat.suspicious}</option>
                  </select>
                  <button className="btn-primary" onClick={runSimulation} disabled={isSimulating} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {isSimulating ? <><RefreshCw size={16} className={styles.spin} /> {t.netstat.running}</> : <><Play size={16} /> {t.netstat.run}</>}
                  </button>
                </div>
                <div className="terminal-window" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, flexGrow: 1, border: 'none' }}>
                  {output || `$ netstat -an\nReady to simulate...`}
                </div>
              </>
            ) : (
              <div className={styles.terminalWrapper}>
                <TerminalSimulator 
                  initialMessage="Interactive Terminal ready. Type 'netstat' to list active connections."
                  onExecute={handleTerminalExecute}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '60px' }}>
        <QuizWidget tool="netstat" />
      </div>
    </div>
  );
}
