'use client';

import { useState } from 'react';
import { Activity, Play, RefreshCw, Terminal as TerminalIcon, Monitor } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import QuizWidget from '@/components/QuizWidget';
import TerminalSimulator from '@/components/TerminalSimulator';
import styles from '../page.module.css';

export default function PingPage() {
  const { t } = useLang();
  const [target, setTarget] = useState('google.com');
  const [simType, setSimType] = useState('success');
  const [output, setOutput] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeTab, setActiveTab] = useState('gui'); // 'gui' or 'terminal'

  const runSimulation = async () => {
    setIsSimulating(true);
    setOutput('');
    let result = `Pinging ${target} with 32 bytes of data:\n\n`;
    for (let i = 1; i <= 4; i++) {
      await new Promise(res => setTimeout(res, 600));
      if (simType === 'success') {
        const ms = Math.floor(Math.random() * 30) + 10;
        result += `Reply from ${target}: bytes=32 time=${ms}ms TTL=55\n`;
      } else if (simType === 'timeout') {
        result += `Request timed out.\n`;
      } else {
        result += i % 2 === 0 ? `Request timed out.\n` : `Reply from ${target}: bytes=32 time=${Math.floor(Math.random() * 80) + 50}ms TTL=55\n`;
      }
      setOutput(result);
    }
    result += `\n--- ${target} ping statistics ---\n`;
    if (simType === 'success') result += `4 packets transmitted, 4 received, 0% packet loss\n`;
    else if (simType === 'timeout') result += `4 packets transmitted, 0 received, 100% packet loss\n`;
    else result += `4 packets transmitted, 2 received, 50% packet loss\n`;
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
          body: JSON.stringify({ command: cmd === 'ping' ? 'ping' : cmd, target: cmdTarget })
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
          const chunk = decoder.decode(value, { stream: true });
          // Note: The terminal component's addLine appends content.
          // Since chunks might not be full lines, we handle that in the terminal or here.
          // For simplicity, let's just append the raw chunk text.
          addLine(chunk, 'stream');
        }
      } catch (err) {
        addLine('Failed to connect to terminal backend.');
      }
    } else {
      addLine(`Command not recognized: ${cmd}. Try 'ping [host]', 'help', or 'clear'`);
    }
  };

  return (
    <div className="container fade-in">
      <div className="bg-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      <header className="page-header">
        <h1>{t.ping.title}</h1>
        <p>{t.ping.subtitle}</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.contentColumn}>
          <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--heading-color)' }}>{t.ping.whatTitle}</h2>
            <ul className={styles.resultList}>
              {t.ping.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
          
          <div className="glass-panel" style={{ padding: '32px', borderLeft: '4px solid #58a6ff' }}>
            <h2 style={{ marginBottom: '16px', color: '#58a6ff' }}>{t.ping.exampleTitle}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '20px' }}>{t.ping.exampleDesc}</p>
            <div className={styles.diagnosticBox}>
              <h4 style={{ color: 'var(--heading-color)', marginBottom: '8px' }}>Diagnostic Process:</h4>
              <p style={{ color: 'var(--text-color)' }}>{t.ping.diagnosticProcess}</p>
            </div>
          </div>
        </div>

        <div className={styles.simulatorColumn}>
          <div className={`glass-panel ${styles.simulator}`}>
            <div className={styles.simHeader}>
              <TerminalIcon size={20} /> {t.ping.simTitle}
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
                    placeholder={t.ping.target} 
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
                    <option value="success">{t.ping.success}</option>
                    <option value="timeout">{t.ping.timeout}</option>
                    <option value="loss">{t.ping.packetLoss}</option>
                  </select>
                  <button className="btn-primary" onClick={runSimulation} disabled={isSimulating} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {isSimulating ? <><RefreshCw size={16} className={styles.spin} /> {t.ping.running}</> : <><Play size={16} /> {t.ping.run}</>}
                  </button>
                </div>
                <div className="terminal-window" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, flexGrow: 1, border: 'none' }}>
                  {output || `$ ping ${target}\nReady to simulate...`}
                </div>
              </>
            ) : (
              <div className={styles.terminalWrapper}>
                <TerminalSimulator 
                  initialMessage="Welcome to the Interactive Terminal. Type 'ping [host]' to begin."
                  onExecute={handleTerminalExecute}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '60px' }}>
        <QuizWidget tool="ping" />
      </div>
    </div>
  );
}
