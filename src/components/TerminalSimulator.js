'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './TerminalSimulator.module.css';

/**
 * TerminalSimulator Component
 * An interactive terminal that allows users to type commands.
 * It takes a callback 'onExecute' that receives the command and terminal control functions.
 */
export default function TerminalSimulator({ initialMessage, onExecute, promptLabel = 'guest@network:~$' }) {
  const [history, setHistory] = useState(initialMessage ? [{ type: 'output', content: initialMessage }] : []);
  const [inputValue, setInputValue] = useState('');
  const [historyPointer, setHistoryPointer] = useState(-1);
  const [commandHistory, setCommandHistory] = useState([]);
  const terminalRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  const addLine = (content, type = 'output') => {
    setHistory(prev => {
      // If the last line was from a stream, append this content to it
      if (type === 'stream' && prev.length > 0 && prev[prev.length - 1].type === 'stream') {
        const newHistory = [...prev];
        newHistory[newHistory.length - 1].content += content;
        return newHistory;
      }
      return [...prev, { type, content }];
    });
  };

  const handleCommand = (e) => {
    if (e.key === 'Enter') {
      const command = inputValue.trim();
      if (!command) return;

      addLine(`${promptLabel} ${command}`, 'command');
      setCommandHistory(prev => [command, ...prev]);
      setHistoryPointer(-1);
      setInputValue('');

      if (command.toLowerCase() === 'clear') {
        setHistory([]);
      } else if (command.toLowerCase() === 'help') {
        addLine('Available commands: ping, traceroute, nslookup, netstat, clear, help');
      } else {
        onExecute(command, addLine);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyPointer < commandHistory.length - 1) {
        const newPointer = historyPointer + 1;
        setHistoryPointer(newPointer);
        setInputValue(commandHistory[newPointer]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyPointer > 0) {
        const newPointer = historyPointer - 1;
        setHistoryPointer(newPointer);
        setInputValue(commandHistory[newPointer]);
      } else {
        setHistoryPointer(-1);
        setInputValue('');
      }
    }
  };

  return (
    <div 
      className={styles.terminalContainer} 
      onClick={() => inputRef.current?.focus()}
      ref={terminalRef}
    >
      <div className={styles.history}>
        {history.map((line, i) => (
          <div key={i} className={line.type === 'command' ? styles.commandText : styles.output}>
            {line.content}
          </div>
        ))}
      </div>
      <div className={styles.inputLine}>
        <span className={styles.prompt}>{promptLabel}</span>
        <input
          ref={inputRef}
          type="text"
          className={styles.input}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleCommand}
          autoFocus={true}
        />
        <span className={styles.cursor}></span>
      </div>
    </div>
  );
}
