'use client';

import { useState, useEffect } from 'react';
import { 
  Play, 
  CheckCircle2, 
  XCircle, 
  Activity, 
  Route, 
  Globe, 
  AlertCircle, 
  Terminal as TerminalIcon, 
  Search,
  ChevronRight,
  Shield,
  Zap
} from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import styles from '../page.module.css';

export default function SimulationPage() {
  const { t } = useLang();
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(null);
  const [step, setStep] = useState(0);
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('idle'); // 'idle', 'running', 'success', 'error'

  const scenarioData = [
    {
      id: 'connectivity',
      logSteps: [
        [
          { type: 'cmd', msg: 'ping file-server.local -n 4' },
          { type: 'info', msg: 'Pinging file-server.local [10.0.5.20] with 32 bytes of data:' },
          { type: 'info', msg: 'Request timed out.' },
          { type: 'info', msg: 'Request timed out.' },
          { type: 'info', msg: 'Request timed out.' },
          { type: 'info', msg: 'Request timed out.' },
          { type: 'error', msg: 'Ping statistics: Sent = 4, Received = 0, Lost = 4 (100% loss)' }
        ],
        [
          { type: 'cmd', msg: 'tracert 10.0.5.20' },
          { type: 'info', msg: 'Tracing route to 10.0.5.20 over a maximum of 30 hops:' },
          { type: 'info', msg: ' 1    <1 ms    <1 ms    <1 ms  192.168.1.1' },
          { type: 'info', msg: ' 2    1 ms     1 ms     1 ms   10.0.1.1' },
          { type: 'info', msg: ' 3    2 ms     1 ms     2 ms   10.0.5.1 (Department Gateway)' },
          { type: 'error', msg: ' 4    *        *        *     Request timed out.' },
          { type: 'success', msg: 'Block detected at 10.0.5.1 gateway firewall.' }
        ],
        [
          { type: 'cmd', msg: 'netstat -an | findstr 10.0.5.20' },
          { type: 'info', msg: 'TCP    192.168.1.45:54231    10.0.5.20:445    SYN_SENT' },
          { type: 'info', msg: 'TCP    192.168.1.45:54232    10.0.5.20:445    SYN_SENT' },
          { type: 'success', msg: 'Diagnosis confirmed: Client is sending requests, but receiving no ACK from server due to firewall block.' }
        ]
      ]
    },
    {
      id: 'dns',
      logSteps: [
        [
          { type: 'cmd', msg: 'ping company-vault.com' },
          { type: 'info', msg: 'Pinging company-vault.com [185.22.45.10] with 32 bytes of data:' },
          { type: 'info', msg: 'Reply from 185.22.45.10: bytes=32 time=120ms TTL=48' },
          { type: 'success', msg: 'Target is reachable, but IP 185.22.45.10 looks unfamiliar.' }
        ],
        [
          { type: 'cmd', msg: 'nslookup company-vault.com' },
          { type: 'info', msg: 'Server:  UnKnown' },
          { type: 'info', msg: 'Address:  8.8.8.8' },
          { type: 'info', msg: 'Non-authoritative answer:' },
          { type: 'info', msg: 'Name:    company-vault.com' },
          { type: 'error', msg: 'Address:  185.22.45.10 (BLACKLISTED: Malicious IP detected!)' },
          { type: 'success', msg: 'Critical discovery: DNS record has been hijacked to point to a phishing host.' }
        ],
        [
          { type: 'cmd', msg: 'tracert 185.22.45.10' },
          { type: 'info', msg: 'Tracing route to 185.22.45.10:' },
          { type: 'info', msg: ' 1    1 ms     1 ms     1 ms   Local-Gateway [192.168.1.1]' },
          { type: 'info', msg: ' 2    15 ms    12 ms    14 ms  ISP-Router [15.1.0.12]' },
          { type: 'error', msg: ' 3    112 ms   115 ms   118 ms Unknown-Proxy [92.45.2.1]' },
          { type: 'success', msg: 'Traffic is being routed through an offshore proxy node.' }
        ]
      ]
    },
    {
      id: 'security',
      logSteps: [
        [
          { type: 'cmd', msg: 'netstat -ano' },
          { type: 'info', msg: 'Proto  Local Address          Foreign Address        State           PID' },
          { type: 'info', msg: 'TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       840' },
          { type: 'info', msg: 'TCP    192.168.1.45:49670     172.217.16.174:443     ESTABLISHED     4512' },
          { type: 'error', msg: 'TCP    192.168.1.45:50122     91.233.11.4:6666       ESTABLISHED     2190' },
          { type: 'success', msg: 'Alert: Active connection to malicious port 6666 detected.' }
        ],
        [
          { type: 'cmd', msg: 'tasklist /fi "pid eq 2190"' },
          { type: 'info', msg: 'Image Name                     PID Session Name        Session#    Mem Usage' },
          { type: 'info', msg: '========================= ======== ================ =========== =========' },
          { type: 'error', msg: 'update_svc.exe                2190 Console                    1     12,440 K' },
          { type: 'success', msg: 'Suspicious process "update_svc.exe" is maintaining the connection.' }
        ],
        [
          { type: 'cmd', msg: 'ping 91.233.11.4' },
          { type: 'info', msg: 'Pinging 91.233.11.4 with 32 bytes of data:' },
          { type: 'info', msg: 'Reply from 91.233.11.4: bytes=32 time=245ms TTL=42' },
          { type: 'success', msg: 'Command and Control (C2) server is active and reachable.' }
        ]
      ]
    }
  ];

  const handleScenarioSelect = (index) => {
    setSelectedScenarioIndex(index);
    setStep(0);
    setLogs([]);
    setStatus('idle');
  };

  const runStep = (index) => {
    if (index !== step || status === 'running') return;

    setStatus('running');
    const currentScenario = scenarioData[selectedScenarioIndex];
    const stepLogs = currentScenario.logSteps[index];

    // Simulate progressive logging
    let i = 0;
    const interval = setInterval(() => {
      if (i < stepLogs.length) {
        setLogs(prev => [...prev, stepLogs[i]]);
        i++;
      } else {
        clearInterval(interval);
        setStatus('idle');
        if (index === currentScenario.logSteps.length - 1) {
          setStatus('success');
        } else {
          setStep(prev => prev + 1);
        }
      }
    }, 400);
  };

  const reset = () => {
    setSelectedScenarioIndex(null);
    setStep(0);
    setLogs([]);
    setStatus('idle');
  };

  if (selectedScenarioIndex === null) {
    return (
      <div className="container fade-in">
        <header className="page-header">
          <h1>{t.simulation.title}</h1>
          <p>{t.simulation.subtitle}</p>
        </header>

        <div className={styles.layersGrid} style={{ marginTop: '40px' }}>
          {t.simulation.scenarios.map((scenario, i) => (
            <div key={scenario.id} className={`glass-panel ${styles.layerCard}`} onClick={() => handleScenarioSelect(i)}>
              <div className={styles.layerIcon} style={{ 
                color: i === 0 ? '#58a6ff' : i === 1 ? '#bc8cff' : '#3fb950',
                background: 'rgba(255,255,255,0.05)'
              }}>
                {i === 0 ? <Activity /> : i === 1 ? <Globe /> : <Shield />}
              </div>
              <div className={styles.layerHeader}>
                <span className={styles.layerNumber}>{scenario.title}</span>
                <h3>{scenario.id.toUpperCase()}</h3>
              </div>
              <p className={styles.layerDesc}>{scenario.description}</p>
              <button className="btn-primary" style={{ marginTop: 'auto', width: '100%' }}>
                {t.simulation.startSimulation}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentScenario = t.simulation.scenarios[selectedScenarioIndex];

  return (
    <div className="container fade-in">
      <header className="page-header" style={{ marginBottom: '40px' }}>
        <button onClick={reset} className="btn-secondary" style={{ marginBottom: '16px', fontSize: '0.8rem', padding: '6px 12px' }}>
          ← Back to Labs
        </button>
        <h1>{currentScenario.title}</h1>
        <p>{currentScenario.description}</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.contentColumn}>
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--primary-color)' }}>
              <Search size={20} /> {currentScenario.goal}
            </h3>
            
            <div className={styles.workflowSteps}>
              {currentScenario.steps.map((stepText, i) => (
                <div 
                  key={i}
                  className={`${styles.workflowStep} ${step === i ? styles.activeStep : ''}`}
                  onClick={() => runStep(i)}
                  style={{ 
                    cursor: step === i ? 'pointer' : 'default', 
                    opacity: step >= i ? 1 : 0.4,
                    borderLeft: step === i ? '4px solid var(--primary-color)' : '4px solid transparent'
                  }}
                >
                  <div className={styles.stepNum}>
                    {step > i ? <CheckCircle2 size={18} color="#3fb950" /> : <ChevronRight size={18} />}
                    {stepText}
                  </div>
                </div>
              ))}
            </div>

            {status === 'success' && (
              <div className="glass-panel" style={{ 
                marginTop: '40px', 
                padding: '32px',
                borderColor: 'rgba(63, 185, 80, 0.4)', 
                background: 'linear-gradient(135deg, rgba(63, 185, 80, 0.08) 0%, rgba(63, 185, 80, 0.02) 100%)', 
                animation: 'slideInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2), inset 0 0 0 1px rgba(63, 185, 80, 0.1)',
                borderRadius: '24px'
              }}>
                <h3 style={{ color: 'var(--success-color)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.4rem' }}>
                  <div style={{ padding: '8px', background: 'rgba(63, 185, 80, 0.15)', borderRadius: '12px' }}>
                    <Zap size={24} color="var(--success-color)" />
                  </div>
                  {t.simulation.diagnosisResult}
                </h3>
                <p style={{ lineHeight: '1.7', fontSize: '1.1rem', color: 'var(--text-color)', marginBottom: '32px' }}>{currentScenario.solution}</p>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <button className="btn-primary" onClick={reset} style={{ 
                    padding: '12px 28px', 
                    fontSize: '1.05rem', 
                    borderRadius: '12px',
                    background: 'var(--success-color)',
                    boxShadow: '0 8px 20px rgba(63, 185, 80, 0.3)'
                  }}>
                    {t.admin.finishQuiz}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.simulatorColumn}>
          <div className="terminal-window" style={{ height: 'clamp(350px, 50vh, 550px)', display: 'flex', flexDirection: 'column', background: '#05070a', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
            <div className="terminal-header" style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f56' }}></div>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e' }}></div>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27c93f' }}></div>
              </div>
              <span style={{ marginLeft: '12px', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '1px' }}>DIAGNOSTIC_SHELL_V2.0</span>
            </div>
            <div id="terminal-body" style={{ padding: '24px', overflowY: 'auto', flexGrow: 1, fontFamily: '"Fira Code", monospace', fontSize: '0.9rem', scrollBehavior: 'smooth' }}>
              {logs.length === 0 && (
                <div style={{ color: 'rgba(255,255,255,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '16px' }}>
                  <TerminalIcon size={40} />
                  <span>INITIALIZING DIAGNOSTIC SESSION...</span>
                </div>
              )}
              {logs.map((log, i) => {
                if (!log) return null;
                return (
                  <div key={i} style={{ 
                    marginBottom: '10px', 
                    padding: log.type === 'cmd' ? '4px 0' : '0',
                    color: log.type === 'cmd' ? '#fff' : log.type === 'error' ? '#ff7b72' : log.type === 'success' ? '#3fb950' : '#8b949e',
                    borderBottom: log.type === 'success' ? '1px solid rgba(63, 185, 80, 0.2)' : 'none',
                    paddingBottom: log.type === 'success' ? '8px' : '0'
                  }}>
                    {log.type === 'cmd' ? <span style={{ color: 'var(--primary-color)', marginRight: '10px' }}>$</span> : ''}
                    {log.msg}
                  </div>
                );
              })}
              {status === 'running' && (
                <div className="blink" style={{ color: 'var(--primary-color)' }}>█</div>
              )}
              {status === 'success' && (
                <div style={{ color: '#3fb950', marginTop: '20px', border: '1px solid #3fb950', padding: '12px', borderRadius: '4px', textAlign: 'center', fontWeight: 'bold', background: 'rgba(63, 185, 80, 0.1)' }}>
                  {t.simulation.issueResolved}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
