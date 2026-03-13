'use client';

import { useState, useEffect } from 'react';
import { Settings, Plus, Edit2, Trash2, X, Check, Users, BookOpen, BarChart3, UserPlus } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import styles from './page.module.css';

export default function AdminPage() {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState('quizzes');
  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  return (
    <div className="container fade-in">
      <header className="page-header">
        <h1><Settings size={40} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '16px' }} />{t.admin.title}</h1>
        <p>{t.admin.subtitle}</p>
      </header>

      {message.text && (
        <div className={`${styles.toast} ${message.type === 'error' ? styles.toastError : styles.toastSuccess}`}>
          {message.text}
        </div>
      )}

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${activeTab === 'quizzes' ? styles.tabActive : ''}`} onClick={() => setActiveTab('quizzes')}>
          <BookOpen size={18} /> {t.admin.dbEntries || 'Quizzes'}
        </button>
        <button className={`${styles.tab} ${activeTab === 'users' ? styles.tabActive : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={18} /> {t.admin.usersTab || 'Users'}
        </button>
        <button className={`${styles.tab} ${activeTab === 'results' ? styles.tabActive : ''}`} onClick={() => setActiveTab('results')}>
          <BarChart3 size={18} /> {t.admin.resultsTab || 'Results'}
        </button>
      </div>

      {activeTab === 'quizzes' && <QuizzesTab showMessage={showMessage} t={t} />}
      {activeTab === 'users' && <UsersTab showMessage={showMessage} t={t} />}
      {activeTab === 'results' && <ResultsTab t={t} />}
    </div>
  );
}

/* ═══════════════ QUIZZES TAB ═══════════════ */
function QuizzesTab({ showMessage, t }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ question_text: '', answer_option_1: '', answer_option_2: '', answer_option_3: '', answer_option_4: '', correct_answer: '', tool: 'ping' });

  useEffect(() => { fetchQuestions(); }, []);

  const fetchQuestions = async () => {
    try { setLoading(true); const res = await fetch('/api/quizzes'); const data = await res.json(); if (data.success) setQuestions(data.data); }
    catch { showMessage(t.admin.failedLoad, 'error'); }
    finally { setLoading(false); }
  };

  const handleInputChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };
  const startEdit = (q) => { setEditingId(q.question_id); setFormData(q); setIsAdding(false); };
  const cancelEdit = () => { setEditingId(null); setIsAdding(false); setFormData({ question_text: '', answer_option_1: '', answer_option_2: '', answer_option_3: '', answer_option_4: '', correct_answer: '', tool: 'ping' }); };
  const prepareAdd = () => { setEditingId(null); setFormData({ question_text: '', answer_option_1: '', answer_option_2: '', answer_option_3: '', answer_option_4: '', correct_answer: '', tool: 'ping' }); setIsAdding(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/quizzes/${editingId}` : '/api/quizzes';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
      const data = await res.json();
      if (data.success) { showMessage(editingId ? t.admin.updatedSuccess : t.admin.addedSuccess, 'success'); fetchQuestions(); cancelEdit(); }
      else showMessage(data.error || t.admin.failedSave, 'error');
    } catch { showMessage(t.admin.errorOccurred, 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.deleteConfirm)) return;
    try {
      const res = await fetch(`/api/quizzes/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) { showMessage(t.admin.deletedSuccess, 'success'); fetchQuestions(); }
      else showMessage(t.admin.failedDelete, 'error');
    } catch { showMessage(t.admin.errorOccurred, 'error'); }
  };

  return (
    <div className={`glass-panel ${styles.adminPanel}`}>
      <div className={styles.panelHeader}>
        <h2>{t.admin.dbEntries}</h2>
        {!isAdding && !editingId && (
          <button className="btn-primary" onClick={prepareAdd} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} /> {t.admin.addNew}
          </button>
        )}
      </div>

      {(isAdding || editingId) && (
        <form onSubmit={handleSave} className={styles.formContainer}>
          <div className={styles.formGrid}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label>{t.admin.questionText}</label>
              <textarea name="question_text" value={formData.question_text} onChange={handleInputChange} required rows="3" />
            </div>
            {[1, 2, 3, 4].map(n => (
              <div key={n}>
                <label>{t.admin.option} {n}</label>
                <input type="text" name={`answer_option_${n}`} value={formData[`answer_option_${n}`]} onChange={handleInputChange} required />
              </div>
            ))}
            <div>
              <label>{t.admin.correctAnswer}</label>
              <input type="text" name="correct_answer" value={formData.correct_answer} onChange={handleInputChange} required />
            </div>
            <div>
              <label>{t.admin.relatedTool}</label>
              <select name="tool" value={formData.tool} onChange={handleInputChange}>
                <option value="ping">Ping</option>
                <option value="traceroute">Traceroute</option>
                <option value="nslookup">NSLookup</option>
                <option value="netstat">Netstat</option>
                <option value="tcp-ip">{t.admin.tcpIp}</option>
                <option value="best-practices">{t.admin.bestPractices}</option>
                <option value="general">{t.admin.general}</option>
              </select>
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="button" className="btn-secondary" onClick={cancelEdit}>{t.admin.cancel}</button>
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} /> {t.admin.save}</button>
          </div>
        </form>
      )}

      <div className={styles.tableResponsive}>
        {loading ? <div className={styles.loading}>{t.admin.loading}</div> : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t.admin.id}</th>
                <th>{t.admin.tool}</th>
                <th>{t.admin.question}</th>
                <th>{t.admin.correctAnswer.split('(')[0]}</th>
                <th style={{ textAlign: 'right' }}>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {questions.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>{t.admin.noQuestions}</td></tr>
              ) : questions.map(q => (
                <tr key={q.question_id}>
                  <td>{q.question_id}</td>
                  <td><span className={styles.toolBadge}>{q.tool}</span></td>
                  <td className={styles.truncateText} title={q.question_text}>{q.question_text}</td>
                  <td>{q.correct_answer}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className={styles.iconBtn} title="Edit" onClick={() => startEdit(q)}><Edit2 size={16} /></button>
                    <button className={`${styles.iconBtn} ${styles.deleteBtn}`} title="Delete" onClick={() => handleDelete(q.question_id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ═══════════════ USERS TAB ═══════════════ */
function UsersTab({ showMessage, t }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'user' });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try { setLoading(true); const res = await fetch('/api/users'); const data = await res.json(); if (data.success) setUsers(data.data); }
    catch { showMessage(t.admin.failedLoad || 'Failed to load users', 'error'); }
    finally { setLoading(false); }
  };

  const handleInputChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };

  const startEdit = (u) => { setEditingId(u.user_id); setFormData({ username: u.username, password: '', role: u.role }); setIsAdding(false); };
  const cancelEdit = () => { setEditingId(null); setIsAdding(false); setFormData({ username: '', password: '', role: 'user' }); };
  const prepareAdd = () => { setEditingId(null); setFormData({ username: '', password: '', role: 'user' }); setIsAdding(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/users/${editingId}` : '/api/users';
      const method = editingId ? 'PUT' : 'POST';
      const body = editingId && !formData.password ? { username: formData.username, role: formData.role } : formData;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) { showMessage(editingId ? t.admin.updatedSuccess : t.admin.addedSuccess, 'success'); fetchUsers(); cancelEdit(); }
      else showMessage(data.error || t.admin.failedSave, 'error');
    } catch { showMessage(t.admin.errorOccurred, 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.deleteConfirm)) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) { showMessage(t.admin.deletedSuccess, 'success'); fetchUsers(); }
      else showMessage(t.admin.failedDelete, 'error');
    } catch { showMessage(t.admin.errorOccurred, 'error'); }
  };

  return (
    <div className={`glass-panel ${styles.adminPanel}`}>
      <div className={styles.panelHeader}>
        <h2><Users size={24} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '10px' }} />{t.admin.userManagement}</h2>
        {!isAdding && !editingId && (
          <button className="btn-primary" onClick={prepareAdd} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={16} /> {t.admin.addUser}
          </button>
        )}
      </div>

      {(isAdding || editingId) && (
        <form onSubmit={handleSave} className={styles.formContainer}>
          <div className={styles.formGrid}>
            <div>
              <label>{t.admin.username}</label>
              <input type="text" name="username" value={formData.username} onChange={handleInputChange} required placeholder={t.admin.username} />
            </div>
            <div>
              <label>{editingId ? t.admin.password + ' (leave blank to keep)' : t.admin.password}</label>
              <input type="password" name="password" value={formData.password} onChange={handleInputChange} required={!editingId} placeholder={t.admin.password} />
            </div>
            <div>
              <label>{t.admin.role}</label>
              <select name="role" value={formData.role} onChange={handleInputChange}>
                <option value="user">{t.admin.user}</option>
                <option value="admin">{t.admin.admin}</option>
              </select>
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="button" className="btn-secondary" onClick={cancelEdit}>{t.admin.cancel}</button>
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} /> {t.admin.save}</button>
          </div>
        </form>
      )}

      <div className={styles.tableResponsive}>
        {loading ? <div className={styles.loading}>{t.admin.loading}</div> : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t.admin.id}</th>
                <th>{t.admin.username}</th>
                <th>{t.admin.role}</th>
                <th>{t.admin.created}</th>
                <th style={{ textAlign: 'right' }}>{t.admin.actions}</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>{t.admin.noResults}</td></tr>
              ) : users.map(u => (
                <tr key={u.user_id}>
                  <td>{u.user_id}</td>
                  <td style={{ fontWeight: 600 }}>{u.username}</td>
                  <td><span className={`${styles.roleBadge} ${u.role === 'admin' ? styles.roleAdmin : styles.roleUser}`}>{u.role === 'admin' ? t.admin.admin : t.admin.user}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className={styles.iconBtn} title="Edit" onClick={() => startEdit(u)}><Edit2 size={16} /></button>
                    <button className={`${styles.iconBtn} ${styles.deleteBtn}`} title="Delete" onClick={() => handleDelete(u.user_id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ═══════════════ RESULTS TAB ═══════════════ */
function ResultsTab({ t }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchResults(); }, []);

  const fetchResults = async () => {
    try { setLoading(true); const res = await fetch('/api/results'); const data = await res.json(); if (data.success) setResults(data.data); }
    catch { console.error('Failed to load results'); }
    finally { setLoading(false); }
  };

  // Group results by user
  const grouped = {};
  results.forEach(r => {
    if (!grouped[r.username]) grouped[r.username] = [];
    grouped[r.username].push(r);
  });

  const getColor = (pct) => {
    if (pct >= 80) return 'var(--success-color)';
    if (pct >= 50) return '#f59e0b';
    return 'var(--error-color)';
  };

  return (
    <div className={`glass-panel ${styles.adminPanel}`}>
      <div className={styles.panelHeader}>
        <h2><BarChart3 size={24} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '10px' }} />{t.admin.quizResults}</h2>
      </div>

      {loading ? <div className={styles.loading}>{t.admin.loading}</div> : results.length === 0 ? (
        <div className={styles.emptyState}>
          <BarChart3 size={48} />
          <p>{t.admin.noResults}</p>
        </div>
      ) : (
        Object.keys(grouped).map(username => (
          <div key={username} style={{ marginBottom: '40px' }}>
            <h3 style={{ color: 'var(--heading-color)', marginBottom: '16px', fontSize: '1.2rem' }}>
              <Users size={18} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: '8px' }} />
              {username}
            </h3>
            <div className={styles.scoreGrid}>
              {grouped[username].map(r => (
                <div key={r.result_id} className={styles.scoreCard}>
                  <div className={styles.scoreHeader}>
                    <h3><span className={styles.toolBadge}>{r.tool}</span></h3>
                    <span className={styles.scorePercentage}>{r.percentage}%</span>
                  </div>
                  <div className={styles.scoreBar}>
                    <div className={styles.scoreBarFill} style={{ width: `${r.percentage}%`, background: getColor(r.percentage) }} />
                  </div>
                  <div className={styles.scoreMeta}>
                    <span>{r.score} / {r.total} {t.admin.correctAnswers}</span>
                    <span>{r.completed_at ? new Date(r.completed_at).toLocaleDateString() : '—'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
