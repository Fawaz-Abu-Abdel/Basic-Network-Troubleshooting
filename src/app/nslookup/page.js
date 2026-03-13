'use client';

import { useState } from 'react';
import { Globe, Play, RefreshCw, Terminal as TerminalIcon, Monitor } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import QuizWidget from '@/components/QuizWidget';
import TerminalSimulator from '@/components/TerminalSimulator';
import styles from '../page.module.css';

export default function NSLookupPage() {
  const { t } = useLang();
  const [target, setTarget] = useState('google.com');
  const [simType, setSimType] = useState('a');
  const [output, setOutput] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeTab, setActiveTab] = useState('gui'); // 'gui' or 'terminal'

  const runSimulation = async () => {
    setIsSimulating(true);
    setOutput('');
    let result = `Server:  dns.local\nAddress: 192.168.1.1\n\n`;
    await new Promise(res => setTimeout(res, 800));
    if (simType === 'a') {
      result += `Non-authoritative answer:\nName:    ${target}\nAddress: 142.250.185.206\nAddress: 142.250.185.238\n`;
    } else if (simType === 'mx') {
      result += `Non-authoritative answer:\n${target}\tMX preference = 10, mail exchanger = smtp1.${target}\n${target}\tMX preference = 20, mail exchanger = smtp2.${target}\n`;
    } else {
      result += `** server can't find ${target}: NXDOMAIN\n\n*** ${target} does not exist in DNS records.\n`;
    }
    setOutput(result);
    setIsSimulating(false);
  };

  const handleTerminalExecute = async (command, addLine) => {
    const parts = command.trim().toLowerCase().split(' ');
    const cmd = parts[0];
    const cmdTarget = parts[1];

    if (['ping', 'tracert', 'nslookup', 'netstat'].includes(cmd)) {
      try {
        const response = await fetch('/api/terminal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: cmd, target: cmdTarget })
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
      addLine(`Command not recognized: ${cmd}. Try 'nslookup [domain]', 'help', or 'clear'`);
    }
  };

  return (
    <div className="container fade-in">
      <div className="bg-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      <header className="page-header">
        <h1>{t.nslookup.title}</h1>
        <p>{t.nslookup.subtitle}</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.contentColumn}>
          <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--heading-color)' }}>{t.nslookup.whatTitle}</h2>
            <ul className={styles.resultList}>
              {t.nslookup.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>

          <div className="glass-panel" style={{ padding: '32px', borderLeft: '4px solid #3fb950' }}>
            <h2 style={{ marginBottom: '16px', color: '#3fb950' }}>{t.nslookup.exampleTitle}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '20px' }}>{t.nslookup.exampleDesc}</p>
            <div className={styles.diagnosticBox}>
              <h4 style={{ color: 'var(--heading-color)', marginBottom: '8px' }}>Diagnostic Process:</h4>
              <p style={{ color: 'var(--text-color)' }}>{t.nslookup.diagnosticProcess}</p>
            </div>
          </div>
        </div>

        <div className={styles.simulatorColumn}>
          <div className={`glass-panel ${styles.simulator}`}>
            <div className={styles.simHeader}>
              <TerminalIcon size={20} /> {t.nslookup.simTitle}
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
                    placeholder={t.nslookup.target} 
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
                    <option value="a">{t.nslookup.aRecord}</option>
                    <option value="mx">{t.nslookup.mxRecord}</option>
                    <option value="nxdomain">{t.nslookup.nxdomain}</option>
                  </select>
                  <button className="btn-primary" onClick={runSimulation} disabled={isSimulating} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {isSimulating ? <><RefreshCw size={16} className={styles.spin} /> {t.nslookup.running}</> : <><Play size={16} /> {t.nslookup.run}</>}
                  </button>
                </div>
                <div className="terminal-window" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, flexGrow: 1, border: 'none' }}>
                  {output || `$ nslookup ${target}\nReady to simulate...`}
                </div>
              </>
            ) : (
              <div className={styles.terminalWrapper}>
                <TerminalSimulator 
                  initialMessage="Interactive Terminal ready. Type 'nslookup [domain]' to query DNS records."
                  onExecute={handleTerminalExecute}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '60px' }}>
        <QuizWidget tool="nslookup" />
      </div>
    </div>
  );
}
